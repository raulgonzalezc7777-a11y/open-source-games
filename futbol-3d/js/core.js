/* Estrellas del Balón · núcleo: motor, utilidades, partículas, audio */
(()=>{'use strict';
const E=window.EDB={ok:!!window.THREE};
if(!E.ok)return;
const R=Math.random,TAU=Math.PI*2,V3=THREE.Vector3;
const U=E.U={R,TAU,V3,
 clamp:(v,a,b)=>v<a?a:v>b?b:v,lerp:(a,b,t)=>a+(b-a)*t,sgn:v=>v<0?-1:1,
 hd:(a,b)=>Math.hypot(a.x-b.x,a.z-b.z),hex:c=>'#'+c.toString(16).padStart(6,'0'),
 angDiff:(a,b)=>((b-a+Math.PI)%TAU+TAU)%TAU-Math.PI};
E.K={G:20,BR:.24,FX:32,FZ:20,GW:4,GH:2.6,GD:2.2};

/* motor */
const renderer=E.renderer=new THREE.WebGLRenderer({canvas:document.getElementById('c'),antialias:true,powerPreference:'high-performance'});
renderer.setPixelRatio(Math.min(window.devicePixelRatio||1,2));
renderer.shadowMap.enabled=true;renderer.shadowMap.type=THREE.PCFSoftShadowMap;
const scene=E.scene=new THREE.Scene();scene.background=new THREE.Color(0x070d1e);scene.fog=new THREE.Fog(0x0b1426,120,420);
E.cam=new THREE.PerspectiveCamera(40,1,.06,1200);
scene.add(new THREE.HemisphereLight(0xc8dcff,0x1d3a1d,.52));
const sun=E.sun=new THREE.DirectionalLight(0xfff4e0,.78);sun.castShadow=true;sun.shadow.mapSize.set(2048,2048);
Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:170});sun.shadow.bias=-.0005;sun.shadow.normalBias=.02;
scene.add(sun);scene.add(sun.target);E.sunOff=new V3(-18,48,24);
const fill=new THREE.DirectionalLight(0x9fb8ff,.3);fill.position.set(22,30,-26);scene.add(fill);
const rim=new THREE.DirectionalLight(0xffe2b8,.18);rim.position.set(10,25,40);scene.add(rim);

E.canvasTex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h,c);const t=new THREE.CanvasTexture(c);t.userData.canvas=c;return t;};
E.dotTex=E.canvasTex(64,64,g=>{const r=g.createRadialGradient(32,32,0,32,32,32);r.addColorStop(0,'rgba(255,255,255,1)');r.addColorStop(.35,'rgba(255,255,255,.7)');r.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=r;g.fillRect(0,0,64,64);});

/* partículas con tamaño y alfa por partícula */
const PMAX=2200;
function makePS(blend){const g=new THREE.BufferGeometry(),pos=new Float32Array(PMAX*3),col=new Float32Array(PMAX*4),size=new Float32Array(PMAX);
 g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('col',new THREE.BufferAttribute(col,4));g.setAttribute('size',new THREE.BufferAttribute(size,1));
 const m=new THREE.ShaderMaterial({uniforms:{map:{value:E.dotTex},scale:{value:600}},transparent:true,depthWrite:false,blending:blend,
  vertexShader:'attribute float size;attribute vec4 col;varying vec4 vC;uniform float scale;void main(){vC=col;vec4 mv=modelViewMatrix*vec4(position,1.);gl_PointSize=size*scale/max(.1,-mv.z);gl_Position=projectionMatrix*mv;}',
  fragmentShader:'uniform sampler2D map;varying vec4 vC;void main(){vec4 t=texture2D(map,gl_PointCoord);gl_FragColor=vec4(vC.rgb,vC.a*t.a);}'});
 const pts=new THREE.Points(g,m);pts.frustumCulled=false;pts.renderOrder=5;scene.add(pts);return{g,pos,col,size,m,arr:[]};}
const PSA=E.PSA=makePS(THREE.AdditiveBlending),PSN=E.PSN=makePS(THREE.NormalBlending);
const cT=new THREE.Color();
E.emit=(ps,x,y,z,o)=>{if(ps.arr.length>=PMAX)return;cT.setHex(o.c);ps.arr.push({x,y,z,vx:o.vx||0,vy:o.vy||0,vz:o.vz||0,life:o.l||.6,max:o.l||.6,r:cT.r,g:cT.g,b:cT.b,s:o.s||.4,gr:o.g||0,drag:o.d||0,grow:o.grow||0,fl:o.fl||0});};
E.burst=(p,c,n,sp,o)=>{o=o||{};for(let i=0;i<n;i++){const a=R()*TAU,e=R()*Math.PI-Math.PI/2,v=(sp||6)*(.4+R()*.6);
 E.emit(o.ps||PSA,p.x,(o.y!=null?o.y:(p.y||0))+.2,p.z,{c,vx:Math.cos(a)*Math.cos(e)*v,vy:Math.abs(Math.sin(e))*v*(o.up||1),vz:Math.sin(a)*Math.cos(e)*v,l:(o.l||.7)*(.5+R()*.6),s:o.s||.35,g:o.g!=null?o.g:6,d:o.d||1.5,fl:1,grow:o.grow||0});}};
function updPS(ps,dt){const a=ps.arr;let n=0;
 for(let i=0;i<a.length;i++){const q=a[i];q.life-=dt;if(q.life<=0)continue;q.vy-=q.gr*dt;const dr=Math.exp(-q.drag*dt);q.vx*=dr;q.vy*=dr;q.vz*=dr;q.x+=q.vx*dt;q.y+=q.vy*dt;q.z+=q.vz*dt;
  if(q.fl&&q.y<.03){q.y=.03;q.vy*=-.3;q.vx*=.8;q.vz*=.8;}a[n++]=q;}
 a.length=n;for(let i=0;i<n;i++){const q=a[i],k=q.life/q.max;ps.pos[i*3]=q.x;ps.pos[i*3+1]=q.y;ps.pos[i*3+2]=q.z;
  ps.col[i*4]=q.r;ps.col[i*4+1]=q.g;ps.col[i*4+2]=q.b;ps.col[i*4+3]=Math.min(1,k*1.6);ps.size[i]=q.s*(1+(1-k)*q.grow);}
 ps.g.setDrawRange(0,n);for(const k of ['position','col','size'])ps.g.attributes[k].needsUpdate=true;}

/* fantasmas, rayos y ondas */
const ghosts=[];
E.ghost=(p,color,life)=>{const g=p.r.body.clone();const mat=new THREE.MeshBasicMaterial({color,transparent:true,opacity:.5,blending:THREE.AdditiveBlending,depthWrite:false});
 g.traverse(o=>{if(o.isMesh){o.material=mat;o.castShadow=false;}});const w=new THREE.Group();w.position.copy(p.pos);w.rotation.y=p.face;w.add(g);scene.add(w);ghosts.push({w,mat,t:life||.4,max:life||.4});};
const bolts=[];for(let i=0;i<8;i++){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(30),3));
 const l=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xffffff,transparent:true,blending:THREE.AdditiveBlending}));l.visible=false;l.frustumCulled=false;scene.add(l);bolts.push({l,t:0});}
E.bolt=(a,b,c)=>{const o=bolts.find(x=>x.t<=0);if(!o)return;const p=o.l.geometry.attributes.position;
 for(let i=0;i<10;i++){const k=i/9,j=i&&i<9?.35:0;p.setXYZ(i,a.x+(b.x-a.x)*k+(R()-.5)*j,a.y+(b.y-a.y)*k+(R()-.5)*j,a.z+(b.z-a.z)*k+(R()-.5)*j);}
 p.needsUpdate=true;o.l.material.color.setHex(c);o.l.visible=true;o.t=.09;};
const rings=[];
E.ring=(pos,c,size)=>{const m=new THREE.Mesh(new THREE.RingGeometry(.75,1,48),new THREE.MeshBasicMaterial({color:c,transparent:true,blending:THREE.AdditiveBlending,side:THREE.DoubleSide,depthWrite:false}));
 m.rotation.x=-Math.PI/2;m.position.set(pos.x,.08,pos.z);scene.add(m);rings.push({m,t:0,max:.6,size});};
E.updFx=dt=>{updPS(PSA,dt);updPS(PSN,dt);
 for(let i=ghosts.length-1;i>=0;i--){const g=ghosts[i];g.t-=dt;g.mat.opacity=.5*Math.max(0,g.t/g.max);if(g.t<=0){scene.remove(g.w);g.mat.dispose();ghosts.splice(i,1);}}
 for(const b of bolts)if(b.t>0){b.t-=dt;if(b.t<=0)b.l.visible=false;}
 for(let i=rings.length-1;i>=0;i--){const r=rings[i];r.t+=dt;const k=r.t/r.max;r.m.scale.setScalar(.5+k*r.size);r.m.material.opacity=1-k;if(k>=1){scene.remove(r.m);r.m.geometry.dispose();r.m.material.dispose();rings.splice(i,1);}}};

/* audio sintetizado */
const A=E.A={ctx:null,master:null,crowd:null,noise:null,muted:false};
A.init=()=>{if(A.ctx){if(A.ctx.state==='suspended')A.ctx.resume();return;}try{const C=A.ctx=new(window.AudioContext||window.webkitAudioContext)();A.master=C.createGain();A.master.gain.value=A.muted?0:.55;A.master.connect(C.destination);
 A.noise=C.createBuffer(1,C.sampleRate*2,C.sampleRate);const d=A.noise.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=R()*2-1;
 const src=C.createBufferSource();src.buffer=A.noise;src.loop=true;const bp=C.createBiquadFilter();bp.type='bandpass';bp.frequency.value=600;bp.Q.value=.4;A.crowd=C.createGain();A.crowd.gain.value=.04;src.connect(bp);bp.connect(A.crowd);A.crowd.connect(A.master);src.start();}catch(e){A.ctx=null;}};
A.mute=m=>{A.muted=m;if(A.master)A.master.gain.value=m?0:.55;};
function tone(f,dur,type,vol,to,delay){const C=A.ctx;if(!C)return;const t=C.currentTime+(delay||0),o=C.createOscillator(),g=C.createGain();o.type=type||'sine';o.frequency.setValueAtTime(f,t);if(to)o.frequency.exponentialRampToValueAtTime(to,t+dur);
 g.gain.setValueAtTime(vol||.2,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);o.connect(g);g.connect(A.master);o.start(t);o.stop(t+dur+.02);}
function noise(dur,vol,freq){const C=A.ctx;if(!C)return;const t=C.currentTime,s=C.createBufferSource();s.buffer=A.noise;const f=C.createBiquadFilter();f.type='lowpass';f.frequency.value=freq||1500;const g=C.createGain();
 g.gain.setValueAtTime(vol,t);g.gain.exponentialRampToValueAtTime(.001,t+dur);s.connect(f);f.connect(g);g.connect(A.master);s.start(t,R());s.stop(t+dur+.02);}
E.SFX={kick:p=>{noise(.07,.25+p*.4,2200);tone(150,.12,'sine',.4+p*.3,45);},whistle:n=>{for(let i=0;i<(n||1);i++){tone(2900,.28,'sine',.12,2750,i*.35);tone(3100,.28,'square',.03,2950,i*.35);}},
 special:()=>{tone(180,.7,'sawtooth',.12,1400);tone(90,.5,'sine',.3,40);},tackle:()=>noise(.15,.35,600),thud:v=>noise(.1,.15+v*.25,420),board:()=>{noise(.12,.3,900);tone(110,.15,'sine',.2,70);},
 post:()=>{tone(880,.6,'triangle',.25,840);tone(1320,.4,'sine',.1);},net:()=>noise(.35,.25,700),
 trick:()=>tone(520,.12,'triangle',.12,900),coin:()=>{tone(988,.08,'square',.08);tone(1319,.18,'square',.08,0,.08);},boom:()=>{noise(.5,.6,300);tone(70,.6,'sine',.6,30);},
 roar:(v,d)=>{if(!A.crowd)return;const t=A.ctx.currentTime,g=A.crowd.gain;g.cancelScheduledValues(t);g.setValueAtTime(g.value,t);g.linearRampToValueAtTime(v,t+.15);g.linearRampToValueAtTime(.04,t+d);}};
})();
