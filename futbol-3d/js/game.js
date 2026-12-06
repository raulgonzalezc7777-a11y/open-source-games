/* Estrellas del Balón · juego: jugadores, balón, colisiones, IA, cámaras, repeticiones, menú */
(()=>{'use strict';
const $=s=>document.querySelector(s);
const E=window.EDB;
if(!E||!E.ok||!E.S){$('#load').textContent='No se pudo cargar el motor 3D. Revisa tu conexión y recarga.';return;}
const{R,TAU,V3,clamp,lerp,sgn,hd,hex,angDiff}=E.U,{G,BR,FX,FZ,GW,GH,GD}=E.K,M=E.M,S=E.S,SFX=E.SFX,A=E.A;
const scene=E.scene,cam=E.cam,renderer=E.renderer,emit=E.emit,burst=E.burst,ghost=E.ghost,bolt=E.bolt,ring=E.ring,PSA=E.PSA,PSN=E.PSN;
const LANEZ=[-9,0,9],TEAMC=[0x22d3ee,0xf43f5e,0x15171c],TEAMN=['Cometas','Titanes'];
const DIFFS={facil:{react:.38,tackle:.28,special:.15,gkHome:.74,gkAway:.36,speedMul:.88},normal:{react:.24,tackle:.45,special:.35,gkHome:.6,gkAway:.5,speedMul:.97},leyenda:{react:.13,tackle:.62,special:.6,gkHome:.5,gkAway:.62,speedMul:1.05}};
let diff=DIFFS.normal;

/* ---------- datos ---------- */
const sk=(n,cost,kit,kit2,hair,skin,boots,aura)=>({n,cost,kit,kit2,hair,skin,boots,aura});
const CHARS=[
{id:'rayo',name:'Kian Volt',alias:'Rayo',num:7,hair:'spiky',vel:98,tir:72,reg:84,def:50,sp:'Estela Relámpago',spd:'Supersprint eléctrico: nadie te roba el balón y quien te toca sale volando.',tricks:['spin','elastico'],
 skins:[sk('Clásico',0,0xffd400,0x1b1b1b,0x1a1a1a,0xc68642,0xff3b30,0xfff066),sk('Neón',5,0x00e5ff,0x0a0a2a,0xf5f5f5,0xc68642,0x00ff88,0x00e5ff),sk('Dorado',12,0xd4af37,0x2a1f00,0xffe08a,0xc68642,0xffffff,0xffd700)]},
{id:'tifon',name:'Marta Ríos',alias:'Tifón',num:9,hair:'ponytail',vel:80,tir:97,reg:76,def:60,sp:'Disparo Tifón',spd:'Cañonazo envuelto en un remolino con una curva imposible.',tricks:['stepover','sombrero'],
 skins:[sk('Clásico',0,0x14b8a6,0xf8fafc,0x3b2314,0xf1c27d,0x111827,0x5eead4),sk('Tormenta',5,0x1e3a8a,0x7dd3fc,0x0f172a,0xf1c27d,0x7dd3fc,0x93c5fd),sk('Dorado',12,0xd4af37,0x2a1f00,0xfff1b8,0xf1c27d,0xffffff,0xffd700)]},
{id:'danza',name:'Nico Danza',alias:'Danza',num:10,hair:'afro',vel:86,tir:78,reg:99,def:45,sp:'Danza Fantasma',spd:'Giras como un trompo dejando clones: los rivales cercanos quedan mareados.',tricks:['spin','sombrero','stepover'],
 skins:[sk('Clásico',0,0xe11d74,0xffffff,0x1c1008,0x8d5524,0xfacc15,0xff7ab8),sk('Carnaval',5,0x22c55e,0xfacc15,0x2a1206,0x8d5524,0xf97316,0xa3e635),sk('Dorado',12,0xd4af37,0x2a1f00,0x3d2a10,0x8d5524,0xffffff,0xffd700)]},
{id:'muro',name:'Bram Stone',alias:'Muro',num:4,hair:'bald',vel:68,tir:75,reg:55,def:98,sp:'Pisotón Sísmico',spd:'Salta y golpea el suelo: la onda tumba a los rivales y les arranca el balón.',tricks:['elastico'],
 skins:[sk('Clásico',0,0x475569,0xf97316,0x5b3a1e,0xe0ac69,0xf97316,0xfb923c),sk('Volcán',5,0x7f1d1d,0x111111,0x1f1f1f,0xe0ac69,0xef4444,0xff5a1f),sk('Dorado',12,0xd4af37,0x2a1f00,0x6b4a1e,0xe0ac69,0xffffff,0xffd700)]},
{id:'fenix',name:'Aya Sol',alias:'Fénix',num:11,hair:'flame',vel:84,tir:90,reg:82,def:58,sp:'Volea Fénix',spd:'Chilena de fuego: el balón sube en parábola y cae en picado sobre la portería.',tricks:['sombrero','spin'],
 skins:[sk('Clásico',0,0xff6a00,0x7c0a02,0xff3d00,0xffdbac,0xfde047,0xff8a00),sk('Ceniza',5,0xe5e7eb,0x374151,0x9ca3af,0xffdbac,0xf43f5e,0xfda4af),sk('Dorado',12,0xd4af37,0x2a1f00,0xffb300,0xffdbac,0xffffff,0xffd700)]},
{id:'sombra',name:'Zed Noir',alias:'Sombra',num:8,hair:'mohawk',vel:88,tir:84,reg:90,def:62,sp:'Paso Sombra',spd:'Te teletransportas entre humo violeta; tu siguiente tiro es casi invisible.',tricks:['elastico','stepover'],
 skins:[sk('Clásico',0,0x6d28d9,0x111111,0x111111,0x6b4423,0xa78bfa,0xb36bff),sk('Espectro',5,0xf8fafc,0x0e7490,0x67e8f9,0x6b4423,0x22d3ee,0x67e8f9),sk('Dorado',12,0xd4af37,0x2a1f00,0x1a1a1a,0x6b4423,0xffffff,0xffd700)]},
];
const GKS=[{id:'gk',name:'Leo Muralla',alias:'Portero',num:1,hair:'spiky',vel:72,tir:60,reg:50,def:85,tricks:[],glove:0x22d3ee,skins:[sk('',0,0x84cc16,0x1a2e05,0x2b1a0e,0xd9a066,0xffffff,0xbef264)]},
 {id:'gk',name:'Iker Garra',alias:'Portero',num:1,hair:'ponytail',vel:72,tir:60,reg:50,def:85,tricks:[],glove:0xfacc15,skins:[sk('',0,0xf59e0b,0x431407,0x1a1a1a,0xf1c27d,0x111111,0xfcd34d)]}];
const TRICKN={spin:'¡Ruleta!',elastico:'¡Elástica!',sombrero:'¡Sombrero!',stepover:'¡Bicicleta!'};
const SHOWCLIP={rayo:'sombrero',tifon:'kick',danza:'danza',muro:'stomp',fenix:'volley',sombra:'elastico'};
const CAMN={tv:'TV',tercera:'3.ª persona',primera:'1.ª persona'};
const REFCH={id:'ref',name:'Colegiado',alias:'Árbitro',num:' ',hair:'spiky',vel:74,tir:50,reg:50,def:80,tricks:[],skins:[sk('',0,0x15171c,0xfacc15,0x2b2b2b,0xe0ac69,0x111111,0xfacc15)]};
M.addClip('whistle',{dur:1.1,keys:[[.18,{sR:-1.25,sRz:.3,eR:-2.15,hX:-.12,cX:-.05}],[.82,{sR:-1.25,sRz:.3,eR:-2.15,hX:-.12,cX:-.05}]]});
M.addClip('point',{dur:1.8,keys:[[.2,{sR:-1.6,sRz:.08,eR:-.05,cY:.15}],[.85,{sR:-1.6,sRz:.08,eR:-.05,cY:.15}]]});
M.addClip('card',{dur:1.4,keys:[[.25,{sR:-2.9,sRz:.15,eR:-.1,hX:-.2}],[.8,{sR:-2.9,sRz:.15,eR:-.1,hX:-.2}]]});

let save={coins:5,owned:{},sel:{},ch:0,cam:'tv',diff:'normal',dur:3};
try{const s=JSON.parse(localStorage.getItem('edb_save')||'null');if(s&&typeof s.coins==='number')save=Object.assign(save,s);}catch(e){}
const persist=()=>{try{localStorage.setItem('edb_save',JSON.stringify(save));}catch(e){}};
const owned=(c,i)=>i===0||!!save.owned[c.id+':'+i];
const skinIdx=c=>{const i=save.sel[c.id]|0;return owned(c,i)?i:0;};

/* ---------- jugadores ---------- */
let players=[],human=null,ref=null;
const actors=()=>ref?players.concat(ref):players;
const GEO={ring:new THREE.RingGeometry(.5,.62,40),cone:new THREE.ConeGeometry(.15,.3,4),star:new THREE.OctahedronGeometry(.07)};
function makePlayer(ch,skin,team,gk,lane){
 const r=M.buildRig(ch,skin,{gk,glove:ch.glove,number:ch.num,aura:skin.aura}),root=new THREE.Group();root.add(r.body);scene.add(root);
 const ringM=new THREE.Mesh(GEO.ring,new THREE.MeshBasicMaterial({color:TEAMC[team],transparent:true,opacity:.8,depthWrite:false}));ringM.rotation.x=-Math.PI/2;ringM.position.y=.025;root.add(ringM);
 const mark=new THREE.Mesh(GEO.cone,new THREE.MeshBasicMaterial({color:0xffe14d}));mark.rotation.x=Math.PI;mark.position.y=2.4;mark.visible=false;root.add(mark);
 const stars=new THREE.Group();stars.position.y=2.1;for(let i=0;i<3;i++){const s=new THREE.Mesh(GEO.star,new THREE.MeshBasicMaterial({color:0xffe14d}));s.position.set(Math.cos(i/3*TAU)*.28,0,Math.sin(i/3*TAU)*.28);stars.add(s);}stars.visible=false;root.add(stars);
 const face=team?-Math.PI/2:Math.PI/2;
 return{ch,skin,team,gk,lane,root,pos:root.position,r,ringM,mark,stars,vel:new V3(),want:new V3(),face,prevFace:face,turnS:0,ph:R()*6,P:new Float32Array(M.N),look:{x:0,y:0},seed:R()*50,
  act:null,stun:0,untack:0,boost:0,tackCD:0,stamina:100,meter:R()*25,think:R()*.3,nextShot:null,nextShotT:0,sprint:false,mass:66+ch.def*.24+(gk?6:0),
  speed:(5.4+3.2*ch.vel/100)*(team?diff.speedMul:1),hold:0,gT:0,hit:new Set(),aimZ:null,bumpT:0,stats:{g:0,s:0,t:0,d:0,r:0}};}
function disposePlayer(p){scene.remove(p.root);M.disposeRig(p.r);p.ringM.material.dispose();p.mark.material.dispose();p.stars.children.forEach(s=>s.material.dispose());}

/* ---------- balón ---------- */
const ballTex=E.canvasTex(512,256,(g,w,h)=>{g.fillStyle='#f7f7f5';g.fillRect(0,0,w,h);
 const pent=(x,y,r,c)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<5;i++){const a=i/5*TAU-Math.PI/2;g.lineTo(x+Math.cos(a)*r,y+Math.sin(a)*r*.92);}g.closePath();g.fill();};
 g.strokeStyle='rgba(0,0,0,.18)';g.lineWidth=2;for(let i=0;i<12;i++){g.beginPath();g.moveTo(i*w/12,0);g.lineTo(i*w/12+20,h);g.stroke();}
 for(let i=0;i<5;i++){pent(i*w/5+30,h*.3,26,'#151515');pent(i*w/5+80,h*.7,26,'#151515');pent(i*w/5+55,h*.5,9,'#e11d48');}g.fillStyle='#151515';g.fillRect(0,0,w,12);g.fillRect(0,h-12,w,12);});
const ball={pos:new V3(0,BR,0),vel:new V3(),owner:null,last:null,kickT:9,curve:0,curveT:0,gmul:1,eff:null,shot:null,target:null,passFrom:null,reserve:null,reserveT:0,inNet:false,hitT:0};
const ballMat=new THREE.MeshStandardMaterial({map:ballTex,roughness:.45,metalness:0,transparent:true});
const ballM=new THREE.Mesh(new THREE.SphereGeometry(BR,32,20),ballMat);ballM.castShadow=true;scene.add(ballM);
const ballGlow=new THREE.Sprite(new THREE.SpriteMaterial({map:E.dotTex,color:0xffffff,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));ballGlow.scale.set(1.6,1.6,1);ballGlow.visible=false;ballM.add(ballGlow);
let shotId=0;

/* ---------- estado ---------- */
let state='menu',clock=180,score=[0,0],koT=0,goalT=0,goalConcede=1,slowT=0,shake=0,focus=null,T=0,paused=false,matchCoins=0,scorer=null,crowdEx=0,waveV=0,waveT=0,nextWave=20;
let camMode=CAMN[save.cam]?save.cam:'tv',camYaw=Math.PI,fpPitch=.25,curFov=40;
const camPos=new V3(0,24,30),camLook=new V3(),chaser=[null,null],tmpV=new V3();
let W=1,H=1,menuScale=1;
function setFov(f){if(Math.abs(cam.fov-f)<.01)return;cam.fov=f;cam.updateProjectionMatrix();pScale();}
function pScale(){PSA.m.uniforms.scale.value=PSN.m.uniforms.scale.value=H*renderer.getPixelRatio()/(2*Math.tan(cam.fov*Math.PI/360))*menuScale;}
function applyView(){const menu=state==='menu';menuScale=1;
 if(menu){const wide=W>760;if(wide){const pw=Math.min(460,W*.48);cam.fov=36;cam.aspect=(W+pw)/H;cam.setViewOffset(W+pw,H,0,0,W,H);}else{const ph=Math.round(H*.58);cam.fov=46;cam.aspect=W/(H+ph);cam.setViewOffset(W,H+ph,0,ph,W,H);menuScale=H/(H+ph);}}
 else{cam.clearViewOffset();cam.aspect=W/H;}
 cam.updateProjectionMatrix();pScale();}
function resize(){W=innerWidth;H=innerHeight;renderer.setSize(W,H);applyView();const rc=$('#radar');rc.width=Math.round(rc.clientWidth*2);rc.height=Math.round(rc.clientHeight*2);}
addEventListener('resize',resize);

/* ---------- HUD ---------- */
let toastTO=0;
function toast(t){const e=$('#toast');e.textContent=t;e.classList.add('on');clearTimeout(toastTO);toastTO=setTimeout(()=>e.classList.remove('on'),1100);}
function banner(t){const e=$('#banner');e.textContent=t;e.classList.remove('on');void e.offsetWidth;e.classList.add('on');}
function cutIn(p){const c=$('#cut');c.style.setProperty('--a',hex(p.skin.aura));$('#cutA').textContent=p.ch.alias+(p.team?' (rival)':'');$('#cutS').textContent=p.ch.sp;c.classList.remove('on');void c.offsetWidth;c.classList.add('on');}
const slow=t=>{slowT=Math.max(slowT,t);},doFocus=(p,t)=>{focus={p,t};};

/* ---------- acciones ---------- */
const LOCK=new Set(['kick','pass','trick','tackle','slide','fall','dive','stomp','volley','throw','celebrate','header','stumble']);
const fwd=p=>({x:Math.sin(p.face),z:Math.cos(p.face)});
const busy=p=>p.stun>0||(p.act&&LOCK.has(p.act.type));
function setAct(p,type,o){o=o||{};const clip=o.clip!==undefined?o.clip:(M.CLIPS[type]?type:null),c=clip&&M.CLIPS[clip];
 const dur=o.dur||(c?c.dur:.5);p.act=Object.assign({type,clip,t:0,dur,fireAt:c&&c.fire?dur*c.fire:0},o,{dur});return p.act;}
function startShot(p,power){if(ball.owner!==p)return;let kind=null;if(p.nextShot){kind=p.nextShot;p.nextShot=null;power=1;}
 const vol=kind==='fenix',c=M.CLIPS[vol?'volley':'kick'],dur=kind?(vol?1.05:.72):c.dur;
 setAct(p,vol?'volley':'kick',{dur,fireAt:dur*c.fire,fire:()=>{if(ball.owner===p)shoot(p,power,kind);}});
 if(kind){slow(.7);doFocus(p,1.1);}}
function shoot(p,power,kind){
 const dir=p.team?-1:1,gx=FX*dir,acc=p.ch.tir/100,k=players.find(q=>q.gk&&q.team!==p.team);
 let tz=(p.aimZ!=null&&Math.abs(p.aimZ)>.2)?p.aimZ*3.3*dir:(k&&k.pos.z>0?-1:1)*(2+R()*1.3);
 const err=(1-acc)*3+power*.9*(1-acc)+.25;tz+=(R()-.5)*err;
 let ty=.3+power*1.8+(R()-.5)*err*.5;if(power>.96)ty+=R()*(1-acc)*4;ty=Math.max(.25,ty);
 let speed=15+power*17*(.7+.3*acc),curve=(R()-.5)*6,gmul=1;
 if(kind==='tifon'){speed=33;tz=(tz>0?1:-1)*(2.6+R()*.7);curve=(tz>0?-1:1)*34;ty=.9+R()*.9;}
 if(kind==='fenix'){speed=22;gmul=2.5;ty=1.6+R()*.6;tz=clamp(tz,-3.2,3.2);ring(p.pos,p.skin.aura,6);}
 if(kind==='sombra'){speed=30;tz=clamp(tz,-3.3,3.3);ty=clamp(ty,.3,2.1);}
 p.stats.s++;launch(gx,ty,tz,speed,curve,gmul,kind,p,power,true);
 SFX.kick(power);if(power>.8||kind){shake=Math.max(shake,kind?.5:.25);burst(ball.pos,kind?p.skin.aura:0xffffff,kind?40:14,kind?9:5);}
 if(kind)burst(ball.pos,p.skin.aura,30,12,{g:0,l:.5});}
function launch(tx,ty,tz,speed,curve,gmul,eff,kicker,power,isShot){const b=ball,p0=b.pos;b.owner=null;
 let dx=tx-p0.x,dz=tz-p0.z,D=Math.hypot(dx,dz)||.01,t=D/speed;const tz2=tz-.5*curve*t*t;dz=tz2-p0.z;D=Math.hypot(dx,dz)||.01;t=D/speed;
 b.vel.set(dx/D*speed,(ty-p0.y+.5*G*gmul*t*t)/t,dz/D*speed);b.curve=curve;b.curveT=Math.max(t,.2);b.gmul=gmul;b.eff=eff;b.last=kicker;b.kickT=0;b.target=null;
 b.shot=isShot?{id:++shotId,team:kicker.team,power}:null;if(isShot)keepersReact();}
function keepersReact(){const b=ball;for(const k of players){if(!k.gk||k.team===b.shot.team)continue;
 const gx=k.team?FX:-FX,vx=b.vel.x;if(sgn(vx)!==sgn(gx)||Math.abs(vx)<1)continue;const t=(gx-b.pos.x)/vx;if(t<0||t>3)continue;
 const ct=Math.min(t,b.curveT),zp=b.pos.z+b.vel.z*t+.5*b.curve*ct*ct+b.curve*ct*(t-ct);let yp=b.pos.y+b.vel.y*t-.5*G*b.gmul*t*t;if(yp<0)yp=.3;
 if(Math.abs(zp)>GW-.05||yp>GH-.05)continue;
 let c=k.team===0?diff.gkHome:diff.gkAway;c-=b.shot.power*.22;c-=Math.max(0,Math.abs(zp)-2.5)*.16;const dist=Math.abs(gx-b.pos.x);c+=dist>22?.22:dist<9?-.12:0;if(yp>1.9)c-=.08;
 if(b.eff==='tifon')c=.12;else if(b.eff==='fenix')c=.2;else if(b.eff==='sombra')c=.16;
 const sv=R()<clamp(c,.03,.92),reach=Math.max(.12,t-.05);let tz;
 if(sv)tz=clamp(zp,-GW,GW);else tz=Math.abs(zp-k.pos.z)<1.3?k.pos.z-sgn(zp||.1)*1.9:lerp(k.pos.z,zp,.35+R()*.25);
 tz=clamp(tz,-4.6,4.6);const lx=Math.cos(k.face),lz=-Math.sin(k.face),dx=gx-sgn(gx)*.8-k.pos.x;
 setAct(k,'dive',{clip:null,dur:reach+1.15,reach,z0:k.pos.z,x0:k.pos.x,tz,tx:gx-sgn(gx)*.8,ty:yp,save:sv,shotId:b.shot.id,side:-sgn((tz-k.pos.z)*lz+dx*lx||.1)});}}
function startPass(p,q){setAct(p,p.gk?'throw':'pass',{fire:()=>doPass(p,q)});}
function doPass(p,q){const b=ball;if(b.owner!==p)return;const tx=q.pos.x+q.vel.x*.45,tz=q.pos.z+q.vel.z*.45,d=Math.hypot(tx-b.pos.x,tz-b.pos.z);
 if(d>20||p.gk)launch(tx,.5,tz,clamp(d*.9,13,24),0,1,null,p,.4,false);
 else{const sp=clamp(7+d*.75,9,21);b.owner=null;b.vel.set((tx-b.pos.x)/d*sp,0,(tz-b.pos.z)/d*sp);b.last=p;b.kickT=0;b.shot=null;b.eff=null;b.curve=0;b.gmul=1;}
 b.target=q;b.passFrom=p;if(p.team===0&&!q.gk)human=q;SFX.kick(.25);}
function distSeg(o,a,b){const abx=b.x-a.x,abz=b.z-a.z,l=abx*abx+abz*abz||1;const t=clamp(((o.x-a.x)*abx+(o.z-a.z)*abz)/l,0,1);return Math.hypot(o.x-(a.x+abx*t),o.z-(a.z+abz*t));}
function bestMate(p,dv){const dir=p.team?-1:1,fw=dv&&(dv.x||dv.z)?dv:fwd(p),fl=Math.hypot(fw.x,fw.z)||1;let best=null,bs=-1e9,bo=0;
 for(const q of players){if(q.team!==p.team||q===p||q.gk)continue;const dx=q.pos.x-p.pos.x,dz=q.pos.z-p.pos.z,d=Math.hypot(dx,dz);if(d<2.2)continue;
  let open=9;for(const o of players)if(o.team!==p.team)open=Math.min(open,distSeg(o.pos,p.pos,q.pos));
  const al=(dx*fw.x+dz*fw.z)/(d*fl),sc=(dv?al*4:0)+Math.min(open,4)*.8-d*.04+dx*dir*.07;if(sc>bs){bs=sc;best=q;bo=open;}}
 return{q:best,open:bo,score:bs};}
function startTrick(p){if(ball.owner!==p||!p.ch.tricks.length)return;const kind=p.ch.tricks[(R()*p.ch.tricks.length)|0],side=R()<.5?-1:1;
 setAct(p,'trick',{clip:kind,kind,side,mirror:(kind==='elastico'||kind==='stepover')&&side<0,fire:()=>trickFire(p)});p.untack=.65;p.meter=Math.min(100,p.meter+8);p.stats.r++;
 SFX.trick();burst(p.pos,p.skin.aura,12,4,{y:.3});if(p===human||p.team===1)toast(TRICKN[kind]);}
function trickFire(p){const a=p.act,f=fwd(p);
 if(a.kind==='sombrero'&&ball.owner===p){ball.owner=null;ball.vel.set(f.x*7.5,7,f.z*7.5);ball.reserve=p;ball.reserveT=.95;ball.last=p;ball.kickT=0;p.vel.x+=f.x*4;p.vel.z+=f.z*4;}
 else if(a.kind==='elastico'||a.kind==='stepover'){p.vel.x+=f.z*a.side*7+f.x*2;p.vel.z+=-f.x*a.side*7+f.z*2;}
 else{p.vel.x+=f.x*4;p.vel.z+=f.z*4;}}
function startTackle(p){if(p.tackCD>0)return;p.tackCD=.7;setAct(p,'tackle',{fire:()=>{const o=ball.owner;if(o&&o.team!==p.team&&hd(o.pos,p.pos)<1.7)resolveTackle(p,o,0);else if(!o&&hd(ball.pos,p.pos)<1.3&&ball.pos.y<1)gain(p);}});}
function startSlide(p){if(p.tackCD>0)return;p.tackCD=1.1;setAct(p,'slide',{done:false});SFX.tackle();for(let i=0;i<10;i++)emit(PSN,p.pos.x,.1,p.pos.z,{c:0x2f7a3a,vx:(R()-.5)*3,vy:2+R()*2,vz:(R()-.5)*3,g:9,l:.8,s:.18,fl:1});}
function resolveTackle(t,o,bonus){if(o.gk)return;
 if(o.untack>0){t.stun=.5;toast('¡Se escapa!');return;}
 let c=.42+(t.ch.def-o.ch.reg)/150+bonus+(t.team===0?.12:0);if(t.team===1)c+=diff.tackle-.45;SFX.tackle();
 if(R()<clamp(c,.12,.9)){o.stun=.45;t.stats.t++;t.meter=Math.min(100,t.meter+14);burst(o.pos,0xffffff,10,4,{y:.4});
  if(bonus>0){setAct(o,'fall',{dur:1.2});o.stun=1.2;}else setAct(o,'stumble');
  if(R()<.55&&!bonus)gain(t);else{const f=fwd(t);ball.owner=null;ball.vel.set(f.x*6+(R()-.5)*3,2,f.z*6+(R()-.5)*3);ball.last=t;ball.kickT=0;}
  if(t.team===0||o===human)toast(bonus?'¡Barrida limpia!':'¡Robo!');}
 else{t.stun=Math.max(t.stun,.55);if(o===human||t===human)toast('¡Regate!');o.meter=Math.min(100,o.meter+6);}}
function knock(p,from,dur){if(p.gk&&p.act&&p.act.type==='dive')return;const dx=p.pos.x-from.x,dz=p.pos.z-from.z,d=Math.hypot(dx,dz)||1;
 setAct(p,'fall',{dur});p.stun=dur;p.vel.set(dx/d*7,0,dz/d*7);p.face=Math.atan2(-dx,-dz);
 if(ball.owner===p){ball.owner=null;ball.vel.set(-dx/d*4+(R()-.5)*2,3,-dz/d*4+(R()-.5)*2);ball.last=p;ball.kickT=0;}burst(p.pos,0xd9f99d,10,3,{y:.2,ps:PSN,g:5,s:.3});}
function doSpecial(p){if(p.meter<100||p.stun>0||p.gk)return false;if(p.act&&LOCK.has(p.act.type))return false;
 p.meter=0;cutIn(p);SFX.special();burst(p.pos,p.skin.aura,50,8,{y:1});ring(p.pos,p.skin.aura,4);p.hit=new Set();
 switch(p.ch.id){
  case'rayo':p.boost=2.6;p.untack=2.6;break;
  case'danza':setAct(p,'danza');p.untack=2.2;break;
  case'muro':setAct(p,'stomp',{fire:()=>shock(p)});break;
  case'tifon':case'fenix':p.nextShot=p.ch.id;p.nextShotT=8;if(ball.owner===p){p.aimZ=p===human?aimInput():null;startShot(p,1);}break;
  case'sombra':shadowStep(p);p.nextShot='sombra';p.nextShotT=6;break;}
 slow(.45);if(camMode==='tv')doFocus(p,.9);return true;}
function shock(p){ring(p.pos,p.skin.aura,14);ring(p.pos,0xffffff,9);shake=.8;SFX.boom();burst(p.pos,0xcbb89a,60,9,{ps:PSN,y:.2,g:9,s:.45,up:.6});
 for(const q of players)if(q.team!==p.team&&!q.gk&&hd(q.pos,p.pos)<7)knock(q,p.pos,1.6);}
function shadowStep(p){const f=human===p?inputDir():null;let dx,dz;if(f&&(f.x||f.z)){const l=Math.hypot(f.x,f.z);dx=f.x/l;dz=f.z/l;}
 else if(p.team===1||ball.owner===p){const g=p.team?-FX:FX,l=Math.hypot(g-p.pos.x,p.pos.z)||1;dx=(g-p.pos.x)/l;dz=-p.pos.z/l;}else{const v=fwd(p);dx=v.x;dz=v.z;}
 ghost(p,p.skin.aura,.8);burst(p.pos,p.skin.aura,40,4,{y:1,g:-1,s:.7,l:1});
 p.pos.x=clamp(p.pos.x+dx*7,-30.5,30.5);p.pos.z=clamp(p.pos.z+dz*7,-19,19);p.face=Math.atan2(dx,dz);p.untack=.8;
 burst(p.pos,p.skin.aura,40,4,{y:1,g:-1,s:.7,l:1});for(const q of players)if(q.team!==p.team&&!q.gk&&hd(q.pos,p.pos)<3.2)q.stun=1;}
function gain(p){const b=ball;b.owner=p;b.vel.set(0,0,0);b.shot=null;b.eff=null;b.target=null;b.curve=0;b.gmul=1;b.reserveT=0;
 if(b.passFrom&&b.passFrom.team===p.team&&b.passFrom!==p)b.passFrom.meter=Math.min(100,b.passFrom.meter+8);b.passFrom=null;
 if(p.team===0&&!p.gk)human=p;p.hold=0;}
function doHeader(p){const b=ball,dir=p.team?-1:1,gx=FX*dir,dG=Math.hypot(gx-p.pos.x,p.pos.z);
 setAct(p,'header',{fireAt:0});p.act.fired=true;b.pos.set(p.pos.x+Math.sin(p.face)*.15,1.85,p.pos.z+Math.cos(p.face)*.15);
 if(dG<17){const k=players.find(q=>q.gk&&q.team!==p.team);launch(gx,.6+R()*1.4,(k&&k.pos.z>0?-1:1)*(1+R()*2.6),15+R()*4,0,1,null,p,.55,true);p.stats.s++;}
 else{const m=bestMate(p,{x:dir,z:0});if(m.q)launch(m.q.pos.x,.5,m.q.pos.z,13,0,1,null,p,.3,false);else launch(p.pos.x+dir*12,.3,p.pos.z*.6,12,0,1,null,p,.3,false);b.target=m.q||null;}
 SFX.kick(.35);burst(b.pos,0xffffff,10,4);if(p.team===0||dG<17)toast('¡Cabezazo!');}

/* ---------- control humano ---------- */
const held=new Set(),queue=[];let charging=false,chargeT=0;const joy={x:0,y:0,id:null},tch={sprint:false};
const KEYMAP={Space:'shoot',KeyJ:'shoot',KeyE:'pass',KeyK:'pass',KeyQ:'trick',KeyL:'trick',KeyF:'special',KeyI:'special'};
function rawDir(){let x=joy.x,z=joy.y;if(held.has('KeyA')||held.has('ArrowLeft'))x-=1;if(held.has('KeyD')||held.has('ArrowRight'))x+=1;if(held.has('KeyW')||held.has('ArrowUp'))z-=1;if(held.has('KeyS')||held.has('ArrowDown'))z+=1;
 const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}return{x,z};}
function inputDir(){const r=rawDir();if(camMode==='tv')return r;const vy=camYaw+orbit.yaw,fx=Math.sin(vy),fz=Math.cos(vy);return{x:-fz*r.x-fx*r.z,z:fx*r.x-fz*r.z};}
const aimInput=()=>{const d=inputDir();return d.z;};
function cycleCam(){const k=Object.keys(CAMN);camMode=k[(k.indexOf(camMode)+1)%k.length];save.cam=camMode;persist();$('#camB').textContent=CAMN[camMode];$('#camSel').value=camMode;toast('Cámara: '+CAMN[camMode]);if(human)camYaw=Math.atan2(FX-human.pos.x,-human.pos.z);}
addEventListener('keydown',e=>{if(state==='menu')return;const k=e.code;
 if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(k))e.preventDefault();
 if(k==='KeyP'||k==='Escape'){if(!e.repeat)togglePause();return;}
 if(k==='KeyC'){if(!e.repeat)cycleCam();return;}
 if(e.repeat)return;held.add(k);if(KEYMAP[k])queue.push([KEYMAP[k],true]);});
addEventListener('keyup',e=>{held.delete(e.code);if(KEYMAP[e.code])queue.push([KEYMAP[e.code],false]);});
addEventListener('blur',()=>{held.clear();charging=false;});
function humanAct(a,down){const p=human;if(!p)return;
 if(a==='shoot'&&!down){if(charging){charging=false;if(ball.owner===p&&!busy(p)){p.aimZ=aimInput();startShot(p,.32+.68*Math.min(1,chargeT/.85));}}return;}
 if(!down)return;
 if(p.act&&p.act.type==='danza'&&(a==='shoot'||a==='pass'))p.act=null;
 if(busy(p))return;
 switch(a){
  case'shoot':if(ball.owner===p){if(p.nextShot){p.aimZ=aimInput();startShot(p,1);}else{charging=true;chargeT=0;}}else startTackle(p);break;
  case'pass':if(ball.owner===p){const m=bestMate(p,inputDir());if(m.q)startPass(p,m.q);}else switchPlayer();break;
  case'trick':if(ball.owner===p)startTrick(p);else startSlide(p);break;
  case'special':if(!doSpecial(p)&&p.meter<100)toast('Especial: '+Math.floor(p.meter)+'%');break;}}
function switchPlayer(){let best=null,bd=1e9;for(const q of players){if(q.team||q.gk||q===human)continue;const d=hd(q.pos,ball.pos);if(d<bd){bd=d;best=q;}}if(best){human=best;burst(best.pos,0xffe14d,10,3,{y:2});}}
function humanControl(dt){const p=human;while(queue.length){const[a,d]=queue.shift();humanAct(a,d);}
 const d=inputDir();p.want.set(d.x,0,d.z);p.sprint=held.has('ShiftLeft')||held.has('ShiftRight')||tch.sprint;
 if(charging){chargeT+=dt;if(ball.owner!==p)charging=false;}}

/* ---------- IA ---------- */
function nearestOpp(p){let best=null,bd=1e9;for(const q of players)if(q.team!==p.team&&!q.gk){const d=hd(p.pos,q.pos);if(d<bd){bd=d;best=q;}}return[best,bd];}
function moveTo(p,x,z,spr){const dx=x-p.pos.x,dz=z-p.pos.z,d=Math.hypot(dx,dz);if(d<.35){p.want.set(0,0,0);p.sprint=false;return d;}const k=Math.min(1,d/1.5);p.want.set(dx/d*k,0,dz/d*k);p.sprint=spr&&d>3&&p.stamina>25;return d;}
function computeChasers(){const b=ball,px=b.pos.x+b.vel.x*.3,pz=b.pos.z+b.vel.z*.3;for(const t of [0,1]){let best=null,bd=1e9;
 for(const p of players){if(p.team!==t||p.gk||p===human||p.stun>0)continue;const d=Math.hypot(p.pos.x-px,p.pos.z-pz);if(d<bd){bd=d;best=p;}}
 if(t===0&&human&&best){const hdist=Math.hypot(human.pos.x-px,human.pos.z-pz);if(!(b.owner&&b.owner.team===1&&bd<12)&&bd>hdist-2)best=null;}chaser[t]=best;}}
function aiCarrier(p,dt){const me=p.pos,dir=p.team?-1:1,oppX=FX*dir,dG=Math.hypot(oppX-me.x,me.z),[o,od]=nearestOpp(p);
 p.think-=dt;if(p.think<=0&&!p.act){p.think=diff.react+R()*.15;
  if(p.meter>=100&&R()<diff.special+.2){const id=p.ch.id;if(((id==='tifon'||id==='fenix')&&dG<26)||(id==='rayo'&&dG>14)||(id==='danza'&&od<3.2)||(id==='sombra'&&dG<30&&dG>12)||(id==='muro'&&od<4)){if(doSpecial(p))return;}}
  if(p.nextShot&&dG<27){p.aimZ=null;startShot(p,1);return;}
  if(dG<9||(dG<22&&R()<.22+(22-dG)/28)){p.aimZ=null;startShot(p,clamp(.45+dG/30+R()*.15,.3,.97));return;}
  if(od<2.8){const r=R();if(r<.12+.3*p.ch.reg/100&&p.untack<=0){startTrick(p);return;}if(r<.7){const m=bestMate(p,null);if(m.q&&m.open>1.2){startPass(p,m.q);return;}}}
  else if(R()<.05){const m=bestMate(p,null);if(m.q&&m.open>2){startPass(p,m.q);return;}}}
 let tx=oppX-dir*3,tz=me.z*.6;if(o&&od<5&&(o.pos.x-me.x)*dir>0)tz=me.z+(me.z>o.pos.z?1:-1)*5;
 moveTo(p,tx,clamp(tz,-16,16),p.stamina>30&&od<6);}
function aiOutfield(p,dt){const b=ball,me=p.pos,dir=p.team?-1:1,ownX=-FX*dir,own=b.owner;
 if(p.act&&p.act.type==='danza'){moveTo(p,FX*dir,me.z*.5,false);return;}
 if(own===p){aiCarrier(p,dt);return;}
 if(own&&own.team===p.team){const tx=clamp(b.pos.x+dir*(p.lane===1?9:5),-27,27),tz=LANEZ[p.lane]*1.15+Math.sin(T*.6+p.lane*2)*2.5;moveTo(p,tx,tz,Math.abs(tx-me.x)>8);return;}
 if(!own&&b.target===p){moveTo(p,b.pos.x+b.vel.x*.25,b.pos.z+b.vel.z*.25,true);return;}
 if(chaser[p.team]===p){const lead=own?.15:.35;moveTo(p,b.pos.x+b.vel.x*lead,b.pos.z+b.vel.z*lead,true);
  p.think-=dt;if(own&&own.team!==p.team&&p.think<=0&&!busy(p)){p.think=p.team?diff.react:.3;const od=hd(me,own.pos),tk=p.team?diff.tackle:.4;
   if(p.meter>=100&&p.ch.id==='muro'&&od<5&&R()<diff.special+.3&&doSpecial(p))return;
   if(od<1.6&&R()<tk)startTackle(p);else if(od>1.6&&od<3.4&&R()<tk*.3){const f=fwd(p);if((own.pos.x-me.x)*f.x+(own.pos.z-me.z)*f.z>0)startSlide(p);}}
  if(own&&own.team!==p.team&&p.meter>=100&&p.ch.id==='rayo'&&R()<.01)doSpecial(p);return;}
 const tx=lerp(ownX+dir*4,b.pos.x,p.lane===1?.45:.62),tz=LANEZ[p.lane]*.7+b.pos.z*.35;moveTo(p,tx,tz,Math.abs(tx-me.x)>10);}
function aiGK(p,dt){const b=ball,gx=p.team?FX:-FX,dir=p.team?-1:1;
 if(b.owner===p){p.want.set(0,0,0);p.hold+=dt;if(p.hold>.9&&!p.act){const m=bestMate(p,null);if(m.q)startPass(p,m.q);}return;}
 const dB=Math.hypot(b.pos.x-gx,b.pos.z);
 if(!b.owner&&dB<8.5&&Math.hypot(b.vel.x,b.vel.z)<14){let mine=true;for(const q of players)if(q.team!==p.team&&hd(q.pos,b.pos)<hd(p.pos,b.pos)-1)mine=false;if(mine){moveTo(p,b.pos.x,b.pos.z,true);return;}}
 moveTo(p,gx+dir,clamp(b.pos.z*.3,-3.2,3.2),false);}

function refAI(){const r=ref,b=ball;if(r.act&&r.act.type==='ref'){r.want.set(0,0,0);r.sprint=false;return;}
 if(state==='goal'){moveTo(r,clamp(b.pos.x*.4,-14,14),sgn(r.pos.z||1)*7,false);return;}
 if(state!=='play'){r.want.set(0,0,0);return;}
 const tx=clamp(b.pos.x*.82,-25,25),tz=clamp(b.pos.z+(b.pos.z>0?-8:8),-15,15),d=Math.hypot(tx-r.pos.x,tz-r.pos.z);moveTo(r,tx,tz,d>9);}
function refSignal(clip,face){if(!ref)return;setAct(ref,'ref',{clip});if(face!=null){ref.face=face;}}
/* ---------- jugadores: movimiento, pose y colisiones ---------- */
function clampPlayer(p){const x=p.pos,ax=Math.abs(x.x);
 if(ax>FX-.4){if(ax>FX){x.z=clamp(x.z,-(GW-.35),GW-.35);if(ax>FX+GD-.35)x.x=sgn(x.x)*(FX+GD-.35);}else if(Math.abs(x.z)>GW-.35)x.x=sgn(x.x)*(FX-.4);}
 x.z=clamp(x.z,-19.6,19.6);
 for(const gx of [-FX,FX])for(const pz of [-GW,GW]){const dx=x.x-gx,dz=x.z-pz,d=Math.hypot(dx,dz);if(d<.42&&d>1e-4){x.x=gx+dx/d*.42;x.z=pz+dz/d*.42;}}}
function updatePlayer(p,dt,live){
 p.stun=Math.max(0,p.stun-dt);p.untack=Math.max(0,p.untack-dt);p.tackCD=Math.max(0,p.tackCD-dt);p.bumpT=Math.max(0,p.bumpT-dt);
 if(p.boost>0){p.boost-=dt;p.gT-=dt;if(p.gT<=0){p.gT=.05;ghost(p,p.skin.aura,.35);const a=p.pos.clone();a.y=1;bolt(a,a.clone().add(new V3((R()-.5)*2.4,R()*1.2-.5,(R()-.5)*2.4)),p.skin.aura);}
  emit(PSA,p.pos.x,.2+R()*1.5,p.pos.z,{c:p.skin.aura,vy:1,l:.3,s:.3});
  for(const q of players)if(q.team!==p.team&&!q.gk&&!p.hit.has(q)&&hd(q.pos,p.pos)<1.15){p.hit.add(q);knock(q,p.pos,1.2);SFX.tackle();}}
 if(p.nextShot){p.nextShotT-=dt;if(p.nextShotT<=0)p.nextShot=null;else if(R()<.5)emit(PSA,p.pos.x+(R()-.5)*.6,.1,p.pos.z+(R()-.5)*.6,{c:p.skin.aura,vy:2.5,l:.5,s:.25});}
 if(live)p.meter=Math.min(100,p.meter+dt*2.6);
 const a=p.act;
 if(a){a.t+=dt;if(a.fire&&!a.fired&&a.t>=a.fireAt){a.fired=true;a.fire();}
  if(a.type==='slide'&&!a.done){const o=ball.owner;if(o&&o.team!==p.team&&hd(o.pos,p.pos)<1.25){a.done=true;resolveTackle(p,o,.22);}
   else if(!o&&hd(ball.pos,p.pos)<1&&ball.pos.y<.8){a.done=true;const f=fwd(p);ball.vel.set(f.x*9,1.5,f.z*9);ball.last=p;ball.kickT=0;ball.shot=null;}
   if(R()<.6)emit(PSN,p.pos.x,.05,p.pos.z,{c:0x2f7a3a,vx:(R()-.5)*2,vy:1.5+R()*2,vz:(R()-.5)*2,g:9,l:.6,s:.15,fl:1});}
  if(a.type==='danza'){p.gT-=dt;if(p.gT<=0){p.gT=.1;ghost(p,p.skin.aura,.5);}emit(PSA,p.pos.x+(R()-.5),.3+R(),p.pos.z+(R()-.5),{c:p.skin.aura,vy:2,l:.5,s:.35});
   for(const q of players)if(q.team!==p.team&&!q.gk&&!p.hit.has(q)&&hd(q.pos,p.pos)<3.2){p.hit.add(q);q.stun=1.6;burst(q.pos,0xffe14d,8,3,{y:2});}}
  if(a.t>=a.dur&&!a.hold){if(a.type==='slide')p.stun=Math.max(p.stun,.2);p.act=null;}}
 const act=p.act;let mul=1,forced=false;
 if(act)switch(act.type){case'kick':case'pass':case'throw':mul=.35;break;case'volley':case'stomp':case'fall':case'header':mul=0;break;case'tackle':case'stumble':mul=.4;break;case'trick':mul=.9;break;case'danza':mul=.85;break;case'ref':mul=.25;break;
  case'celebrate':mul=act.run?.9:0;break;case'sad':mul=0;break;case'slide':case'dive':forced=true;break;}
 if(p.stun>0&&!(act&&act.type==='fall'))mul=Math.min(mul,act&&act.type==='stumble'?.4:0);
 if(forced){if(act.type==='slide'){const f=fwd(p),k=act.t/act.dur,s=13*(1-k)+1;p.vel.set(f.x*s,0,f.z*s);}
  else{const k=Math.min(1,act.t/act.reach),e=1-Math.pow(1-k,2);p.vel.set(0,0,0);p.pos.z=lerp(act.z0,act.tz,e);p.pos.x=lerp(act.x0,act.tx,e);}}
 else{let spd=p.speed*(p.sprint&&p.stamina>0?1.45:1)*(p.boost>0?1.75:1)*(ball.owner===p?.93:1)*mul;if(p.gk)spd*=.9;
  const k=1-Math.exp(-(act&&act.type==='fall'?3:9)*dt);if(act&&act.type==='fall'){p.vel.x=lerp(p.vel.x,0,k);p.vel.z=lerp(p.vel.z,0,k);}else{p.vel.x=lerp(p.vel.x,p.want.x*spd,k);p.vel.z=lerp(p.vel.z,p.want.z*spd,k);}}
 const moving=p.sprint&&Math.hypot(p.want.x,p.want.z)>.3&&mul>0;p.stamina=clamp(p.stamina+(moving?-26:13)*dt,0,100);if(p.stamina<=0)p.sprint=false;
 p.pos.x+=p.vel.x*dt;p.pos.z+=p.vel.z*dt;clampPlayer(p);
 const sp=Math.hypot(p.vel.x,p.vel.z);let tf=p.face;
 if(!(act&&(act.type==='slide'||act.type==='fall'||act.type==='dive'||act.type==='celebrate'&&!act.run||act.type==='ref'))){
  const strafe=p.gk&&ball.owner!==p;
  if(sp>.6&&mul>0&&!strafe)tf=Math.atan2(p.vel.x,p.vel.z);else if(ball.owner!==p)tf=Math.atan2(ball.pos.x-p.pos.x,ball.pos.z-p.pos.z);else if(p.gk)tf=p.team?-Math.PI/2:Math.PI/2;}
 p.face+=angDiff(p.face,tf)*Math.min(1,dt*(ball.owner===p?10:12));p.root.rotation.y=p.face;
 pose(p,dt,sp);
 p.stars.visible=p.stun>.15&&!(act&&(act.type==='fall'||act.type==='stumble'));if(p.stars.visible)p.stars.rotation.y+=dt*8;
 p.mark.visible=p===human&&camMode!=='primera';if(p.mark.visible){p.mark.position.y=2.4+Math.sin(T*6)*.08;p.mark.rotation.y+=dt*3;}
 p.ringM.material.color.setHex(p.meter>=100&&Math.sin(T*10)>0?p.skin.aura:TEAMC[p.team]);p.ringM.scale.setScalar(ball.owner===p?1.25:1);}
const P0=new Float32Array(M.N);
function pose(p,dt,sp){const P=p.P;P.fill(0);
 const f=fwd(p),fw=p.vel.x*f.x+p.vel.z*f.z,sd=p.vel.x*f.z-p.vel.z*f.x;
 const turn=angDiff(p.prevFace,p.face)/Math.max(dt,1e-4);p.prevFace=p.face;p.turnS=lerp(p.turnS,clamp(turn,-8,8),1-Math.exp(-8*dt));
 const freq=lerp(1.5,2.75,clamp((sp-2)/7,0,1));p.ph+=dt*TAU*freq*Math.min(1,sp/2.2);
 M.loco(P,{sp,fw,sd,turn:p.turnS,ph:p.ph,t:T+p.seed,own:ball.owner===p&&!p.gk,hold:ball.owner===p&&p.gk,boost:p.boost>0,ready:p.gk&&ball.owner!==p});
 if(p===human&&charging&&!p.act){const c=Math.min(1,chargeT/.85)*.8,k=M.CLIPS.kick.keys[0][1];for(const n in k)P[M.IX[n]]=lerp(P[M.IX[n]],k[n],c);}
 if(p.stun>0&&!p.act){P[2]+=Math.sin(T*8)*.12;P[11]+=.3;P[23]=P[27]=.2;}
 const a=p.act;
 if(a){if(a.type==='dive'){P0.set(P);M.dive(P,{k:a.t/a.reach,after:Math.max(0,a.t-a.reach),side:a.side,ty:a.ty});const left=a.dur-a.t;if(left<.45){const w=left/.45;for(let i=0;i<M.N;i++)P[i]=lerp(P0[i],P[i],w);}}
  else if(a.clip){const c=M.CLIPS[a.clip];const u=c.loop?(a.t%c.dur)/c.dur:clamp(a.t/a.dur,0,1);if(a.mirror)M.mirror(P);M.blendClip(c,u,P);if(a.mirror)M.mirror(P);}}
 if(!(a&&(a.type==='dive'||a.type==='fall'||a.type==='celebrate'||a.type==='slide'))){const dx=ball.pos.x-p.pos.x,dz=ball.pos.z-p.pos.z,dist=Math.hypot(dx,dz)+.01,c=Math.cos(p.face),s=Math.sin(p.face);
  const yaw=clamp(Math.atan2(dx*c-dz*s,dx*s+dz*c),-1.2,1.2),pitch=clamp(-Math.atan2(ball.pos.y-1.7,dist)*.7,-.5,.6),k=1-Math.exp(-6*dt);
  p.look.y=lerp(p.look.y,yaw,k);p.look.x=lerp(p.look.x,pitch,k);P[12]+=p.look.y*.75;P[10]+=p.look.y*.22;P[11]+=p.look.x;}
 M.apply(p.r,P);}
function bump(a,b,imp){const sa=a.mass*(1+a.ch.def/150)*(a.boost>0?9:1)*(1+Math.hypot(a.vel.x,a.vel.z)/12),sb=b.mass*(1+b.ch.def/150)*(b.boost>0?9:1)*(1+Math.hypot(b.vel.x,b.vel.z)/12);
 const l=sa<sb?a:b;if(l.isRef&&state!=='play')return;if(l.untack>0||l.gk||l.bumpT>0||(l.act&&LOCK.has(l.act.type)))return;l.bumpT=1;
 setAct(l,'stumble');l.stun=.4;SFX.thud(.6);burst({x:(a.pos.x+b.pos.x)/2,z:(a.pos.z+b.pos.z)/2},0xffffff,6,3,{y:1.1});
 if(ball.owner===l&&R()<.45){const f=fwd(l);ball.owner=null;ball.vel.set(f.x*4+(R()-.5)*3,1.5,f.z*4+(R()-.5)*3);ball.last=l;ball.kickT=0;}
 if(l.isRef){toast('¡Arrollan al árbitro!');SFX.roar(.15,1);}else if(a===human||b===human){toast('¡Choque!');shake=Math.max(shake,.15);}}
function separate(){const L=actors();for(let i=0;i<L.length;i++)for(let j=i+1;j<L.length;j++){const a=L[i],b=L[j],dx=b.pos.x-a.pos.x,dz=b.pos.z-a.pos.z,d=Math.hypot(dx,dz),min=.7;
 if(d<min&&d>1e-4){const nx=dx/d,nz=dz/d,ma=a.mass,mb=b.mass,tot=ma+mb,ov=min-d;a.pos.x-=nx*ov*mb/tot;a.pos.z-=nz*ov*mb/tot;b.pos.x+=nx*ov*ma/tot;b.pos.z+=nz*ov*ma/tot;
  const rv=(b.vel.x-a.vel.x)*nx+(b.vel.z-a.vel.z)*nz;
  if(rv<0){const j2=-1.25*rv/(1/ma+1/mb);a.vel.x-=j2/ma*nx;a.vel.z-=j2/ma*nz;b.vel.x+=j2/mb*nx;b.vel.z+=j2/mb*nz;if(-rv>6.2&&a.team!==b.team&&state==='play')bump(a,b,-rv);}
  clampPlayer(a);clampPlayer(b);}}}

/* ---------- balón: física y colisiones ---------- */
function updateBall(dt){const b=ball;b.kickT+=dt;b.reserveT=Math.max(0,b.reserveT-dt);b.hitT=Math.max(0,b.hitT-dt);
 if(b.owner){const o=b.owner,f=fwd(o);
  if(o.gk){b.pos.set(o.pos.x+f.x*.38,1.12+o.P[0],o.pos.z+f.z*.38);}
  else{const touch=.6+Math.abs(Math.sin(o.ph))*.14*Math.min(1,Math.hypot(o.vel.x,o.vel.z)/6);let tx=o.pos.x+f.x*touch,tz=o.pos.z+f.z*touch,ty=BR;
   const a=o.act;
   if(a&&a.type==='trick'&&a.kind==='spin'){const an=o.face+a.t/a.dur*TAU;tx=o.pos.x+Math.sin(an)*.6;tz=o.pos.z+Math.cos(an)*.6;}
   if(a&&a.type==='danza'){const an=o.face+a.t*16;tx=o.pos.x+Math.sin(an)*.55;tz=o.pos.z+Math.cos(an)*.55;}
   if(a&&a.type==='volley'){ty=BR+Math.max(0,M.HIP*.9+o.P[0]*1.1)*Math.min(1,a.t/(a.fireAt||.4));tx=o.pos.x+f.x*.45;tz=o.pos.z+f.z*.45;}
   const k=1-Math.exp(-22*dt);b.pos.x=lerp(b.pos.x,tx,k);b.pos.z=lerp(b.pos.z,tz,k);b.pos.y=lerp(b.pos.y,ty,k);}
  b.vel.set(o.vel.x,0,o.vel.z);}
 else{const h=dt/2;ballStep(h);ballStep(h);}
 if(!b.owner&&state==='play'){let best=null,bd=1e9;
  for(const p of players){if(p.stun>0||(p.act&&(p.act.type==='fall'||p.act.type==='slide'||p.act.type==='stumble')))continue;if(p.gk&&p.act&&p.act.type==='dive'&&!p.act.save)continue;
   if(b.reserveT>0&&p!==b.reserve)continue;if(b.last===p&&b.kickT<.3)continue;
   const rad=p.gk?1.25:.85,hmax=p.gk?2.3:1.05,d=Math.hypot(b.pos.x-p.pos.x,b.pos.z-p.pos.z);if(d>=rad||b.pos.y>=hmax||d>=bd)continue;
   const v=Math.hypot(b.vel.x,b.vel.z),lim=p.gk?(Math.abs(p.pos.x)>FX-10?30:16):(b.target===p?26:15);if(v<lim){best=p;bd=d;}}
  if(best)gain(best);}
 ballM.position.copy(b.pos);const v=Math.hypot(b.vel.x,b.vel.z);if(v>.05){tmpV.set(b.vel.z,0,-b.vel.x).normalize();ballM.rotateOnWorldAxis(tmpV,v*dt/BR);}
 ballFx(b,v);}
function ballFx(b,v){const e=b.eff;ballMat.opacity=e==='sombra'?.18+Math.abs(Math.sin(T*25))*.15:1;ballGlow.visible=!!e;
 if(e){const c=e==='tifon'?0x5eead4:e==='fenix'?0xff7a00:0xb36bff;ballGlow.material.color.setHex(c);
  if(e==='tifon')for(let i=0;i<3;i++){const a=T*30+i*2.1;emit(PSA,b.pos.x,b.pos.y+Math.sin(a)*.55,b.pos.z+Math.cos(a)*.55,{c:i?0xffffff:c,l:.45,s:.32,vx:-b.vel.x*.05,vz:-b.vel.z*.05});}
  else if(e==='fenix')for(let i=0;i<4;i++)emit(PSA,b.pos.x+(R()-.5)*.3,b.pos.y+(R()-.5)*.3,b.pos.z+(R()-.5)*.3,{c:[0xff3d00,0xffb300,0xffe08a][i%3],vy:1.5,vx:R()-.5,vz:R()-.5,l:.6,s:.5,grow:-.6});
  else for(let i=0;i<2;i++)emit(PSA,b.pos.x,b.pos.y,b.pos.z,{c,vx:R()-.5,vy:R()-.5,vz:R()-.5,l:.7,s:.55,grow:1});}
 else if(!b.owner&&v>17)emit(PSA,b.pos.x,b.pos.y,b.pos.z,{c:0xffffff,l:.25,s:.22});}
let postT=0,boardT=0;
function postHit(){if(T-postT<.3)return;postT=T;SFX.post();shake=Math.max(shake,.3);if(state==='play'&&ball.shot){toast('¡Al palo!');SFX.roar(.2,1.2);}}
function bodyHit(){const b=ball;if(b.hitT>0)return;
 for(const p of actors()){if(b.last===p&&b.kickT<.22)continue;if(p.act&&(p.act.type==='fall'||p.act.type==='slide'))continue;
  const top=p.gk&&p.act&&p.act.type==='dive'?1.2:1.52,cy=clamp(b.pos.y,.2,top),dx=b.pos.x-p.pos.x,dy=b.pos.y-cy,dz=b.pos.z-p.pos.z,d=Math.hypot(dx,dy,dz);
  const head=b.pos.y>1.55&&b.pos.y<2.15,hy=b.pos.y-1.78,hdd=Math.hypot(dx,hy,dz),rad=.24+BR;
  if(head&&hdd<.2+BR){const n=[dx/hdd,hy/hdd,dz/hdd];const rel=(b.vel.x-p.vel.x)*n[0]+b.vel.y*n[1]+(b.vel.z-p.vel.z)*n[2];if(rel>=0)continue;
   if(state==='play'&&!p.gk&&!p.isRef&&p.stun<=0&&!busy(p)&&Math.hypot(b.vel.x,b.vel.z)<24){doHeader(p);b.hitT=.15;return;}
   b.vel.x-=1.5*rel*n[0];b.vel.y-=1.5*rel*n[1];b.vel.z-=1.5*rel*n[2];b.last=p;b.kickT=0;b.hitT=.1;SFX.thud(.4);return;}
  if(d<rad&&b.pos.y<=top+.05){const n=[dx/d,dy/d,dz/d];const rel=(b.vel.x-p.vel.x)*n[0]+b.vel.y*n[1]+(b.vel.z-p.vel.z)*n[2];if(rel>=0)continue;
   const sp=Math.hypot(b.vel.x,b.vel.y,b.vel.z);b.vel.x-=1.42*rel*n[0];b.vel.y-=1.42*rel*n[1];b.vel.z-=1.42*rel*n[2];b.vel.x+=p.vel.x*.4;b.vel.z+=p.vel.z*.4;
   b.pos.set(p.pos.x+n[0]*(rad+.01),cy+n[1]*(rad+.01),p.pos.z+n[2]*(rad+.01));b.last=p;b.kickT=0;b.hitT=.1;b.curveT=0;
   if(b.shot&&state==='play'&&!p.gk){b.shot=null;b.eff=null;toast(p.isRef?'¡Le da al árbitro!':p.team===0?'¡Bloqueo!':'¡Rebota en '+p.ch.alias+'!');}
   SFX.thud(Math.min(1,sp/25));if(sp>12){burst(b.pos,0xffffff,8,3);if(!p.gk&&p.act==null&&R()<.5)setAct(p,'stumble');}return;}}}
function ballStep(dt){const b=ball,p=b.pos;
 b.vel.y-=G*b.gmul*dt;if(b.curveT>0){b.vel.z+=b.curve*dt;b.curveT-=dt;}
 const air=Math.exp(-.08*dt);b.vel.x*=air;b.vel.z*=air;p.addScaledVector(b.vel,dt);
 if(p.y<BR){p.y=BR;if(b.vel.y<-1.6){b.vel.y*=-.52;b.vel.x*=.88;b.vel.z*=.88;}else b.vel.y=0;b.curveT=0;b.gmul=1;if(b.eff&&b.eff!=='sombra')b.eff=null;}
 if(p.y<=BR+.01){const f=Math.exp(-1.1*dt);b.vel.x*=f;b.vel.z*=f;}
 bodyHit();
 if(Math.abs(p.z)>FZ-BR&&!b.inNet){p.z=sgn(p.z)*(FZ-BR);if(Math.abs(b.vel.z)>6&&T-boardT>.2){boardT=T;SFX.board();}b.vel.z*=-.62;b.curveT=0;}
 for(const gx of [-FX,FX])for(const pz of [-GW,GW]){const dx=p.x-gx,dz=p.z-pz,d=Math.hypot(dx,dz);
  if(d<BR+.09&&p.y<GH){const nx=dx/d,nz=dz/d,dot=b.vel.x*nx+b.vel.z*nz;if(dot<0){b.vel.x-=1.6*dot*nx;b.vel.z-=1.6*dot*nz;p.x=gx+nx*(BR+.1);p.z=pz+nz*(BR+.1);postHit();}}}
 for(const gx of [-FX,FX]){const dx=p.x-gx,dy=p.y-GH,d=Math.hypot(dx,dy);if(d<BR+.09&&Math.abs(p.z)<GW){const nx=dx/d,ny=dy/d,dot=b.vel.x*nx+b.vel.y*ny;if(dot<0){b.vel.x-=1.6*dot*nx;b.vel.y-=1.6*dot*ny;p.x=gx+nx*(BR+.1);p.y=GH+ny*(BR+.1);postHit();}}}
 const ax=Math.abs(p.x),gi=p.x<0?0:1;
 if(b.inNet){const back=FX+GD-BR;if(Math.abs(p.x)>back){if(Math.abs(b.vel.x)>2){S.netHit(gi,p,clamp(Math.abs(b.vel.x)*.035,.08,.55));SFX.net();}p.x=sgn(p.x)*back;b.vel.x*=-.12;b.vel.z*=.6;b.vel.y*=.6;}
  if(Math.abs(p.z)>GW-BR){if(Math.abs(b.vel.z)>3)S.netHit(gi,p,.15);p.z=sgn(p.z)*(GW-BR);b.vel.z*=-.15;}if(p.y>GH-BR){S.netHit(gi,p,.12);p.y=GH-BR;b.vel.y*=-.15;}
  if(Math.abs(p.x)<FX+BR){p.x=sgn(p.x)*(FX+BR);b.vel.x*=-.2;}}
 else if(ax>FX-BR){const inMouth=Math.abs(p.z)<GW-BR*.5&&p.y<GH-BR*.3;
  if(inMouth){if(ax>FX+BR&&state==='play'){b.inNet=true;goalScored(p.x>0?0:1);}}
  else{p.x=sgn(p.x)*(FX-BR);if(Math.abs(b.vel.x)>6&&T-boardT>.2){boardT=T;SFX.board();}b.vel.x*=-.6;b.curveT=0;if(b.shot){b.shot=null;if(Math.abs(p.z)<GW+3&&state==='play'){toast('¡Uyyy! Fuera');SFX.roar(.18,1.2);}}}}
 if(b.shot&&state==='play')for(const k of players){const a=k.act;if(!k.gk||!a||a.type!=='dive'||!a.save||a.shotId!==b.shot.id)continue;
  const gx=k.team?FX:-FX;if(Math.abs(p.x-gx)<1.5&&sgn(b.vel.x)===sgn(gx)){a.save=false;keeperSave(k,gx);break;}}}
function keeperSave(k,gx){const b=ball,parry=b.shot.power>.72||!!b.eff;b.pos.x=gx-sgn(gx)*.7;b.pos.z=clamp(b.pos.z,k.pos.z-1.6,k.pos.z+1.6);k.stats.d++;
 burst(b.pos,0xffffff,22,6);shake=Math.max(shake,.35);SFX.tackle();SFX.roar(.22,1.4);
 if(parry){b.vel.set(-sgn(gx)*(4+R()*5),3+R()*3,(R()<.5?-1:1)*(5+R()*6));b.last=k;b.kickT=0;b.shot=null;b.eff=null;b.curveT=0;b.gmul=1;toast('¡PARADÓN!');}
 else{gain(k);toast('¡Atajada!');}}

/* ---------- repeticiones ---------- */
const REC=[];let recN=0,recAcc=0,goalAbs=0,RP=null;const qa=new THREE.Quaternion(),qb=new THREE.Quaternion();
function record(dt){recAcc+=dt;if(recAcc<1/30)return;recAcc=0;recN++;
 REC.push({b:[ball.pos.x,ball.pos.y,ball.pos.z],q:ballM.quaternion.toArray(),e:ball.eff,p:actors().map(p=>[p.pos.x,p.pos.z,p.face,p.P.slice()])});if(REC.length>270)REC.shift();}
function startReplay(){const base=recN-REC.length,i0=Math.max(base,goalAbs-100),i1=Math.min(recN-2,goalAbs+24);if(i1-i0<30)return false;
 RP={i0,i1,f:i0,gx:ball.pos.x>0?FX:-FX};state='replay';$('#rep').classList.remove('hidden');$('#cine').classList.remove('hidden');$('#touch').classList.add('hidden');banner('Repetición');return true;}
function endReplay(){RP=null;$('#rep').classList.add('hidden');$('#cine').classList.add('hidden');$('#touch').classList.toggle('hidden',!isTouch);for(const p of players)p.r.headMesh.visible=true;kickoff(goalConcede);}
function replayUpdate(rdt){RP.f+=rdt*30*.55;if(RP.f>=RP.i1){endReplay();return;}
 const base=recN-REC.length,fi=Math.floor(RP.f),i=clamp(fi-base,0,REC.length-2),t=RP.f-fi,A=REC[i],B=REC[i+1];
 ball.pos.set(lerp(A.b[0],B.b[0],t),lerp(A.b[1],B.b[1],t),lerp(A.b[2],B.b[2],t));ballM.position.copy(ball.pos);qa.fromArray(A.q);qb.fromArray(B.q);ballM.quaternion.slerpQuaternions(qa,qb,t);
 ball.eff=A.e;ballFx(ball,0);
 actors().forEach((p,k)=>{const a=A.p[k],b=B.p[k];if(!a||!b)return;p.pos.set(lerp(a[0],b[0],t),0,lerp(a[1],b[1],t));p.face=a[2]+angDiff(a[2],b[2])*t;p.root.rotation.y=p.face;
  for(let j=0;j<M.N;j++){const d=b[3][j]-a[3][j];p.P[j]=Math.abs(d)>3?b[3][j]:a[3][j]+d*t;}M.apply(p.r,p.P);p.stars.visible=false;p.mark.visible=false;});}
function replayCam(dt){const u=(RP.f-RP.i0)/(RP.i1-RP.i0),b=ball.pos,gd=sgn(RP.gx);let tp,tl;
 if(u<.55){tp=new V3(b.x-gd*6,1.6,b.z+(b.z>10?-7.5:7.5));tl=b.clone();}else{const sz=b.z>0?-1:1;tp=new V3(RP.gx-gd*7.5,1.5,clamp(b.z+sz*5.5,-18,18));tl=new V3(RP.gx,1.2,b.z*.7);}
 const k=1-Math.exp(-5*dt);camPos.lerp(tp,u<.02||Math.abs(u-.55)<.02?1:k);clampCam(camPos);camLook.lerp(tl,k);setFov(W/H<1?62:46);}

/* ---------- flujo del partido ---------- */
function kickoff(team){state='kickoff';koT=1.5;ball.inNet=false;ball.eff=null;ball.shot=null;ball.vel.set(0,0,0);ball.reserveT=0;ball.target=null;focus=null;
 for(const p of players){const side=p.team?1:-1;p.act=null;p.stun=0;p.boost=0;p.vel.set(0,0,0);p.want.set(0,0,0);p.untack=0;
  if(p.gk)p.pos.set(side*30.8,0,0);else p.pos.set(side*(p.lane===1?3.5:10),0,LANEZ[p.lane]*.9);p.face=p.prevFace=p.team?-Math.PI/2:Math.PI/2;}
 const k=players.find(p=>p.team===team&&p.lane===1&&!p.gk);k.pos.set((team?1:-1)*.7,0,0);ball.pos.set(0,BR,0);ball.owner=k;if(team===0)human=k;
 if(ref){ref.act=null;ref.vel.set(0,0,0);ref.pos.set(-1.5,0,7.5);ref.face=Math.PI;refSignal('whistle');}
 camYaw=Math.PI/2;orbit.yaw=0;banner('¡Saque!');charging=false;queue.length=0;}
function goalScored(team){const b=ball,s=b.last;score[team]++;state='goal';goalT=3.4;goalConcede=1-team;goalAbs=recN;slow(1);shake=1;crowdEx=1;
 scorer=s&&s.team===team&&!s.gk?s:players.find(p=>p.team===team&&p.lane===1);if(s&&s.team===team){s.stats.g++;s.meter=Math.min(100,s.meter+20);}
 const own=s&&s.team!==team;banner(own?'¡Autogol!':'¡GOOOL!');toast(scorer.ch.alias+(team===0?' marca para Cometas':' marca para Titanes'));
 S.screenMsg(own?'AUTOGOL':'¡GOOOL!',scorer.ch.alias+' · '+TEAMN[team],team?'#f43f5e':'#22d3ee',5);S.boardsGoal(team);
 if(team===0){matchCoins+=2;SFX.coin();}
 const gx=team===0?FX:-FX;S.netHit(team===0?1:0,b.pos,.5);
 for(let i=0;i<300;i++)emit(PSN,gx,1+R()*2,(R()-.5)*7,{c:[0x22d3ee,0xf43f5e,0xffffff,0xfacc15,0x67e8f9][(R()*5)|0],vx:-sgn(gx)*R()*6,vy:4+R()*9,vz:(R()-.5)*8,g:6,d:1.2,l:2.8,s:.32});
 burst({x:gx,y:1.2,z:b.pos.z},TEAMC[team],60,10);SFX.roar(.6,3.5);
 for(const p of players){if(p.gk&&p.team===team){setAct(p,'celebrate',{clip:'cel_arms',dur:9});continue;}
  if(p.team===team){if(p===scorer){const cl=M.CEL[p.ch.id]||'cel_jump';setAct(p,'celebrate',{clip:cl,dur:9,run:cl==='cel_knee'});}else setAct(p,'celebrate',{clip:'cel_jump',dur:9,t:R()*.5});}
  else setAct(p,'sad',{clip:R()<.5?'sad1':'sad2',dur:9});}
 if(ref){ref.vel.set(0,0,0);setAct(ref,'ref',{clip:'point'});ref.face=Math.atan2(-ref.pos.x,-ref.pos.z);}
 doFocus(scorer,3.2);}
function startMatch(){A.init();players.forEach(disposePlayer);players=[];if(ref)disposePlayer(ref);REC.length=0;recN=0;
 save.diff=$('#diff').value;save.dur=+$('#dur').value||3;camMode=$('#camSel').value;save.cam=camMode;persist();$('#camB').textContent=CAMN[camMode];
 diff=DIFFS[save.diff]||DIFFS.normal;const mine=CHARS[sel],rest=CHARS.filter(c=>c!==mine).sort(()=>R()-.5);
 const home=[mine,rest[0],rest[1]],away=[rest[2],rest[3],rest[4]];
 home.forEach((c,i)=>players.push(makePlayer(c,c.skins[skinIdx(c)],0,false,[1,0,2][i])));players.push(makePlayer(GKS[0],GKS[0].skins[0],0,true,1));
 away.forEach((c,i)=>players.push(makePlayer(c,c.skins[(R()*3)|0],1,false,[1,0,2][i])));players.push(makePlayer(GKS[1],GKS[1].skins[0],1,true,1));
 ref=makePlayer(REFCH,REFCH.skins[0],0,false,1);ref.isRef=true;ref.team=2;ref.ringM.visible=false;ref.mass=80;ref.speed=8.2;
 human=players[0];score=[0,0];clock=save.dur*60;matchCoins=0;paused=false;
 if(showP){disposePlayer(showP);showP=null;}
 $('#menu').classList.add('hidden');$('#over').classList.add('hidden');$('#pause').classList.add('hidden');$('#hud').classList.remove('hidden');
 $('#touch').classList.toggle('hidden',!isTouch);$('#help').style.opacity=1;setTimeout(()=>$('#help').style.opacity=0,10000);
 kickoff(0);applyView();resize();SFX.whistle();}
function endMatch(){state='end';SFX.whistle(3);charging=false;const[a,b]=score;let won=0;
 if(a>b){matchCoins+=5;won=1;}else if(a===b)matchCoins+=2;save.coins+=matchCoins;persist();
 for(const p of players){const w=(p.team===0&&a>b)||(p.team===1&&b>a);setAct(p,w?'celebrate':(a===b?'idle':'sad'),{clip:w?'cel_jump':(a===b?'wave':'sad2'),dur:30});}
 banner('¡Final!');if(ref)refSignal('whistle');S.screenMsg('FINAL',a+' – '+b,'#ffe14d',30);
 setTimeout(()=>{if(state!=='end')return;$('#rT').textContent=won?'¡Victoria!':a===b?'Empate':'Derrota';$('#rS').textContent=a+' – '+b;
  const mvp=players.filter(p=>!p.gk).sort((x,y)=>(y.stats.g*3+y.stats.t+y.stats.r)-(x.stats.g*3+x.stats.t+x.stats.r))[0];
  const st=players.filter(p=>p.team===0).reduce((o,p)=>{o.s+=p.stats.s;o.t+=p.stats.t;o.r+=p.stats.r;return o;},{s:0,t:0,r:0});
  const gk=players.find(p=>p.gk&&p.team===0),rows=[['Tiros de tu equipo',st.s],['Regates',st.r],['Robos',st.t],['Paradas de tu portero',gk?gk.stats.d:0],['Mejor jugador',mvp?mvp.ch.alias+' ('+TEAMN[mvp.team]+')':'—'],['Monedas ganadas','+'+matchCoins+' ●']];
  $('#rR').innerHTML=rows.map(r=>`<div><span>${r[0]}</span><b>${r[1]}</b></div>`).join('');$('#over').classList.remove('hidden');$('#oAgain').focus();},2200);}
function toMenu(){players.forEach(disposePlayer);players=[];if(ref){disposePlayer(ref);ref=null;}human=null;state='menu';paused=false;RP=null;
 ['#hud','#touch','#over','#pause','#rep','#cine'].forEach(s=>$(s).classList.add('hidden'));$('#menu').classList.remove('hidden');buildShow();renderMenu();applyView();}
function togglePause(){if(state==='menu'||state==='end')return;paused=!paused;$('#pause').classList.toggle('hidden',!paused);if(paused)$('#pGo').focus();}

/* ---------- menú y vitrina ---------- */
let sel=clamp(save.ch|0,0,CHARS.length-1),showP=null,showT=0,showStep=0;
function buildShow(){if(showP)disposePlayer(showP);const c=CHARS[sel],s=c.skins[skinIdx(c)];showP=makePlayer(c,s,0,false,1);showP.ringM.material.color.setHex(s.aura);showP.pos.set(0,0,0);showP.face=0;showT=0;
 burst({x:0,y:0,z:0},s.aura,70,7,{y:1});}
function menuUpdate(dt){if(!showP)return;const p=showP,c=p.ch,s=p.skin;showT+=dt;p.face+=dt*.4;p.root.rotation.y=p.face;
 if(!p.act&&showT>3){showT=0;showStep++;const seq=[...c.tricks,SHOWCLIP[c.id],M.CEL[c.id]],cl=seq[showStep%seq.length],C=M.CLIPS[cl];
  p.act={clip:cl,t:0,dur:C.loop?2.4:C.dur+(cl.startsWith('cel')?1.2:0)};burst(p.pos,s.aura,40,6,{y:1});ring(p.pos,s.aura,5);}
 const P=p.P;P.fill(0);M.loco(P,{sp:0,fw:0,sd:0,turn:0,ph:0,t:T});
 const f={x:Math.sin(p.face),z:Math.cos(p.face)},jt=T*3.4;
 if(p.act){p.act.t+=dt;const C=M.CLIPS[p.act.clip];M.blendClip(C,C.loop?(p.act.t%C.dur)/C.dur:clamp(p.act.t/C.dur,0,1),P);if(p.act.t>=p.act.dur)p.act=null;
  ball.pos.set(f.x*.7,BR,f.z*.7);}
 else{const e=Math.exp(-Math.pow(Math.sin(jt),2)*18);P[18]=-.85*e;P[21]=.25+.4*e;P[22]=.35*e;P[24]=-.35;P[28]=.35;P[11]+=.25;ball.pos.set(f.x*.55,BR+.25+Math.abs(Math.sin(jt))*1.25,f.z*.55);}
 M.apply(p.r,P);ballM.position.copy(ball.pos);ballM.rotation.x+=dt*4;ballMat.opacity=1;ballGlow.visible=false;
 if(R()<.5)emit(PSA,(R()-.5)*1.6,.1,(R()-.5)*1.6,{c:s.aura,vy:1.5+R()*2,l:1,s:.25});p.ringM.material.color.setHex(s.aura);}
function renderMenu(){const c=CHARS[sel],si=skinIdx(c),sk0=c.skins[si];
 $('#chars').innerHTML=CHARS.map((x,i)=>`<button class="ch${i===sel?' on':''}" data-i="${i}" style="--c:${hex(x.skins[skinIdx(x)].aura)}"><i>${x.alias[0]}</i><span><b>${x.alias}</b><small>${x.name}</small></span></button>`).join('');
 const stats=[['Velocidad',c.vel],['Tiro',c.tir],['Regate',c.reg],['Defensa',c.def]];
 $('#detail').style.setProperty('--c',hex(sk0.aura));
 $('#detail').innerHTML=stats.map(s=>`<div class="st"><span>${s[0]}</span><div class="bar"><u style="width:${s[1]}%"></u></div><span>${s[1]}</span></div>`).join('')+
  `<p class="sp"><b>${c.sp}.</b> ${c.spd}</p><p class="sp" style="color:#a9cdb6;font-size:13px">Dorsal ${c.num} · Regates: ${c.tricks.map(t=>TRICKN[t].replace(/[¡!]/g,'')).join(', ')}</p>`;
 $('#coins').textContent=save.coins+' ●';
 $('#skins').innerHTML=c.skins.map((s,i)=>{const own=owned(c,i);return`<button class="sk${i===si?' on':''}${own?'':' lock'}" data-i="${i}"><div class="sw"><i style="background:${hex(s.kit)}"></i><i style="background:${hex(s.kit2)}"></i><i style="background:${hex(s.aura)}"></i></div>${s.n}${own?'':`<em>${save.coins>=s.cost?'Comprar':'Bloqueada'} · ${s.cost} ●</em>`}</button>`;}).join('');
 $('#play').style.setProperty('--c',hex(sk0.aura));}
$('#chars').addEventListener('click',e=>{const b=e.target.closest('.ch');if(!b)return;sel=+b.dataset.i;save.ch=sel;persist();renderMenu();buildShow();});
$('#skins').addEventListener('click',e=>{const b=e.target.closest('.sk');if(!b)return;const c=CHARS[sel],i=+b.dataset.i,s=c.skins[i];
 if(!owned(c,i)){if(save.coins<s.cost){b.animate([{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:220});return;}save.coins-=s.cost;save.owned[c.id+':'+i]=true;A.init();SFX.coin();}
 save.sel[c.id]=i;persist();renderMenu();buildShow();});
$('#diff').value=DIFFS[save.diff]?save.diff:'normal';$('#dur').value=String(save.dur||3);$('#camSel').value=camMode;
$('#play').addEventListener('click',startMatch);$('#oAgain').addEventListener('click',startMatch);$('#oMenu').addEventListener('click',toMenu);
$('#pGo').addEventListener('click',togglePause);$('#pMenu').addEventListener('click',toMenu);$('#pauseB').addEventListener('click',togglePause);
$('#camB').addEventListener('click',cycleCam);$('#camB').textContent=CAMN[camMode];
$('#mute').addEventListener('click',()=>{A.mute(!A.muted);$('#mute').textContent=A.muted?'×':'♪';});
$('#rep').addEventListener('click',()=>{if(state==='replay')endReplay();});

/* ---------- táctil ---------- */
const isTouch=matchMedia('(pointer:coarse)').matches||'ontouchstart' in window;if(isTouch)document.body.classList.add('touch');
{const z=$('#joyZ'),j=$('#joy'),kn=$('#knob');let cx=0,cy=0;
 const place=()=>{j.style.left='90px';j.style.top='calc(100% - 90px)';};place();addEventListener('resize',place);
 z.addEventListener('pointerdown',e=>{joy.id=e.pointerId;z.setPointerCapture(e.pointerId);const r=z.getBoundingClientRect();cx=e.clientX;cy=e.clientY;j.style.left=(cx-r.left)+'px';j.style.top=(cy-r.top)+'px';});
 z.addEventListener('pointermove',e=>{if(e.pointerId!==joy.id)return;let dx=e.clientX-cx,dy=e.clientY-cy;const l=Math.hypot(dx,dy);if(l>50){dx*=50/l;dy*=50/l;}joy.x=dx/50;joy.y=dy/50;kn.style.transform=`translate(${dx}px,${dy}px)`;});
 const up=e=>{if(e.pointerId!==joy.id)return;joy.id=null;joy.x=joy.y=0;kn.style.transform='';place();};z.addEventListener('pointerup',up);z.addEventListener('pointercancel',up);
 document.querySelectorAll('.tb').forEach(b=>{const k=b.dataset.k;
  b.addEventListener('pointerdown',e=>{e.preventDefault();b.setPointerCapture(e.pointerId);b.classList.add('dn');A.init();if(k==='sprint')tch.sprint=true;else queue.push([k,true]);});
  const rel=()=>{b.classList.remove('dn');if(k==='sprint')tch.sprint=false;else queue.push([k,false]);};b.addEventListener('pointerup',rel);b.addEventListener('pointercancel',rel);});}

/* ---------- cámara ---------- */
const orbit={yaw:0,pitch:0,dist:6.4,id:null,x:0,y:0,idle:9};
{const c=$('#c');
 c.addEventListener('pointerdown',e=>{if(state==='menu'||camMode==='tv'||orbit.id!==null)return;orbit.id=e.pointerId;orbit.x=e.clientX;orbit.y=e.clientY;c.setPointerCapture(e.pointerId);});
 c.addEventListener('pointermove',e=>{if(e.pointerId!==orbit.id)return;const dx=e.clientX-orbit.x,dy=e.clientY-orbit.y;orbit.x=e.clientX;orbit.y=e.clientY;
  orbit.yaw-=dx*.0065;orbit.pitch=clamp(orbit.pitch+dy*.004,-.45,.6);orbit.idle=0;});
 const up=e=>{if(e.pointerId===orbit.id)orbit.id=null;};c.addEventListener('pointerup',up);c.addEventListener('pointercancel',up);
 c.addEventListener('wheel',e=>{if(camMode!=='tercera'||state==='menu')return;e.preventDefault();orbit.dist=clamp(orbit.dist+e.deltaY*.006,3.4,12);},{passive:false});
 c.addEventListener('contextmenu',e=>e.preventDefault());}
function clampCam(v){v.x=clamp(v.x,-S.bounds.x,S.bounds.x);v.z=clamp(v.z,-S.bounds.z,S.bounds.z);v.y=Math.max(v.y,.7);
 if(Math.abs(v.x)>FX-.3&&Math.abs(v.z)<GW+.4&&v.y<GH+.3)v.y=GH+.3;}
function updCam(dt){let tp,tl,fov,rate=3.2,direct=false;const port=W/H<1;
 if(state==='menu'){const nar=W<=760;tp=new V3(0,nar?2.4:2.1,nar?13:6.4);tl=new V3(0,nar?1.3:1.05,0);rate=6;}
 else if(state==='replay'&&RP){replayCam(dt);finishCam();return;}
 else if(focus&&focus.t>0&&(camMode==='tv'||state==='goal')){focus.t-=dt;const f=focus.p.pos,side=f.z>8?-1:1;tp=new V3(f.x-sgn(f.x||1)*3,4,f.z+8.5*side);tl=new V3(f.x,1.1,f.z);fov=port?62:44;}
 else if(camMode==='tv'||!human){const bx=ball.pos.x,bz=ball.pos.z;tp=new V3(clamp(bx*.92,-26,26),port?21:22,clamp(bz*.3+(port?15:27),-30,30));tl=new V3(clamp(bx*.92,-27,27),0,bz*.55-(port?0:1));fov=port?66:(W/H<1.3?52:40);camYaw=Math.PI;}
 else{const p=human,own=ball.owner===p;let tx,tz;if(own||hd(ball.pos,p.pos)<3.5){tx=FX;tz=p.pos.z*.3;}else{tx=ball.pos.x;tz=ball.pos.z;}
  const yt=Math.atan2(tx-p.pos.x,tz-p.pos.z);camYaw+=angDiff(camYaw,yt)*(1-Math.exp(-(camMode==='primera'?3.2:2.2)*dt));
  orbit.idle+=dt;if(orbit.id===null&&orbit.idle>1.6){const k=1-Math.exp(-1.6*dt);orbit.yaw-=orbit.yaw*k;orbit.pitch-=orbit.pitch*k;}
  const vy=camYaw+orbit.yaw,fx=Math.sin(vy),fz=Math.cos(vy),od=orbit.dist;
  if(camMode==='tercera'){tp=new V3(p.pos.x-fx*od,Math.max(1,3.1*od/6.4+orbit.pitch*4),p.pos.z-fz*od);tl=new V3(p.pos.x+fx*5,1,p.pos.z+fz*5);fov=port?72:58;rate=orbit.id!==null?14:7;}
  else{p.r.head.getWorldPosition(tmpV);fpPitch=lerp(fpPitch,own?.5:.18,1-Math.exp(-4*dt));const pt=clamp(fpPitch+orbit.pitch,-.4,1.1);tp=tmpV.clone().add(new V3(fx*.22,.06,fz*.22));
   tl=tp.clone().add(new V3(fx*Math.cos(pt)*10,-Math.sin(pt)*10,fz*Math.cos(pt)*10));fov=port?90:76;direct=true;}}
 if(direct){camPos.copy(tp);camLook.copy(tl);}else{const k=1-Math.exp(-rate*dt);camPos.lerp(tp,k);camLook.lerp(tl,k);}
 if(state!=='menu'){clampCam(camPos);if(fov)setFov(lerp(cam.fov,fov,1-Math.exp(-4*dt)));}
 finishCam();}
function finishCam(){cam.position.copy(camPos);if(shake>0){shake=Math.max(0,shake-.016*1.8);const s=shake*shake*.6;cam.position.x+=(R()-.5)*s;cam.position.y+=(R()-.5)*s;}cam.lookAt(camLook);
 E.sun.target.position.copy(camLook);E.sun.position.copy(camLook).add(E.sunOff);}

/* ---------- HUD y radar ---------- */
const pv=new V3();let lastHud='';const rctx=$('#radar').getContext('2d');
function radar(){const c=$('#radar'),g=rctx,w=c.width,h=c.height;if(!w)return;const sx=w/72,sz=h/46,X=x=>(x+36)*sx,Z=z=>(z+23)*sz;
 g.clearRect(0,0,w,h);g.fillStyle='rgba(8,40,20,.78)';g.fillRect(0,0,w,h);g.strokeStyle='rgba(255,255,255,.45)';g.lineWidth=Math.max(1,w/200);
 g.strokeRect(X(-32),Z(-20),64*sx,40*sz);g.beginPath();g.moveTo(X(0),Z(-20));g.lineTo(X(0),Z(20));g.stroke();g.beginPath();g.arc(X(0),Z(0),6*sx,0,TAU);g.stroke();
 g.strokeRect(X(-32),Z(-11),10*sx,22*sz);g.strokeRect(X(22),Z(-11),10*sx,22*sz);
 if(camMode!=='tv'&&human){g.fillStyle='rgba(255,255,255,.12)';const a=camYaw+orbit.yaw,hx=X(human.pos.x),hz=Z(human.pos.z),L=18*sx;g.beginPath();g.moveTo(hx,hz);
  g.lineTo(hx+Math.sin(a-.55)*L,hz+Math.cos(a-.55)*L);g.lineTo(hx+Math.sin(a+.55)*L,hz+Math.cos(a+.55)*L);g.fill();}
 for(const p of players){g.fillStyle=p===human?'#ffe14d':p.team?'#f43f5e':'#22d3ee';const r=(p===human?3.4:2.6)*w/180;g.beginPath();g.arc(X(p.pos.x),Z(p.pos.z),r,0,TAU);g.fill();}
 if(ref){g.fillStyle='#111';g.strokeStyle='#facc15';g.beginPath();g.arc(X(ref.pos.x),Z(ref.pos.z),2.4*w/180,0,TAU);g.fill();g.stroke();}
 g.fillStyle='#fff';g.beginPath();g.arc(X(ball.pos.x),Z(ball.pos.z),2.2*w/180,0,TAU);g.fill();}
function hud(){if(state==='menu'||!human)return;const p=human,m=Math.max(0,clock),mm=Math.floor(m/60),ss=Math.floor(m%60),ck=mm+':'+String(ss).padStart(2,'0');
 const key=score+'|'+ck+'|'+p.ch.id+'|'+(ball.owner?ball.owner.ch.alias+ball.owner.team:'');
 if(key!==lastHud){lastHud=key;$('#sA').textContent=score[0];$('#sB').textContent=score[1];$('#clk').textContent=ck;
  $('#card').style.setProperty('--c',hex(p.skin.aura));$('#pt').textContent=p.ch.alias[0];$('#nm').textContent=p.ch.alias+' · '+p.ch.num+' · '+p.ch.name;
  const o=ball.owner;$('#own').textContent=o?'Balón: '+(o.gk?'Portero':o.ch.alias)+' ('+TEAMN[o.team]+')':'Balón suelto';}
 S.screen({a:score[0],b:score[1],clock:ck});
 $('#stB').style.width=p.stamina+'%';$('#spU').style.width=p.meter+'%';const full=p.meter>=100;$('#spB').classList.toggle('full',full);
 $('#spL').textContent=full?(isTouch?'¡ESP lista!':'¡Pulsa F!'):'Especial';
 $('#nxt').textContent=p.nextShot?'Siguiente tiro: '+p.ch.sp+' ('+Math.ceil(p.nextShotT)+' s)':'';
 const pw=$('#pow');if(charging){pv.copy(p.pos);pv.y=2.3;pv.project(cam);pw.classList.remove('hidden');pw.style.left=((pv.x+1)/2*W)+'px';pw.style.top=((1-pv.y)/2*H-14)+'px';$('#powU').style.width=Math.min(100,chargeT/.85*100)+'%';}else pw.classList.add('hidden');
 const sp=$('#speed'),bo=p.boost>0||(p.act&&p.act.type==='danza');sp.style.opacity=bo?.85:(p.sprint&&Math.hypot(p.vel.x,p.vel.z)>8?.25:0);if(bo||p.sprint)sp.style.transform=`rotate(${R()*4}deg)`;
 radar();}

/* ---------- bucle ---------- */
let last=performance.now();
function frame(now){requestAnimationFrame(frame);const rdt=Math.min(.05,(now-last)/1000);last=now;
 slowT=Math.max(0,slowT-rdt);const ts=slowT>0?.3:1,dt=paused?0:rdt*ts;T+=dt;
 if(state==='menu')menuUpdate(rdt);
 else if(!paused){
  if(state==='play'){clock-=dt;if(clock<=0){clock=0;endMatch();}
   nextWave-=dt;if(nextWave<=0&&waveT<=0){waveT=9;nextWave=40+R()*30;}}
  waveT=Math.max(0,waveT-dt);waveV=lerp(waveV,waveT>0?1:0,1-Math.exp(-2*dt));
  if(state==='kickoff'){koT-=rdt;if(koT<=0){state='play';SFX.whistle();}}
  if(state==='goal'){goalT-=rdt;if(goalT<=0&&!startReplay())kickoff(goalConcede);}
  if(state==='replay'){if(queue.some(q=>q[1]))endReplay();queue.length=0;if(RP)replayUpdate(rdt);}
  else{const live=state==='play';if(live){humanControl(dt);computeChasers();}else queue.length=0;
   for(const p of players){if(live&&p!==human){p.gk?aiGK(p,dt):aiOutfield(p,dt);}
    else if(!live){if(state==='goal'&&p.act&&p.act.run){const d=moveTo(p,p.pos.x-sgn(p.pos.x),-17,false);if(d<1)p.want.set(0,0,0);}else p.want.set(0,0,0);p.sprint=false;}
    updatePlayer(p,dt,live);}
   if(ref){refAI();updatePlayer(ref,dt,false);}
   separate();updateBall(dt);if(state==='play'||state==='goal')record(dt);}
  crowdEx=Math.max(0,crowdEx-dt*.22);}
 S.update(dt||rdt*0,T,crowdEx,waveV);
 if(!paused)E.updFx(dt);updCam(rdt);
 if(human){const fp=camMode==='primera'&&state!=='replay'&&!(focus&&focus.t>0&&state==='goal');
  for(const p of actors()){p.r.headMesh.visible=!(fp&&p===human);p.root.visible=!(fp&&p!==human&&hd(cam.position,p.pos)<1.05);}}
 hud();renderer.render(scene,cam);}
renderMenu();buildShow();resize();$('#load').remove();requestAnimationFrame(frame);
window.__edb={get state(){return state},get score(){return score},get players(){return players},get ball(){return ball},startMatch,setMeter:v=>{if(human)human.meter=v;},doSpecial:()=>human&&doSpecial(human),
 setCam:m=>{camMode=m;},goal:t=>{ball.owner=null;ball.pos.set(t?-29:29,1.6,3);ball.vel.set(t?-34:34,0,0);ball.gmul=0;ball.curveT=0;ball.last=players.find(p=>p.team===t&&!p.gk);}};
})();
