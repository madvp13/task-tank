/* ART. To use your own drawing, put a transparent PNG in assets/ and list it here,
   e.g.  const MY_ART = { plain1: 'assets/shrimp.png', loach: 'assets/loach.png' };
   Creatures should face RIGHT. Anything not listed uses the pixel stand-in. */
const MY_ART = {};

const SHRIMP = [
"..........k.....",
"...........k.kkk",
"....ooooo..kk...",
"..oobobobooo....",
".obbbbbbbbbkoo..",
"obbbbbbbbbbbbo..",
"obo.o.o.ooooo...",
"oo...o.o.o......"];
const LOACH = [
".....ooooooooooooooooooooooooo..",
"..ooossbbbssbbbssbbbssbbbssbbboo",
"obbbbssbbbssbbbssbbbssbbbssbbkbo",
"..ooobbbbbbbbbbbbbbbbbbbbbbbbboo",
".....ooooooooooooooooooooooooo.w",
"..............................w."];
const SNAIL = [
"............k.k.",
"....oooo....k.k.",
"..oobssboo..k.k.",
".obsbbbbsbo.ooo.",
".obsbssbsbooccko",
".obsbbsbsbocccco",
".oobssssboccccco",
"cccccccccccccco."];
const TETRA = [
".......ooo......",
"o.....ossso.....",
"oo..oossssssoo..",
"orooasssssssako.",
"orrrrrrbbbbbbbbo",
"oo..oorrbbbboo..",
"o......ooooo...."];
const ANGEL = [
"........oo......",
".......obo......",
"......obso......",
".....obbso......",
"....obsbbso.....",
"...obbsbbsbo....",
"o.obbbsbbsbbo...",
"oobbbbsbbsbkbo..",
"obbbbbsbbsbbbbo.",
"oobbbbsbbsbbbo..",
"o.obbbsbbsbbo...",
"...obbsbbsbo....",
"....obsbbso.....",
".....obbsoy.....",
"......obso.y....",
".......obo..y...",
"........oo...y.."];
const CRAB = [
".oo............oo.",
"obbo..........obbo",
"ob.o...k..k...o.bo",
".obo...o..o...obo.",
"..oboooooooooobo..",
"...obbbhhhhbbbo...",
"..obbbbbbbbbbbbo..",
".oobbbbwwwwbbbboo.",
"o..ooooooooooo...o",
".o.o.o......o.o.o.",
"o..o..........o..o"];
/* Decorations: 48x52 pixel drawings, bottom of the picture sits in the sand. */
function decorCanvas(draw,H=52,W=48){
  const c=document.createElement('canvas'); c.width=W; c.height=H; const x=c.getContext('2d');
  const box=(col,a,b,w,h)=>{x.fillStyle=col;x.fillRect(Math.round(a),Math.round(b),w,h);};
  const blob=(col,cx,cy,rx,ry)=>{for(let j=-ry;j<=ry;j++){const w=Math.round(rx*Math.sqrt(1-(j*j)/((ry+.5)**2)));box(col,cx-w,cy+j,w*2+1,1);}};
  const line=(col,a,b,c2,d,t,t2=t)=>{const n=Math.ceil(Math.hypot(c2-a,d-b))||1;for(let i=0;i<=n;i++){const k=Math.round(t+(t2-t)*i/n);box(col,a+(c2-a)*i/n-k/2,b+(d-b)*i/n-k/2,k,k);}};
  draw(box,blob,line);
  /* dark outline around whatever was drawn */
  const im=x.getImageData(0,0,W,H), p=im.data, solid=[];
  for(let i=3;i<p.length;i+=4) solid.push(p[i]>0);
  for(let j=0;j<H;j++) for(let i=0;i<W;i++){ const k=j*W+i; if(solid[k]) continue;
    if((i>0&&solid[k-1])||(i<W-1&&solid[k+1])||(j>0&&solid[k-W])||(j<H-1&&solid[k+W])) p.set([38,28,50,255],k*4); }
  x.putImageData(im,0,0); return c;
}
const DECOR_ART={
kelp(){},
arch(){},
pillar(){},
columns(){},
floater(){},
redstem(){},
driftwood(box,blob,line){ const w='#7a4a5e', hi='#a86f7d', lo='#57323f';
  const path=(pts,col,t0,t1)=>pts.slice(1).forEach((p,i)=>{ const n=pts.length-1; line(col,...pts[i],...p,Math.round(t0+(t1-t0)*i/n),Math.round(t0+(t1-t0)*(i+1)/n)); });
  const curve=(a,b,c,d)=>Array.from({length:15},(_,i)=>{const t=i/14,u=1-t;return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);});
  const hump=curve([8,57],[10,22],[44,22],[48,46]);
  path(curve([22,34],[14,24],[18,14],[10,12]),w,10,4); line(w,10,12,4,3,4,2);      // tall branch
  line(w,15,19,25,7,5,2);
  path(curve([42,37],[46,24],[52,26],[60,15]),w,8,3); line(w,60,15,69,13,3,2);     // middle branch
  path(curve([44,42],[60,56],[72,40],[92,52]),w,11,4);                             // long reach to the right
  line(w,70,48,80,36,5,2); line(w,48,46,56,57,7,4);
  path(hump,w,11,11); line(w,9,52,2,57,8,5);                                        // the round hollow
  path(hump.map(([x,y])=>[x,y-3]).slice(1,12),hi,1,1); path(hump.map(([x,y])=>[x+1,y+2]).slice(2,13),lo,1,1);
  path(curve([48,44],[62,54],[72,42],[90,51]),hi,1,1); path(curve([46,49],[62,59],[72,45],[86,52]),lo,1,1);
  line(hi,19,30,11,13,1); line(hi,44,33,57,18,1); blob(lo,45,42,3,2); blob(hi,45,42,1,1); },
plant(box,blob,line){ [[24,2,0],[14,10,-3],[34,8,3],[7,24,-4],[41,22,4]].forEach(([tx,ty,b],n)=>{ const col=n%2?'#3f8a55':'#63b86f';
  line(col,24,50,24+b*2,32,5,4); line(col,24+b*2,32,tx,ty,4,1); line('#a6dd8f',24,48,24+b*2,32,1); }); },
rock(box,blob){ blob('#7d8494',20,36,18,14); blob('#9aa0ad',18,33,13,9); blob('#c4c9d4',14,29,6,3);
  blob('#656a78',36,43,10,8); blob('#8a90a0',34,41,6,4); box('#656a78',22,38,8,1); box('#4fa36b',8,26,9,2); box('#4fa36b',11,24,4,2); },
coral(box,blob,line){ const c='#e8676b'; line(c,24,50,24,30,9,6); [[24,30,10,16],[24,34,39,18],[24,26,28,5],[14,21,5,8],[13,22,18,6],[35,22,44,9],[34,23,32,10],[24,44,9,34],[24,42,40,36]].forEach(([a,b,c2,d])=>{ line(c,a,b,c2,d,5,3); blob('#ffa3a0',c2,d,2,2); }); },
log(box,blob,line){ const w='#8f4430', hi='#b9654a', lo='#642a20';
  line(w,20,38,12,20,7,4); line(w,12,20,5,15,4,2); line(w,52,37,62,21,7,3); line(w,62,21,72,17,3,2);      // branches
  line(w,8,43,40,40,13,12); line(w,40,40,71,42,12,10);                                                      // the long log
  line(w,12,45,3,50,6,4); line(w,66,45,76,50,6,4);
  [[9,39,30,37,hi],[34,36,58,37,hi],[14,43,44,42,lo],[50,42,70,41,lo],[8,46,22,45,hi],[30,46,52,45,hi],[58,45,68,46,hi],[24,40,36,39,lo]].forEach(([a,b,c,d,col])=>line(col,a,b,c,d,1));   // grain
  line(hi,19,36,13,22,1); line(lo,23,35,16,21,1); line(hi,53,35,61,23,1); line(lo,57,36,64,24,1);
  blob(lo,46,40,4,2); blob(hi,46,40,2,1); box(lo,46,40,1,1);                                                 // knot
  blob('#c98a62',72,42,3,5); blob(w,72,42,2,3); box('#e0a878',72,42,1,1); },
anchor(box,blob,line){ const a='#7f8798'; blob(a,24,7,6,5); blob('#2f6f91',24,7,2,2); line(a,24,12,24,47,6); line(a,13,18,35,18,5);
  [[-1],[1]].forEach(([d])=>{ line(a,24,47,24+d*13,43,5); line(a,24+d*13,43,24+d*19,31,5); line(a,24+d*19,30,24+d*14,35,3); }); line('#b9c0cf',23,13,23,44,2); }
};
/* tall kelp is two layers so shrimp can swim between the fronds */
function frond(box,blob,line,x,top,sway,col,hi){
  let px=x, py=102;
  for(let k=1;k<=6;k++){ const nx=x+Math.sin(k*1.3+sway)*4, ny=102-(102-top)*k/6;
    line(col,px,py,nx,ny,4,3); line(hi,px,py,nx,ny,1);
    if(k<6){ const d=k%2?1:-1; line(col,nx,ny,nx+d*7,ny-7,4,1); } px=nx; py=ny; }
}
const KELP_BACK=(box,blob,line)=>{ frond(box,blob,line,14,20,1,'#35704a','#4f9460'); frond(box,blob,line,33,32,3,'#35704a','#4f9460'); };
const KELP_FRONT=(box,blob,line)=>{ frond(box,blob,line,24,3,0,'#58a864','#9ad68a'); frond(box,blob,line,39,54,2,'#58a864','#9ad68a'); };

/* floater: round pads on the surface with long trailing roots (two layers to swim through) */
const roots=(line,list,col)=>list.forEach(([x,len,s])=>{ let px=x,py=12;
  for(let k=1;k<=5;k++){ const nx=x+Math.sin(k*1.4+s)*2.5, ny=12+len*k/5; line(col,px,py,nx,ny,1,1);
    if(k<5){ line(col,nx,ny,nx+(k%2?3:-3),ny+3,1,1); } px=nx; py=ny; } });
const FLOATER_BACK=(box,blob,line)=>{ roots(line,[[12,34,1],[22,48,3],[36,40,5],[45,26,2]],'#8a6f7c');
  [[15,9,8],[40,9,8]].forEach(([x,y,r])=>blob('#3f7f4a',x,y,r,3)); };
const FLOATER_FRONT=(box,blob,line)=>{ roots(line,[[17,52,0],[29,32,2],[41,45,4]],'#c4a5a8');
  [[9,11,7],[24,8,9],[34,12,7],[48,11,6]].forEach(([x,y,r])=>{ blob('#5fa457',x,y,r,3); blob('#8ccc6e',x-1,y-1,r-3,1); box('#3f7f4a',x,y,1,3); });
  box('#fdf6e8',27,4,3,2); box('#fdf6e8',26,5,5,1); box('#f2c14e',28,5,1,1); };

/* red stem plant: tall leafy stalks, also two layers */
const stem=(box,blob,line,x,top,s,col,hi)=>{ let px=x,py=102;
  for(let k=1;k<=8;k++){ const nx=x+Math.sin(k*.8+s)*2.5, ny=102-(102-top)*k/8;
    line('#6e3b3b',px,py,nx,ny,2,2);
    [-1,1].forEach(d=>{ const lx=nx+d*5, ly=ny-(d>0?1:-2); blob(col,lx,ly,4,2); box(hi,lx-2,ly-1,3,1); }); px=nx; py=ny; }
  blob(hi,px,py-2,2,3); };
const RED_BACK=(box,blob,line)=>{ stem(box,blob,line,13,30,1,'#8e3b4a','#b0535a'); stem(box,blob,line,37,18,4,'#8e3b4a','#b0535a'); };
const RED_FRONT=(box,blob,line)=>{ stem(box,blob,line,25,8,2,'#c4495a','#ee8a7a'); stem(box,blob,line,46,52,0,'#c4495a','#ee8a7a'); };

/* a half circle of little columns, far away: middle ones sit higher and smaller */
const COLUMNS=(box)=>{
  const col=(x,base,h,m,hi,lo)=>{ const top=base-h;
    box(lo,x-4,base-2,9,3); box(m,x-3,top,7,h-2); box(hi,x-2,top,1,h-2); box(lo,x+1,top,1,h-2); box(lo,x+3,top,1,h-2);
    box(m,x-4,top-3,9,3); box(hi,x-4,top-3,9,1); box(lo,x-5,top-1,2,2); box(lo,x+4,top-1,2,2); };
  const far=['#c5cfd2','#dde5e4','#9fadb5'], mid=['#d3d8d4','#e9ece6','#a7b0b0'], near=['#e8e2d3','#fbf8ee','#b0a99c'];
  col(28,33,19,...far); col(40,31,19,...far); col(52,33,19,...far);
  box('#c5cfd2',23,9,11,3); box('#c5cfd2',34,7,13,3); box('#c5cfd2',47,9,10,3); box('#dde5e4',34,7,13,1);   // curved lintel
  col(17,40,24,...mid); col(63,40,13,...mid);              // one is broken
  col(7,49,29,...near); col(73,49,29,...near);
  box('#b0a99c',56,47,8,3); box('#e8e2d3',56,47,8,1); };

/* the moss ball that lives in every tank from day one */
/* sandstone arch: a far spur and a near span, so shrimp can swim through the gap */
function limb(line,pts,col,t0,t1){
  for(let i=1;i<pts.length;i++){ const t=k=>Math.round(t0+(t1-t0)*k/(pts.length-1));
    line(col,...pts[i-1],...pts[i],t(i-1),t(i)); }
}
const bez=(a,b,c,d,n=18)=>Array.from({length:n+1},(_,i)=>{const t=i/n,u=1-t;
  return [0,1].map(k=>u*u*u*a[k]+3*u*u*t*b[k]+3*u*t*t*c[k]+t*t*t*d[k]);});
const ROCK='#d9a878', ROCK_HI='#f2d0a0', ROCK_LO='#a8714f';
const ARCH_BACK=(box,blob,line)=>{
  limb(line,bez([24,68],[24,46],[44,30],[62,40]),'#8d5f48',7,4);
  limb(line,bez([28,54],[32,50],[36,52],[40,58]),'#8d5f48',3,2);
  limb(line,bez([26,66],[26,48],[44,33],[60,40]),'#a8765a',1,1); };
const ARCH_FRONT=(box,blob,line)=>{
  const top=bez([9,68],[2,4],[62,0],[70,68]), at=(dx,dy)=>top.map(([x,y])=>[x+dx,y+dy]);
  limb(line,bez([22,27],[18,16],[14,14],[8,6]),ROCK,7,2);            // jagged points on top
  limb(line,bez([46,21],[52,10],[58,12],[66,5]),ROCK,6,2);
  limb(line,bez([14,15],[14,9],[17,7],[19,3]),ROCK,3,1);
  limb(line,top,ROCK,13,10);
  limb(line,bez([10,62],[6,66],[4,68],[1,70]),ROCK,8,4);
  limb(line,bez([14,62],[16,66],[20,68],[24,70]),ROCK,6,3);
  limb(line,bez([69,62],[72,66],[75,68],[79,70]),ROCK,8,4);
  /* sandstone texture: layered bands, lit edge, speckled pores */
  limb(line,at(-1,-4).slice(1,17),ROCK_HI,1,2); limb(line,at(2,3).slice(1,17),ROCK_LO,2,2);
  [[10,50],[11,36],[18,24],[34,17],[50,23],[61,37],[66,52]].forEach(([x,y],i)=>{ line(ROCK_LO,x-5,y+(i%2?2:-1),x+5,y+(i%2?-1:2),1); });
  for(let i=1;i<18;i++){ const [x,y]=top[i]; box(ROCK_LO,x+(i*7)%7-3,y+(i*5)%7-3,2,1); box(ROCK_HI,x+(i*3)%7-3,y+(i*11)%7-3,1,1); }
  [[13,42],[55,24]].forEach(([x,y])=>{ blob(ROCK_LO,x,y,3,2); blob('#7d4f3a',x,y,1,1); });
  [[30,15,4],[36,14,3],[64,42,2]].forEach(([x,y,r])=>{ blob('#4f8a52',x,y,r,2); box('#86bd6d',x-1,y-1,2,1); }); };

/* fluted column with a scrolled capital and a chipped corner */
const PILLAR=(box,blob)=>{ const m='#e8e2d3', hi='#fbf8ee', lo='#b9b1a3', dk='#948b80';
  box(m,11,81,26,6); box(hi,11,81,26,1); box(lo,11,85,26,2); box(m,14,76,20,5); box(lo,14,80,20,1);
  box(m,15,17,18,59); [17,22,27].forEach(x=>{ box(hi,x,18,2,57); box(lo,x+2,18,2,57); }); box(dk,31,18,2,57);
  box(m,13,13,22,4); box(lo,13,16,22,1);
  box(m,12,6,24,7); box(m,9,3,30,4); box(hi,9,3,30,1); box(lo,9,6,30,1);
  [12,36].forEach(x=>{ blob(m,x,11,5,5); blob(dk,x,11,2,2); blob(hi,x,11,1,1); });
  [[35,3],[36,3],[37,3],[38,3],[37,4],[38,4],[38,5]].forEach(([x,y])=>box(dk,x,y,1,1));
  [[24,44],[25,45],[25,46],[26,47],[26,48],[25,49],[25,50]].forEach(([x,y])=>box(dk,x,y,1,1));   // crack
  [[15,73,7,3],[12,79,9,2],[28,15,5,2]].forEach(([x,y,w,h])=>{ box('#4f8a52',x,y,w,h); box('#86bd6d',x+1,y,3,1); }); };

const MOSS=(box,blob)=>{ blob('#3f7a45',24,41,11,10);
  for(let i=0;i<34;i++){ const a=i/34*6.283, r=1+[1,0,2,0,1,1,0][i%7], x=24+Math.cos(a)*(10+r), y=Math.min(50,41+Math.sin(a)*(9+r));
    box(i%3?'#3f7a45':'#57995a',x,y,i%5?1:2,i%4?2:1); box('#3f7a45',24+Math.cos(a)*10.5,Math.min(50,41+Math.sin(a)*9.5),2,2); } blob('#57995a',22,39,8,7); blob('#7dbb6c',19,36,3,2);
  [[17,45],[29,44],[25,35],[31,38],[21,48],[15,39]].forEach(([a,b])=>box('#2f5e38',a,b,2,1));
  [[23,42],[28,33],[18,41],[26,47]].forEach(([a,b])=>box('#a4d68a',a,b,1,1)); };

/* shrimp: o outline, b body, then an optional stripe colour. Order = unlock order. */
const BASE=[
 {id:'plain1',name:'Tangerine shrimp',o:'#8f3d14',b:'#f27a2e'},
 {id:'plain2',name:'Orange shrimp',o:'#94501a',b:'#ff9a3d'},
 {id:'plain3',name:'Apricot shrimp',o:'#9a5a2c',b:'#ffb372'},
 {id:'plain4',name:'Rust shrimp',o:'#6e2f14',b:'#d8622f'}];
const sh=(id,name,o,b,s)=>({id,name,o,b,s});
const UNLOCKS=[
 sh('striped','Striped shrimp','#3a2e45','#fdf6e8','#c23b4e'),
 sh('yellow','Yellow shrimp','#8a6a10','#ffe14d'),
 sh('blue','Blue shrimp','#1d2f6b','#4f79e8'),
 sh('neonB','Neon blue shrimp','#135a7a','#4df0ff'),
 sh('gold','Golden shrimp','#7a5200','#ffc21a','#fff3b0'),
 sh('purple','Purple shrimp','#3f1d6b','#9a62e0'),
 sh('neonP','Neon pink shrimp','#8a1466','#ff5cd1'),
 sh('white','Snow shrimp','#7d8799','#f4f8ff'),
 sh('black','Black shrimp','#000000','#4a4254'),
 sh('galaxy','Galaxy shrimp','#120a2e','#3b2a7a','#e58bff')];
/* archived, not in play:
 sh('neonG','Neon green shrimp','#146b3a','#5cff8f') */
/* resting for now (the ANGEL drawing is kept above):
 {id:'angel',name:'Angelfish',art:ANGEL,pal:{o:'#4a4a5c',b:'#eef1f4',s:'#34343f',y:'#e8c04a',k:'#c23b2e'} ,move:'swim',w:24}  */
/* in unlock order; w = how wide it is drawn in the tank */
const CREATURES=[
 {id:'loach',name:'Loach',art:LOACH,pal:{o:'#4a3320',b:'#e0b060',s:'#5a3d26',k:'#111',w:'#8a6a45'},move:'snake',w:48},
 {id:'snail',name:'Snail',art:SNAIL,pal:{o:'#4a2f22',b:'#c9824f',s:'#8a4f2e',c:'#e8d39a',k:'#111'},move:'crawl',w:24},
 {id:'tetra',name:'Tetra',art:TETRA,pal:{o:'#27405c',b:'#cfe0ea',s:'#2fd4ff',a:'#1668c8',r:'#e8394a',k:'#111'},move:'swim',w:20},
 {id:'crab',name:'Blue crab',art:CRAB,pal:{o:'#173a6e',b:'#3f86e0',h:'#8cc2ff',w:'#eaf4ff',k:'#111'},move:'crawl',w:26,pace:3}];
