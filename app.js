const TEST = false;
let KEY = TEST ? 'shrimptank-test' : 'shrimptank';
let simming=false;
const $ = s => document.querySelector(s);
const pad = n => String(n).padStart(2,'0');
const iso = d => d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const rand = a => a[Math.floor(Math.random()*a.length)];

const fresh = () => ({date:'',week:'',offset:0,texts:['','','',''],done:[0,0,0,0],caught:[null,null,null,null],
  dayFull:false,sideCounted:false,weekPicks:0,offer:null,pending:0,shelf:[],placed:[],tank:[],days:{},points:0,history:{},themes:[],theme:'classic',fiveGiven:false,firstGiven:false,goldGiven:false,shrimp:0,creatures:0,sides:0});
const load = () => { try { return Object.assign(fresh(), JSON.parse(localStorage.getItem(KEY) || '{}')); } catch { return fresh(); } };
let S = load();
/* drop decorations that no longer exist and keep the tank at three */
function tidy(){ const ok=k=>k in DECOR_ART; S.shelf=S.shelf.filter(ok); S.placed=S.placed.filter(ok).slice(0,3); if(S.offer&&!S.offer.every(ok)) S.offer=null;
  const now_=id=>id==='colorful'||id==='neonG'?'striped':id==='puffer'||id==='angel'?'tetra':id; S.caught=S.caught.map(now_); S.tank=S.tank.map(f=>({...f,id:now_(f.id)})); if(S.out&&S.out.ids.some(id=>now_(id)!==id)) S.out=null; S.creatures=Math.min(S.creatures,CREATURES.length);
  if(!S.tank.length) S.done.forEach((d,i)=>{ if(d&&S.caught[i]) S.tank.push({key:S.date+'/'+i,id:S.caught[i]}); });   // older saves
  S.tank.forEach(t=>t.id=now_(t.id));
  S.history=Object.assign({},S.days,S.history); if(!S.points) S.points=S.tank.length;
  if(S.date && S.done.some(Boolean) && !S.days[S.date]) S.days[S.date]=S.done.slice(0,3).every(Boolean)?'gold':'silver'; S.shrimp=Math.min(S.shrimp,UNLOCKS.length); }
const save = () => { try { localStorage.setItem(KEY, JSON.stringify(S)); } catch { say('Could not save on this phone.'); } };
let sayTimer;   // messages appear at the top of the tank, then fade
const say = t => { const m=$('#msg'); clearTimeout(sayTimer); if(t) m.textContent=t; m.classList.toggle('on',!!t);
  if(t) sayTimer=setTimeout(()=>m.classList.remove('on'),6000); };

function now(){ const d=new Date(); d.setDate(d.getDate()+(S.offset||0)); return d; }
function rollover(){
  const d=now(), today=iso(d);
  const mon=new Date(d); mon.setDate(d.getDate()-((d.getDay()+6)%7)); const wk=iso(mon);
  if(S.week!==wk){ S.week=wk; S.weekPicks=0; S.tank=[]; S.days={}; S.fiveGiven=false; S.goldGiven=false; }
  if(S.date===today) return false;
  Object.assign(S,{date:today,texts:['','','',''],done:[0,0,0,0],caught:[null,null,null,null],dayFull:false,sideCounted:false});
  save(); return true;
}

/* ---------- reward rules: edit numbers here ---------- */
function pools(){
  const u=UNLOCKS.slice(0,S.shrimp), ids=a=>a.map(x=>x.id);
  return {
    base: ids(BASE).concat(S.shrimp>=5?ids(u.slice(0,2)):[]),
    mid:  S.shrimp>=10?ids(u.slice(2,10)):[],
    rare: S.shrimp>=10?ids(u.slice(10)):ids(u.slice(S.shrimp>=5?2:0)),
    creature: ids(CREATURES.slice(0,S.creatures))
  };
}
function pickGroup(weights,p){
  const open=Object.entries(weights).filter(([g,w])=>w>0&&p[g].length);
  if(!open.length) return 'base';
  let r=Math.random()*open.reduce((t,[,w])=>t+w,0);
  for(const [g,w] of open){ r-=w; if(r<0) return g; }
  return open[0][0];
}
function draw(taskNo){            // taskNo 0..2 = 1st, 2nd, 3rd task finished
  const p=pools(); let w;
  if(S.shrimp<10){
    const boost=Math.min(S.shrimp,10)*3, odd=[10,20,35][taskNo]+boost;
    w={base:100-odd,rare:odd};
  } else w=[{base:60,mid:30,rare:10},{base:50,mid:32,rare:18},{base:40,mid:34,rare:26}][taskNo];
  return rand(p[pickGroup(w,p)]);
}
function drawSide(){
  // In the side quest list, "rare" means any unlocked shrimp that is not a regular.
  const p=pools(), w={mid:20,rare:40,creature:40};
  const g_=pickGroup(w,p);
  return g_==='creature'?pickCreatures(p.creature,1)[0]:rand(p[g_]);
}
/* how likely each creature is, compared with the others you have earned */
const ODDS={loach:50,snail:35,tetra:30,crab:20};
function pickCreatures(pool,n){       // n different creatures, weighted
  const left=[...pool], out=[];
  while(out.length<n && left.length){
    let r=Math.random()*left.reduce((t,id)=>t+ODDS[id],0), k=0;
    while(k<left.length-1 && (r-=ODDS[left[k]])>=0) k++;
    out.push(left.splice(k,1)[0]);
  }
  return out;
}
function toggle(i){
  rollover();
  if(!S.done[i] && !S.texts[i].trim()){ say('Type a task first.'); return render(); }
  S.done[i]=S.done[i]?0:1;
  if(S.done[i]&&!simming){ playSound_(); tune('task'); }
  const key=S.date+'/'+i; S.tank=S.tank.filter(f=>f.key!==key);
  if(S.done[i]){
    let note='';
    if(!S.caught[i]){
      S.points++;
      if(i<3) S.caught[i]=draw(Math.min(2,S.caught.slice(0,3).filter(Boolean).length));
      else {
        let first=false;
        if(!S.sideCounted){
          S.sideCounted=true; S.sides++;
          if((S.sides===1||S.sides%3===0) && S.creatures<CREATURES.length){
            S.creatures++; first=true; cheer('NEW FRIEND!',CREATURES[S.creatures-1].id);
          }
        }
        S.caught[i]= first ? CREATURES[S.creatures-1].id : drawSide();
      }
    }
    S.tank.push({key,id:S.caught[i]});
    say(note+nameOf(S.caught[i])+(onShow().some(f=>f.key===key||f.key==='c-'+S.caught[i])?' joined your tank!':' caught. Your tank is full of rarer friends.'));
    celebrate();
  } else say('');
  score();
  save(); render(); syncTank();
}

/* ---------- the week: a silver star for showing up, gold for all three ---------- */
const SHRIMP_MAX=9, CREATURE_MAX=2;
function givePick(){
  if(S.shelf.length+S.pending>=Object.keys(DECOR_ART).length) return false;
  S.weekPicks++; S.pending++; setTimeout(openPick,900); return true;
}
function score(){
  const gold=S.done.slice(0,3).every(Boolean);
  if(gold) S.days[S.date]='gold'; else if(S.done.some(Boolean)) S.days[S.date]='silver'; else delete S.days[S.date];
  if(gold) S.dayFull=true;
  if(S.days[S.date]) S.history[S.date]=S.days[S.date]; else delete S.history[S.date];
  while(S.shrimp<UNLOCKS.length && S.points>=nextAt()){
    S.shrimp++; cheer(S.shrimp===5?'NEW REGULARS!':'NEW SHRIMP!',UNLOCKS[S.shrimp-1].id);
  }
  /* a quick first decoration: your third completed task ever */
  if(!S.firstGiven && S.points>=3){ S.firstGiven=true; if(!S.shelf.length && !S.pending && givePick()) say('3 tasks done! You earned your first decoration.'); }
  const days=Object.values(S.days);
  if(!S.goldGiven && days.filter(d=>d==='gold').length>=3){ S.goldGiven=true; if(givePick()) say('3 gold stars! You earned a decoration.'); }
  if(!S.fiveGiven && days.length>=5){ S.fiveGiven=true; if(givePick()) say('5 days in a week! You earned a decoration.'); }
  for(const t of REWARDS) if(t.goal && !S.themes.includes(t.id) && t.have()>=t.goal){ S.themes.push(t.id); cheer('ACHIEVEMENT!','reward:'+t.id); }
}
const nextAt=()=>2+8*S.shrimp;

/* ---------- themes: water, sand and frame colours ---------- */
const THEMES=[
 {id:'classic',name:'Classic',water:['#7fd0d9','#2f6f91'],sand:['#8f6b47','#ad8a60','#76543a','#5c4030'],shell:['#e9ddc4','#f7efdc','#c9b994'],bezel:'#3a2e45',page:'#2b2233'},
 {id:'deep',name:'Deep Sea',water:['#1f4a7a','#07122b'],sand:['#3d4560','#59637f','#2e344c','#20253a'],shell:['#9fb4d8','#bfd0ee','#7a8fb8'],bezel:'#131d3a',page:'#0b1020',fx:'glow',
  goal:10,unit:'side quests',have:()=>S.sides},
 {id:'sakura',name:'Sakura',water:['#ffe0ea','#c58ab8'],sand:['#a77a74','#cba09a','#8d625e','#70494a'],shell:['#f6cfd8','#ffe6ec','#d9a7b4'],bezel:'#6b3a55',page:'#4a2a3d',fx:'petals',
  goal:25,unit:'gold days',have:()=>Object.values(S.history).filter(d=>d==='gold').length},
 {id:'galaxy',name:'Galaxy',water:['#3b2a6b','#0e0a24'],sand:['#57477a','#7a68a0','#423560','#2f2548'],shell:['#c3aee6','#dccdf5','#9c84c6'],bezel:'#241640',page:'#120a24',fx:'stars',
  goal:60,unit:'days shown up',have:()=>Object.keys(S.history).length}];
/* sand colours and shapes are earned too, and can be mixed with any theme */
const shown=()=>Object.keys(S.history).length, golds=()=>Object.values(S.history).filter(d=>d==='gold').length;
const SANDS=[{id:'sandTheme',name:'Matches theme'},
 {id:'sandGold',name:'Golden sand',sand:['#d9a552','#f2cb78','#b8843f','#93662f'],goal:5,unit:'days in one week',have:()=>Object.keys(S.days).length},
 {id:'sandWhite',name:'White sand',sand:['#d9d2c0','#f4efe0','#bcb39e','#9d9482'],goal:7,unit:'gold days',have:golds},
 {id:'sandBlack',name:'Black sand',sand:['#3a3640','#5a5563','#2b2831','#1d1b22'],goal:50,unit:'tasks done',have:()=>S.points}];
const LAYOUTS=[{id:'hills',name:'Hill and terrace',pts:[[0,104],[22,101],[45,108],[72,120],[98,117],[118,106],[142,103],[160,108]]},
 {id:'dune',name:'Big dune',pts:[[0,122],[30,117],[58,105],[82,99],[106,106],[132,118],[160,122]],goal:20,unit:'tasks done',have:()=>S.points},
 {id:'beach',name:'Flat beach',pts:[[0,112],[40,114],[80,112],[120,114],[160,112]],goal:15,unit:'days shown up',have:shown}];
const REWARDS=[...THEMES,...SANDS,...LAYOUTS];
const theme=()=>THEMES.find(t=>t.id===S.theme)||THEMES[0];
const sandColors=()=>(SANDS.find(t=>t.id===S.sand)||{}).sand||theme().sand;
const layout=()=>LAYOUTS.find(t=>t.id===S.layout)||LAYOUTS[0];
function paintTheme(){
  const t=theme(), r=document.documentElement.style;
  r.setProperty('--shell',t.shell[0]); r.setProperty('--hi',t.shell[1]); r.setProperty('--lo',t.shell[2]); r.setProperty('--bezel',t.bezel); r.setProperty('--page',t.page);
}
function themeFx(t,ms){
  if(t.fx==='stars') for(let i=0;i<28;i++){ g.fillStyle=Math.sin(ms/500+i*2)>0?'#fff':'#9a86d0'; g.fillRect((i*53)%160,(i*31)%90,i%7?1:2,i%7?1:2); }
  if(t.fx==='petals') for(let i=0;i<10;i++){ g.fillStyle=i%2?'#ff9fbf':'#fff0f5'; g.fillRect(((i*41)+Math.round(Math.sin(ms/700+i)*6)+160)%160,(ms/110+i*29)%108,3,2); }
  if(t.fx==='glow') for(let i=0;i<14;i++){ const x=(i*47)%160, y=104-((ms/120+i*23)%104);
    g.fillStyle='rgba(110,255,230,.25)'; g.fillRect(x-1,y-1,4,4); g.fillStyle='#8dfff0'; g.fillRect(x,y,2,2); }
}

/* the tank shows up to 9 shrimp (rarer first, then newest) and 2 creatures picked from those earned */
function rank(id){
  return UNLOCKS.findIndex(u=>u.id===id)+1;          // base shrimp = 0
}
function onShow(){
  const list=S.tank.map((f,n)=>({...f,n})), last=S.tank.length-1, isC=f=>CREATURES.some(c=>c.id===f.id);
  const shrimp=list.filter(f=>!isC(f)).sort((a,b)=>(b.n===last)-(a.n===last)||rank(b.id)-rank(a.id)||b.n-a.n).slice(0,SHRIMP_MAX);
  return shrimp.concat(creaturesToday(list.filter(isC)));
}
/* which creatures are out: re-drawn each day and after a new side-quest catch, otherwise they stay put */
function creaturesToday(catches){
  const n=Math.min(CREATURE_MAX,catches.length), newest=catches[catches.length-1];
  const sig=[S.date,catches.length,S.creatures].join('|');
  if(!S.out||S.out.sig!==sig){
    const earned=CREATURES.slice(0,S.creatures).map(c=>c.id);
    const just=n&&newest.key.startsWith(S.date)?[newest.id]:[];     // today's catch always shows up
    S.out={sig,ids:just.concat(pickCreatures(earned.filter(id=>!just.includes(id)),n-just.length))};
    save();
  }
  return S.out.ids.map(id=>({key:'c-'+id,id}));
}

/* ---------- art ---------- */
const all=[...BASE,...UNLOCKS,...CREATURES];
const byId=id=>all.find(x=>x.id===id);
const nameOf=id=>byId(id).name;
function paint(rows,color){
  const c=document.createElement('canvas'); c.width=Math.max(...rows.map(r=>r.length)); c.height=rows.length;
  const x=c.getContext('2d');
  rows.forEach((r,j)=>[...r].forEach((ch,i)=>{ const f=ch!=='.'&&color(ch,i); if(f){x.fillStyle=f;x.fillRect(i,j,1,1);} }));
  return c;
}
const cache={};
const PAIRS={floater:[FLOATER_BACK,FLOATER_FRONT,68,56],redstem:[RED_BACK,RED_FRONT,104,60]};
function sprite(id){
  if(cache[id]) return cache[id];
  let c;
  if(id==='moss') c=decorCanvas(MOSS);
  else if(id==='kelpBack') c=decorCanvas(KELP_BACK,104);
  else if(id==='kelpFront') c=decorCanvas(KELP_FRONT,104);
  else if(id==='kelp'){ c=decorCanvas(KELP_BACK,104); c.getContext('2d').drawImage(decorCanvas(KELP_FRONT,104),0,0); }
  else if(id==='archBack') c=decorCanvas(ARCH_BACK,72,80);
  else if(id==='archFront') c=decorCanvas(ARCH_FRONT,72,80);
  else if(id==='arch'){ c=decorCanvas(ARCH_BACK,72,80); c.getContext('2d').drawImage(decorCanvas(ARCH_FRONT,72,80),0,0); }
  else if(PAIRS[id]){ const [a,b,H,W]=PAIRS[id]; c=decorCanvas(a,H,W); c.getContext('2d').drawImage(decorCanvas(b,H,W),0,0); }
  else if(id==='floaterBack') c=decorCanvas(FLOATER_BACK,68,56);
  else if(id==='floaterFront') c=decorCanvas(FLOATER_FRONT,68,56);
  else if(id==='redstemBack') c=decorCanvas(RED_BACK,104,60);
  else if(id==='redstemFront') c=decorCanvas(RED_FRONT,104,60);
  else if(id==='columns') c=decorCanvas(COLUMNS,52,80);
  else if(id==='pillar') c=decorCanvas(PILLAR,88);
  else if(id==='driftwood') c=decorCanvas(DECOR_ART.driftwood,60,96);
  else if(DECOR_ART[id]) c=decorCanvas(DECOR_ART[id],52,id==='log'?80:48);
  else { const d=byId(id);
    c=d.art?paint(d.art,ch=>d.pal[ch]):paint(SHRIMP,(ch,i)=>ch==='o'?d.o:ch==='k'?'#1d1626':d.s&&i%4<2?d.s:d.b); }
  if(MY_ART[id]){ const img=new Image(); img.onload=()=>cache[id]=img; img.src=MY_ART[id]; }
  return cache[id]=c;
}
function size(img,w){ return [w, Math.round(w*img.height/img.width)]; }

/* ---------- tank ---------- */
const cv=$('#tank'), g=cv.getContext('2d'); g.imageSmoothingEnabled=false; g.scale(2,2);
/* top of the sand at each x, set by the chosen layout */
function ground(x){ x=Math.max(0,Math.min(160,x)); const pts=layout().pts; let i=1; while(pts[i][0]<x) i++;
  const [a,b]=pts[i-1], [c,d]=pts[i]; return Math.round(b+(d-b)*(x-a)/(c-a)); }
function sand(){
  for(let x=0;x<160;x++){ const y=ground(x);
    g.fillStyle=sandColors()[0]; g.fillRect(x,y,1,136-y);
    g.fillStyle=sandColors()[1]; g.fillRect(x,y,1,2);
    g.fillStyle=sandColors()[2]; g.fillRect(x,Math.round(124+Math.sin(x/17)*3),1,12);
    g.fillStyle=sandColors()[3]; g.fillRect(x,Math.round(131+Math.sin(x/11+2)*2),1,6); }
  g.fillStyle=sandColors()[3]; for(let i=0;i<80;i++){ const x=(i*37)%160; g.fillRect(x,ground(x)+3+(i*13)%16,2,1); }
}
function glass(){
  const beam=(x,w,a)=>{ g.fillStyle=`rgba(255,255,255,${a})`; for(let y=0;y<136;y+=1) g.fillRect(Math.round(x-y*.55),y,w,1); };
  beam(62,13,.10); beam(80,4,.14); beam(178,22,.07);
  g.fillStyle='rgba(255,255,255,.45)'; g.fillRect(3,6,2,62); g.fillRect(3,72,2,9); g.fillRect(6,3,44,2); g.fillRect(155,70,2,42);
}
let fish=[], sparks=[];
function target(f){
  const t=performance.now();
  if(f.move==='snake'){ f.tx=f.x<60?80+Math.random()*44:4+Math.random()*44; f.ty=52+Math.random()*48; }   // long sweeps across
  else if(f.move==='crawl'){ f.tx=4+Math.random()*132; f.ty=99; }
  else { f.tx=4+Math.random()*130; f.ty=10+Math.random()*72; }
  /* swimmers and the loach sometimes leave the picture, then come back */
  if(f.move!=='crawl' && f.x>-20 && f.x<160 && Math.random()<.3) f.tx=Math.random()<.5?-40:184;
  f.speed={crawl:2.5,snake:9,swim:9}[f.move]*(byId(f.id).pace||1)*(0.6+Math.random()*0.8);
  if(f.move==='swim'&&Math.random()<.2) f.speed*=3;
  if(f.tx<0||f.tx>160||f.x<0||f.x>160) f.speed*=1.6;      // little dart
  f.wait=t+Math.random()*2500;
  f.weave=f.move==='swim'&&Math.random()<.5;
  /* now and then, swim right through the arch */
  if(S.placed.includes('arch')&&f.move==='swim'&&Math.random()<.35){
    const d=box('arch'), mid=d.y+d.h*.62, fromLeft=f.x+12<d.x+d.w/2;
    f.tx=fromLeft?d.x+d.w*.55:d.x+d.w*.15; f.ty=mid; f.weave=true; f.zt=1; }
  const plant=rand(['kelp','redstem','floater'].filter(k=>S.placed.includes(k))), kelp=plant&&S.pos[plant];   // visit a plant now and then
  if(kelp&&f.move==='swim'&&Math.random()<.3){ f.tx=kelp.x+4+Math.random()*20; f.ty=plant==='floater'?14+Math.random()*26:30+Math.random()*60; f.weave=true; }
  f.zt=f.move==='swim'&&Math.random()<.4 ? .55+Math.random()*.2 : 1;   // under 1 = further back
}
function syncTank(){
  const shown=onShow();
  fish=fish.filter(f=>shown.some(t=>t.key===f.key&&t.id===f.id));
  shown.forEach(({key,id})=>{ if(fish.some(f=>f.key===key)) return;
    const move=byId(id).move||'swim';
    const f={key,id,move,z:1,x:20+Math.random()*110,y:move==='swim'?20+Math.random()*60:99,dir:1,ph:Math.random()*6};
    target(f); f.tx=20+Math.random()*110; f.wait=0; fish.push(f);
  });
}
function celebrate(){ for(let i=0;i<40;i++) sparks.push({x:80,y:45,vx:Math.cos(i/40*6.283)*(20+i%3*12),vy:Math.sin(i/40*6.283)*(20+i%3*12),life:1.6,c:rand(['#f2c14e','#ff6f91','#fdf6e8','#7dffb2'])}); }
const still=matchMedia('(prefers-reduced-motion: reduce)').matches;
let last=performance.now();
function frame(t){
  const dt=Math.min(.05,(t-last)/1000); last=t;
  const sky=g.createLinearGradient(0,0,0,136); const th=theme(); sky.addColorStop(0,th.water[0]); sky.addColorStop(1,th.water[1]);
  g.fillStyle=sky; g.fillRect(0,0,160,136);
  themeFx(th,still?0:t);
  sand();
  g.fillStyle='#d8f6fa'; if(!still) for(let i=0;i<6;i++) g.fillRect(14+i*27+Math.round(Math.sin(t/600+i)*2), 104-((t/70+i*31)%104), i%2+1, i%2+1);
  /* lower in the tank = closer to the front */
  const items=S.placed.map(id=>({id,...box(id)}));
  if(!S.mossOff) items.push({id:'moss',...box('moss')});
  items.sort((a,b)=>a.base-b.base);
  for(const f of fish){
    const dx=f.tx-f.x, dy=f.ty-f.y, d=Math.hypot(dx,dy);
    f.z+=Math.max(-.12*dt,Math.min(.12*dt,f.zt-f.z));
    if(!still && t>f.wait){
      if(d<1) target(f);
      else { const m=Math.min(d,f.speed*f.z*dt); f.x+=dx/d*m; f.y+=dy/d*m; if(Math.abs(dx)>1) f.dir=dx>0?1:-1; }
    }
  }
  const swimmer=f=>{
    const img=sprite(f.id), [w,h]=size(img,byId(f.id).w||24);
    const bob=still||f.move!=='swim'?0:Math.sin(t/350+f.ph)*1.5*f.z;
    g.save(); g.globalAlpha=.4+.6*f.z;
    g.translate(Math.round(f.x+w/2),Math.round(f.move==='swim'?f.y+bob+h*(1-f.z)/2:f.move==='snake'?Math.min(f.y,ground(f.x+w/2)-h+3):ground(f.x+w/2)-h+11));
    g.scale(f.dir*f.z,f.z);
    if(f.move==='snake'){ const n=img.width, sw=w/n;     // slice by slice, so an S-wave runs down the body
      for(let i=0;i<n;i++) g.drawImage(img,i,0,1,img.height,-w/2+i*sw,still?0:Math.sin(t/240+i*.36)*3*(1-.7*i/n),sw+.4,h); }
    else g.drawImage(img,-w/2,0,w,h);
    g.restore();
  };
  const back=fish.filter(f=>f.z<.85).sort((a,b)=>a.z-b.z);
  back.forEach(swimmer);                          // far ones pass behind the decorations
  for(const d of items){ g.drawImage(LAYERS[d.id]?sprite(LAYERS[d.id][0]):d.img,d.x,d.y,d.w,d.h); }
  const near=fish.filter(f=>!back.includes(f));
  near.filter(f=>f.weave).forEach(swimmer);       // these pass between the kelp fronds
  for(const d of items) if(LAYERS[d.id]) g.drawImage(sprite(LAYERS[d.id][1]),d.x,d.y,d.w,d.h);
  near.filter(f=>!f.weave).forEach(swimmer);
  glass();
  sparks=sparks.filter(p=>(p.life-=dt)>0);
  for(const p of sparks){ p.x+=p.vx*dt; p.y+=p.vy*dt; p.vy+=14*dt; g.globalAlpha=Math.min(1,p.life); g.fillStyle=p.c; g.fillRect(p.x|0,p.y|0,2,2); }
  g.globalAlpha=1;
  if(picked && movable().includes(picked) && (still||t%700<480)){
    const d=box(picked), cx=Math.round(d.x+d.w/2), top=picked==='floater'?d.y+d.h+2:Math.max(2,d.y+(picked==='moss'?20:-8));
    g.fillStyle='#3a2e45'; g.fillRect(cx-5,top-1,11,3);
    g.fillStyle='#ffe38a'; for(let i=0;i<5;i++) g.fillRect(cx-4+i,top+i,9-i*2,1);
  }
  requestAnimationFrame(frame);
}

/* ---------- arranging decor with the d-pad ---------- */
S.pos=S.pos||{};
let picked=null;
function spot(id){
  if(!S.pos[id] && id==='moss') S.pos[id]={x:58,dy:0};
  if(!S.pos[id]){ const used=S.placed.filter(k=>k!==id&&S.pos[k]).map(k=>S.pos[k].x);
    S.pos[id]={x:[0,112,37,75].find(x=>used.every(u=>Math.abs(u-x)>20))??56,dy:id==='columns'?-9:0}; }
  S.pos[id].dy=Math.max(-18,S.pos[id].dy);   // any further back and it floats off the sand
  return S.pos[id];
}
const LAYERS={kelp:['kelpBack','kelpFront'],arch:['archBack','archFront'],floater:['floaterBack','floaterFront'],redstem:['redstemBack','redstemFront']};   // shrimp pass between
const SCALE={rock:.8,coral:1.15,log:1.75,arch:1.8,pillar:1,columns:1.5,floater:1.15,driftwood:2.6,anchor:.9};
/* nearer the front draws a little bigger, further back a little smaller */
const depth=dy=>1+dy*(dy>0?.008:.007);
function box(id){
  const img=sprite(id), p=spot(id), [fw,fh]=size(img,Math.round(48*(SCALE[id]||1))), k=depth(p.dy);
  const w=Math.round(fw*k), h=Math.round(fh*k), x=Math.round(p.x+(fw-w)/2);
  const base=Math.max(ground(p.x+8),ground(p.x+fw/2),ground(p.x+fw-8))+3+p.dy;
  return {img,w,h,x,base,y:id==='floater'?-2:base-h};     // the floater hangs from the surface
}
const movable=()=>S.mossOff?[...S.placed]:[...S.placed,'moss'];
function press(dir){
  const list=movable(), label=k=>k==='moss'?'moss ball':k;
  if(!list.length) return say('Add a decoration from the shelf first.');
  if(dir==='ok'){
    picked=list[list.indexOf(picked)+1]||null;
    return say(picked?'Moving the '+label(picked)+'. Press ● for the next one.':'Decorations saved.');
  }
  if(!list.includes(picked)){ picked=list[0]; say('Moving the '+label(picked)+'. Press ● for the next one.'); }
  const p=spot(picked), clamp=(v,a,b)=>Math.max(a,Math.min(b,v));
  if(dir==='left') p.x=clamp(p.x-3,-30,120);
  if(dir==='right') p.x=clamp(p.x+3,-30,120);
  if(dir==='up') p.dy=clamp(p.dy-3,-18,15);
  if(dir==='down') p.dy=clamp(p.dy+3,-18,15);
  save();
}
let hold;
const release=()=>{ clearTimeout(hold); clearInterval(hold); };
document.querySelectorAll('#dpad button').forEach(b=>{
  const d=b.dataset.d;
  b.onpointerdown=()=>{ release(); press(d); if(d!=='ok') hold=setTimeout(()=>hold=setInterval(()=>press(d),70),300); };
  b.onpointerup=b.onpointercancel=b.onpointerleave=release;
  b.onclick=e=>{ if(e.detail===0) press(d); };   // keyboard
  b.oncontextmenu=e=>e.preventDefault();
});

/* ---------- screens ---------- */
function render(){
  const ul=$('#list'); ul.innerHTML='';
  for(let i=0;i<4;i++){
    const li=document.createElement('li'); li.className=(S.done[i]?'done ':'')+(i===3?'side':'');
    const b=document.createElement('button'); b.className='chk'; 
    b.setAttribute('aria-label',(S.done[i]?'Uncheck ':'Check off ')+(i<3?'task '+(i+1):'side quest')); b.onclick=()=>toggle(i);
    const inp=document.createElement('input'); inp.value=S.texts[i]; inp.maxLength=60; inp.enterKeyHint='done';
    inp.placeholder=i<3?'Task '+(i+1):'Bonus task'; inp.setAttribute('aria-label',inp.placeholder);
    inp.oninput=()=>{ S.texts[i]=inp.value; save(); };
    inp.onkeydown=e=>{ if(e.key==='Enter') inp.blur(); };
    li.append(b,inp); ul.append(li);
  }
  $('#day').textContent=now().toLocaleDateString(undefined,{weekday:'short',month:'short',day:'numeric'}).toUpperCase();
  const days=Object.values(S.days), gold=days.filter(d=>d==='gold').length;
  const stars=[...Object.keys(S.days).sort().map(k=>S.days[k]),...Array(5).fill('open')].slice(0,5);
  $('#week').innerHTML='WEEK '+stars.map(k=>'<i class="'+k+'">'+(k==='open'?'☆':'★')+'</i>').join('');
  const left=S.shrimp<UNLOCKS.length?Math.max(0,nextAt()-S.points):0, span=S.shrimp?8:2;
  $('#next').textContent=S.shrimp<UNLOCKS.length?'NEW SHRIMP TYPE '+'■'.repeat(Math.max(0,span-left))+'□'.repeat(Math.min(span,left)):'ALL SHRIMP TYPES FOUND';
  paintTheme();
  $('#week').setAttribute('aria-label','This week: '+gold+' gold, '+(days.length-gold)+' silver');
}
const dlg=$('#dlg');
function show(title,nodes,closeText='CLOSE'){
  dlg.innerHTML='<h2>'+title+'</h2>';
  const b=document.createElement('button'); b.className='btn'; b.textContent=closeText; b.onclick=()=>dlg.close();
  dlg.append(...nodes,b); if(!dlg.open) dlg.showModal();
}
function tile(id,label,on,click){
  const b=document.createElement('button'); b.className='item'+(on?' on':'');
  const c=document.createElement('canvas'); c.width=c.height=52; const x=c.getContext('2d'); x.imageSmoothingEnabled=false;
  const img=sprite(id), [w,h]=img.width>=img.height?size(img,DECOR_ART[id]?48:Math.min(48,img.width*2)):[Math.round(52*img.width/img.height),52];
  x.drawImage(img,(52-w)/2,(52-h)/2,w,h);
  b.append(c,document.createTextNode(label)); b.onclick=click; return b;
}
const grid=kids=>{ const d=document.createElement('div'); d.className='grid'; d.append(...kids); return d; };
const note=t=>{ const p=document.createElement('p'); p.className='small'; p.textContent=t; return p; };
function openPick(){
  if(!S.pending || simming) return;
  const left=Object.keys(DECOR_ART).filter(k=>!S.shelf.includes(k));
  if(!left.length){ S.pending=0; return save(); }
  if(!S.offer||S.offer.some(k=>S.shelf.includes(k))){ S.offer=left.sort(()=>Math.random()-.5).slice(0,3); save(); }
  show('PICK A DECORATION',[grid(S.offer.map(k=>tile(k,k,false,()=>{
    S.shelf.push(k); S.offer=null; S.pending--; save(); announce(k);
  })))],'LATER');
}
function announce(k){
  const art=tile(k,k,true,null); art.classList.add('big');
  const button=(text,fn)=>{ const b=document.createElement('button'); b.className='btn'; b.textContent=text; b.onclick=fn; return b; };
  const done=msg=>{ save(); dlg.close(); say(msg); setTimeout(openPick,300); };
  const full=S.placed.length>=3;
  dlg.innerHTML='<h2>★ NEW DECORATION! ★</h2>';
  dlg.append(art, ...(full?[note('Your tank is full, so adding this moves the '+S.placed[0]+' to the shelf.')]:[]),
    button('PUT IN TANK',()=>{ if(S.placed.length>=3) S.placed.shift(); S.placed.push(k); delete S.pos[k]; picked=k;
      done('Use the arrows to place your '+k+', then press ●.'); }),
    button('PUT ON SHELF',()=>done('The '+k+' is on your shelf.')));
  if(!dlg.open) dlg.showModal();
}

/* ---------- celebration banner across the top of the tank ---------- */
const banners=[]; let bannerTimer=null;
function cheer(title,id){ banners.push({title,id}); setTimeout(nextBanner,1100); }
function swatch(t){ const c=document.createElement('canvas'); c.width=c.height=24; const x=c.getContext('2d');
  const water=(t.water||theme().water), sand=t.sand||sandColors(), pts=t.pts;
  x.fillStyle=water[0]; x.fillRect(0,0,24,12); x.fillStyle=water[1]; x.fillRect(0,12,24,12);
  x.fillStyle=sand[0];
  if(pts) for(let i=0;i<24;i++){ const at=i*160/23; let k=1; while(pts[k][0]<at) k++; const [a,b]=pts[k-1], [c2,d]=pts[k];
    const y=Math.round((b+(d-b)*(at-a)/(c2-a)-90)*.7); x.fillRect(i,y,1,24-y); }
  else x.fillRect(0,17,24,7);
  return c; }
function nextBanner(){
  if(bannerTimer || dlg.open || !banners.length) return;
  const {title,id}=banners.shift(), el=$('#banner'), th=id.startsWith('reward:')&&REWARDS.find(t=>'reward:'+t.id===id), img=th?swatch(th):sprite(id);
  const c=document.createElement('canvas'); c.width=img.width; c.height=img.height; c.getContext('2d').drawImage(img,0,0);
  const text=document.createElement('span'); text.innerHTML='<b>★ '+title+' ★</b>'; text.append(th?th.name+' unlocked':nameOf(id));
  el.replaceChildren(c,text); el.classList.add('on'); celebrate(); tune('banner');
  const close=()=>{ clearTimeout(bannerTimer); bannerTimer=null; el.classList.remove('on'); setTimeout(nextBanner,400); };
  bannerTimer=setTimeout(close,5000); el.onclick=close;
}
dlg.addEventListener('close',()=>setTimeout(nextBanner,500));
/* the shelf window has three tabs so none of them gets too long */
let tab='decor';
function openShelf(next){
  if(typeof next==='string') tab=next; else if(next) tab='decor';   // the shelf button opens on decor
  const nodes=[];
  const tabs=document.createElement('div'); tabs.className='tabs';
  for(const [id,label] of [['decor','DECOR'],['friends','FRIENDS'],['awards','ACHIEVEMENTS']]){
    const b=document.createElement('button'); b.textContent=label; b.setAttribute('aria-pressed',tab===id);
    b.onclick=()=>openShelf(id); tabs.append(b);
  }
  nodes.push(tabs);
  if(tab==='decor'){
    const owned=S.shelf.map(k=>tile(k,k,S.placed.includes(k),()=>{
      if(S.placed.includes(k)) S.placed=S.placed.filter(x=>x!==k);
      else if(S.placed.length<3) S.placed.push(k); else { S.placed.shift(); S.placed.push(k); }
      save(); openShelf('decor');
    }));
    const moss=tile('moss','moss ball',!S.mossOff,()=>{ S.mossOff=!S.mossOff; if(S.mossOff&&picked==='moss') picked=null; save(); openShelf('decor'); });
    if(owned.length) nodes.push(note('Tap to add or remove. The tank holds 3, plus the moss ball.'),grid([moss,...owned]));
    else nodes.push(note('Complete 3 tasks to earn your first decoration.'));
    if(S.pending){ const p=document.createElement('button'); p.className='btn'; p.textContent='PICK YOUR NEW DECOR'; p.onclick=openPick; nodes.push(p); }
  } else if(tab==='friends'){
    const friends=[...UNLOCKS.slice(0,S.shrimp),...CREATURES.slice(0,S.creatures)].map(x=>tile(x.id,x.name,false,null));
    nodes.push(friends.length?grid(friends):note('New shrimp and creatures you unlock will show up here.'));
  } else {
    const has=t=>!t.goal||S.themes.includes(t.id), goals=REWARDS.filter(t=>t.goal);
    nodes.push(note(goals.filter(has).length+' of '+goals.length+' unlocked. Tap one you have earned to use it.'));
    for(const [title,list,key,current] of [['THEMES',THEMES,'theme',theme()],
        ['SAND COLOR',SANDS,'sand',SANDS.find(t=>t.id===S.sand)||SANDS[0]],['SAND LAYOUT',LAYOUTS,'layout',layout()]]){
      const head=document.createElement('h3'); head.textContent=title; nodes.push(head);
      for(const t of list){
        const b=document.createElement('button'); b.className='item theme'+(current===t?' on':'');
        const txt=document.createElement('span'), name=document.createElement('b'), how=document.createElement('small');
        name.textContent=(has(t)?'':'🔒 ')+t.name;
        how.textContent=!t.goal?'':has(t)?'Earned: '+t.goal+' '+t.unit:t.goal+' '+t.unit+' ('+Math.min(t.have(),t.goal)+' so far)';
        txt.append(name,how); b.append(swatch(t),txt); b.disabled=!has(t);
        b.onclick=()=>{ S[key]=t.id; save(); paintTheme(); openShelf('awards'); }; nodes.push(b);
      }
    }
  }
  show('YOUR SHELF',nodes);
}
function openBackup(){
  const t=document.createElement('textarea'); t.value=btoa(unescape(encodeURIComponent(JSON.stringify(S))));
  t.setAttribute('aria-label','Backup code');
  const r=document.createElement('button'); r.className='btn'; r.textContent='RESTORE FROM THIS CODE';
  r.onclick=()=>{ try{
      const d=JSON.parse(decodeURIComponent(escape(atob(t.value.trim()))));
      if(!Array.isArray(d.shelf)||!Array.isArray(d.done)) throw 0;
      if(!confirm('Replace this tank with the one in the code?')) return;
      S=Object.assign(fresh(),d); S.pos=S.pos||{}; tidy(); save(); rollover(); render(); fish=[]; syncTank(); dlg.close(); say('Tank restored.');
    }catch{ alert('That code did not work.'); } };
  show('BACKUP',[note('Copy this code and keep it somewhere safe. To restore, paste it here.'),t,r]);
}
$('#shelfBtn').onclick=()=>openShelf('decor'); $('#saveBtn').onclick=openBackup;
const refresh=()=>{ const wk=S.week; if(rollover()){ render(); syncTank(); say(S.week===wk?'A new day. Your tank keeps growing.':'A new week, a fresh tank.'); } };
document.addEventListener('visibilitychange',()=>{ if(!document.hidden) refresh(); });
setInterval(refresh,60000);
/* ---------- little sounds, made in the browser (no audio files) ---------- */
const SOUND_KEY='shrimptank-sound';
let soundOn=false, audio=null;
try{ soundOn=localStorage.getItem(SOUND_KEY)==='on'; }catch{}
function note_(at,freq,long,vol){     // a soft Game Boy style beep
  const o=audio.createOscillator(), v=audio.createGain(); o.type='square'; o.frequency.value=freq;
  v.gain.setValueAtTime(.0001,at); v.gain.exponentialRampToValueAtTime(vol,at+.01); v.gain.exponentialRampToValueAtTime(.0001,at+long);
  o.connect(v); v.connect(audio.destination); o.start(at); o.stop(at+long+.02);
}
const TUNES={task:[[660,0,.08],[990,.07,.14]], banner:[[523,0,.11],[659,.1,.11],[784,.2,.11],[1047,.3,.32]]};
function tune(name){
  if(!soundOn||!audio) return;
  TUNES[name].forEach(([f,t,long])=>note_(audio.currentTime+.02+t,f,long,.09));
}
function playSound(){                 // phones only allow this after a tap
  const Ctx=window.AudioContext||window.webkitAudioContext;
  if(!soundOn||!Ctx) return;
  try{ if(navigator.audioSession) navigator.audioSession.type='playback'; }catch{}   // iPhone: play even on silent
  if(!audio) audio=new Ctx();

  audio.resume();
}
function playSound_(){ if(soundOn&&(!audio||audio.state!=='running')) playSound(); }
function paintSound(){ const b=$('#soundBtn'); b.textContent='♪ SOUND '+(soundOn?'ON':'OFF'); b.setAttribute('aria-pressed',soundOn); }
$('#soundBtn').onclick=()=>{ soundOn=!soundOn; try{ localStorage.setItem(SOUND_KEY,soundOn?'on':'off'); }catch{}
  paintSound(); if(soundOn) playSound(); else if(audio) audio.suspend(); };
document.addEventListener('pointerdown',e=>{ if(e.target.id!=='soundBtn'&&soundOn&&(!audio||audio.state!=='running')) playSound(); });
document.addEventListener('visibilitychange',()=>{ if(!audio) return; if(document.hidden) audio.suspend(); else if(soundOn) audio.resume(); });
paintSound();
/* ---------- size the whole thing to one screen ---------- */
function fit(){
  const shell=$('#shell'), body=document.body, css=getComputedStyle(body), test=$('#test');
  const room=innerHeight-parseFloat(css.paddingTop)-parseFloat(css.paddingBottom)-12;
  const tall=()=>shell.offsetHeight-(test?test.offsetHeight:0);
  shell.style.zoom=shell.style.width=''; body.classList.remove('tight');
  if(tall()<=room) return;
  body.classList.add('tight');                                   // first close up the spacing
  if(tall()>room){ shell.style.width=shell.offsetWidth+'px';    // keep the same layout, then shrink what is left over
    shell.style.zoom=Math.max(.6,room/tall()); }
}
const typing=()=>document.activeElement&&document.activeElement.tagName==='INPUT';
addEventListener('resize',()=>{ if(!typing()) fit(); });        // the keyboard must not shrink the tank
addEventListener('orientationchange',()=>setTimeout(fit,300));
addEventListener('pageshow',fit);
document.addEventListener('focusout',()=>setTimeout(()=>{ if(!typing()){ scrollTo(0,0); fit(); } },250));
tidy(); rollover(); render(); syncTank(); requestAnimationFrame(frame);
fit();
