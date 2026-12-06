/* Estrellas del Balón · estadio: césped, vallas LED, porterías con red deformable, gradas, público, techos, focos, pantallas */
(()=>{'use strict';const E=window.EDB;if(!E.ok)return;const{R,TAU,V3,clamp,lerp}=E.U;const{FX,FZ,GW,GH,GD}=E.K;const scene=E.scene,M=E.M;
const S=E.S={};
const L=(c,o)=>new THREE.MeshLambertMaterial(Object.assign({color:c},o||{}));
const add=(m,x,y,z)=>{m.position.set(x||0,y||0,z||0);scene.add(m);return m;};

/* cielo */
{const g=new THREE.SphereGeometry(700,32,16);const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 vP;void main(){vP=normalize(position);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:'varying vec3 vP;void main(){float h=max(vP.y,0.);vec3 top=vec3(.02,.035,.09),mid=vec3(.06,.09,.2),hor=vec3(.28,.2,.26);vec3 c=mix(hor,mid,smoothstep(0.,.18,h));c=mix(c,top,smoothstep(.18,.7,h));gl_FragColor=vec4(c,1.);}'});
 scene.add(new THREE.Mesh(g,m));
 const n=900,p=new Float32Array(n*3);for(let i=0;i<n;i++){const a=R()*TAU,e=.12+R()*1.3,r=650;p[i*3]=Math.cos(a)*Math.cos(e)*r;p[i*3+1]=Math.sin(e)*r;p[i*3+2]=Math.sin(a)*Math.cos(e)*r;}
 const sg=new THREE.BufferGeometry();sg.setAttribute('position',new THREE.BufferAttribute(p,3));scene.add(new THREE.Points(sg,new THREE.PointsMaterial({color:0xdfe8ff,size:1.6,fog:false,sizeAttenuation:false})));
 const moon=new THREE.Sprite(new THREE.SpriteMaterial({map:E.canvasTex(128,128,g=>{const r=g.createRadialGradient(64,64,10,64,64,64);r.addColorStop(0,'#fffbe8');r.addColorStop(.38,'#f3efd8');r.addColorStop(.42,'rgba(255,250,220,.35)');r.addColorStop(1,'rgba(255,250,220,0)');g.fillStyle=r;g.fillRect(0,0,128,128);g.fillStyle='rgba(180,175,150,.35)';g.beginPath();g.arc(54,56,8,0,TAU);g.arc(74,74,6,0,TAU);g.fill();}),fog:false,depthWrite:false}));
 moon.position.set(-260,330,-480);moon.scale.set(70,70,1);scene.add(moon);}

/* ciudad lejana */
{const win=E.canvasTex(64,128,g=>{g.fillStyle='#000';g.fillRect(0,0,64,128);for(let y=4;y<128;y+=8)for(let x=4;x<64;x+=8){if(R()<.42){g.fillStyle=R()<.7?'#ffd98a':'#bfe0ff';g.globalAlpha=.4+R()*.6;g.fillRect(x,y,4,5);}}});
 win.wrapS=win.wrapT=THREE.RepeatWrapping;const mats=[1,2,3].map(r=>{const t=win.clone();t.needsUpdate=true;t.repeat.set(r,r*1.5);return L(0x0b0f1c,{emissive:0xffffff,emissiveMap:t,emissiveIntensity:.85});});
 for(let i=0;i<120;i++){const a=i/120*TAU+R()*.03,r=240+R()*160,h=25+R()*R()*130,w=12+R()*22;const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,w*(.6+R()*.8)),mats[(R()*3)|0]);m.position.set(Math.cos(a)*r,h/2-1,Math.sin(a)*r);m.rotation.y=-a;scene.add(m);}}

/* suelo y césped */
add(new THREE.Mesh(new THREE.PlaneGeometry(1400,1400),L(0x141a22)),0,-.05,0).rotation.x=-Math.PI/2;
const fieldTex=E.canvasTex(2048,1464,(g,w,h)=>{const s=w/84,X=x=>(x+42)*s,Z=z=>(z+30)*s;
 g.fillStyle='#1c5f26';g.fillRect(0,0,w,h);
 for(let i=0;i<18;i++){g.fillStyle=i%2?'#1f6d2a':'#267b33';g.fillRect(Math.floor(X(-40.5+i*4.5)),Math.floor(Z(-26)),Math.ceil(4.5*s)+1,Math.ceil(52*s));}
 g.globalAlpha=.08;for(let j=0;j<12;j++){g.fillStyle=j%2?'#000':'#fff';g.fillRect(0,Math.floor(Z(-26+j*52/12)),w,Math.ceil(52/12*s));}g.globalAlpha=1;
 for(let i=0;i<14000;i++){g.fillStyle=`rgba(${R()<.5?0:255},${R()<.5?40:255},0,${R()*.05})`;g.fillRect(R()*w,R()*h,3,3);}
 for(const d of [-1,1]){const gr=g.createRadialGradient(X(d*29.5),Z(0),0,X(d*29.5),Z(0),5*s);gr.addColorStop(0,'rgba(120,95,55,.45)');gr.addColorStop(1,'rgba(120,95,55,0)');g.fillStyle=gr;g.fillRect(X(d*29.5)-5*s,Z(0)-5*s,10*s,10*s);}
 g.strokeStyle='rgba(255,255,255,.92)';g.fillStyle='#fff';g.lineWidth=.15*s;
 g.strokeRect(X(-32),Z(-20),64*s,40*s);g.beginPath();g.moveTo(X(0),Z(-20));g.lineTo(X(0),Z(20));g.stroke();
 g.beginPath();g.arc(X(0),Z(0),6*s,0,TAU);g.stroke();g.beginPath();g.arc(X(0),Z(0),.3*s,0,TAU);g.fill();
 for(const d of [-1,1]){const gx=32*d;g.strokeRect(Math.min(X(gx),X(gx-d*10)),Z(-11),10*s,22*s);g.strokeRect(Math.min(X(gx),X(gx-d*4)),Z(-6),4*s,12*s);
  g.beginPath();g.arc(X(gx-d*7.5),Z(0),.25*s,0,TAU);g.fill();g.beginPath();if(d>0)g.arc(X(gx-d*7.5),Z(0),6*s,Math.PI-1.14,Math.PI+1.14);else g.arc(X(gx-d*7.5),Z(0),6*s,-1.14,1.14);g.stroke();
  for(const e of [-1,1]){g.beginPath();g.arc(X(gx),Z(20*e),1*s,d>0?(e>0?Math.PI:Math.PI/2):(e>0?Math.PI*1.5:0),d>0?(e>0?Math.PI*1.5:Math.PI):(e>0?TAU:Math.PI/2));g.stroke();}}});
fieldTex.anisotropy=E.renderer.capabilities.getMaxAnisotropy();
{const pitch=new THREE.Mesh(new THREE.PlaneGeometry(84,60),L(0xffffff,{map:fieldTex}));pitch.rotation.x=-Math.PI/2;pitch.receiveShadow=true;scene.add(pitch);}

/* vallas LED y cristal */
const ledTex=(words)=>E.canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#04060c';g.fillRect(0,0,w,h);g.font='900 40px Rubik, Arial Black, sans-serif';g.textBaseline='middle';let x=12;
 for(const[t,c]of words){g.fillStyle=c;g.fillText(t,x,h/2+2);x+=g.measureText(t).width+44;g.fillStyle='#fff';g.fillText('★',x-33,h/2);}
 g.globalAlpha=.18;g.fillStyle='#000';for(let y=0;y<h;y+=3)g.fillRect(0,y,w,1);});
const LED=[ledTex([['ESTRELLAS DEL BALÓN','#7cf0a8'],['COMETAS','#22d3ee'],['TITANES','#f43f5e'],['¡A JUGAR!','#ffe14d']]),ledTex([['FÚTBOL ARCADE','#ffffff'],['REGATES','#ffe14d'],['TIROS ESPECIALES','#22d3ee'],['SKINS','#f472b6']])];
const GOLT=[0x22d3ee,0xf43f5e].map(c=>E.canvasTex(1024,64,(g,w,h)=>{g.fillStyle='#'+c.toString(16).padStart(6,'0');g.fillRect(0,0,w,h);g.font='900 46px Rubik, Arial Black, sans-serif';g.fillStyle='#fff';g.textBaseline='middle';for(let x=10;x<w;x+=250)g.fillText('¡GOOOL!',x,h/2+2);}));
for(const t of [...LED,...GOLT])t.wrapS=THREE.RepeatWrapping;
const boards=[];
const frameMat=L(0x2a3142),glassMat=new THREE.MeshPhongMaterial({color:0xb8e4ff,transparent:true,opacity:.07,depthWrite:false,side:THREE.DoubleSide,shininess:90,specular:0xffffff});
const postG=new THREE.BoxGeometry(.06,2.5,.06);const posts=[];
function board(x,z,len,rot,k){const g=new THREE.Group();g.position.set(x,0,z);g.rotation.y=rot;scene.add(g);
 const base=new THREE.Mesh(new THREE.BoxGeometry(len,.95,.32),frameMat);base.position.y=.475;g.add(base);
 const t=LED[k%2].clone();t.needsUpdate=true;t.repeat.x=len/22;const lm=new THREE.MeshBasicMaterial({map:t});
 for(const sd of [-1,1]){const p=new THREE.Mesh(new THREE.PlaneGeometry(len-.1,.8),lm);p.position.set(0,.5,sd*.165);if(sd<0)p.rotation.y=Math.PI;g.add(p);}
 const gl=new THREE.Mesh(new THREE.PlaneGeometry(len,2.4),glassMat);gl.position.y=2.15;g.add(gl);
 const rail=new THREE.Mesh(new THREE.BoxGeometry(len,.05,.08),L(0x9aa6b8));rail.position.y=3.35;g.add(rail);
 for(let i=-len/2;i<=len/2+.01;i+=4)posts.push([g,i]);
 boards.push({t,base:LED[k%2],len});}
[[0,-FZ-.6,66,0],[0,FZ+.6,66,0],[-FX-.6,-12.1,15.8,Math.PI/2],[-FX-.6,12.1,15.8,Math.PI/2],[FX+.6,-12.1,15.8,Math.PI/2],[FX+.6,12.1,15.8,Math.PI/2]].forEach((a,i)=>board(a[0],a[1],a[2],a[3],i));
{const im=new THREE.InstancedMesh(postG,L(0x9aa6b8),posts.length),d=new THREE.Object3D(),v=new V3();posts.forEach(([g,x],i)=>{g.updateMatrixWorld();v.set(x,2.15,0).applyMatrix4(g.matrixWorld);d.position.copy(v);d.rotation.y=g.rotation.y;d.updateMatrix();im.setMatrixAt(i,d.matrix);});scene.add(im);}
let goalFlash=0;
S.boardsGoal=team=>{goalFlash=3.2;for(const b of boards){b.t.image=GOLT[team].image;b.t.needsUpdate=true;}};

/* porterías con red deformable */
const netTex=E.canvasTex(128,128,g=>{g.strokeStyle='rgba(255,255,255,.9)';g.lineWidth=3;for(let i=0;i<=128;i+=16){g.beginPath();g.moveTo(i,0);g.lineTo(i,128);g.stroke();g.beginPath();g.moveTo(0,i);g.lineTo(128,i);g.stroke();}});
netTex.wrapS=netTex.wrapT=THREE.RepeatWrapping;
S.nets=[];
function goal(d){const grp=new THREE.Group();grp.position.x=FX*d;scene.add(grp);
 const pm=new THREE.MeshStandardMaterial({color:0xffffff,roughness:.35,metalness:.1});
 const bar=(a,b,r)=>{const va=new V3(...a),vb=new V3(...b),len=va.distanceTo(vb);const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,len,14),pm);m.position.copy(va).add(vb).multiplyScalar(.5);
  m.quaternion.setFromUnitVectors(new V3(0,1,0),vb.clone().sub(va).normalize());m.castShadow=true;grp.add(m);};
 bar([0,0,-GW],[0,GH,-GW],.09);bar([0,0,GW],[0,GH,GW],.09);bar([0,GH,-GW-.09],[0,GH,GW+.09],.09);
 for(const z of [-GW,GW]){const s=new THREE.Mesh(new THREE.SphereGeometry(.09,12,8),pm);s.position.set(0,GH,z);grp.add(s);
  bar([0,.03,z],[GD*d,.03,z],.035);bar([GD*d,0,z],[GD*d,GH,z],.035);bar([0,GH,z],[GD*d,GH,z],.035);bar([GD*d*.15,GH,z],[GD*d,GH*.45,z],.03);}
 bar([GD*d,GH,-GW],[GD*d,GH,GW],.035);bar([GD*d,.03,-GW],[GD*d,.03,GW],.035);
 const mk=(w,h,sx,sy,x,y,z,ry,rx,out)=>{const t=netTex.clone();t.needsUpdate=true;t.repeat.set(w*2.4,h*2.4);const g=new THREE.PlaneGeometry(w,h,sx,sy);
  const m=new THREE.Mesh(g,new THREE.MeshBasicMaterial({map:t,transparent:true,side:THREE.DoubleSide,depthWrite:false,opacity:.9}));m.position.set(x,y,z);m.rotation.set(rx||0,ry||0,0);grp.add(m);
  const base=Float32Array.from(g.attributes.position.array);return{m,g,base,w,h,out,imp:null};};
 const back=mk(GW*2,GH,28,10,GD*d,GH/2,0,Math.PI/2,0,d);const sides=[mk(GD,GH,8,10,GD*d/2,GH/2,-GW,0,0,-1),mk(GD,GH,8,10,GD*d/2,GH/2,GW,0,0,1)];const top=mk(GD,GW*2,8,28,GD*d/2,GH,0,0,Math.PI/2,-1);
 S.nets.push({grp,back,planes:[back,...sides,top],t:0});}
goal(-1);goal(1);
const tv=new V3();
S.netHit=(idx,point,str)=>{const n=S.nets[idx];if(!n)return;for(const pl of n.planes){pl.m.updateMatrixWorld();tv.copy(point);pl.m.worldToLocal(tv);
 if(Math.abs(tv.z)>1.4)continue;const s=pl===n.back?str:str*.4;if(pl.imp&&pl.imp.t<.15&&pl.imp.a>s)continue;pl.imp={x:tv.x,y:tv.y,a:s*pl.out,t:0};}};
function updNets(dt){for(const n of S.nets)for(const pl of n.planes){const im=pl.imp;if(!im)continue;im.t+=dt;const p=pl.g.attributes.position,b=pl.base,decay=Math.exp(-im.t*2.6);
 for(let i=0;i<p.count;i++){const x=b[i*3],y=b[i*3+1],u=x/pl.w+.5,v=y/pl.h+.5,dx=x-im.x,dy=y-im.y,edge=Math.sin(Math.PI*clamp(u,0,1))*Math.sin(Math.PI*clamp(v,0,1));
  p.array[i*3+2]=im.a*Math.exp(-(dx*dx+dy*dy)/1.1)*edge*decay*Math.cos(im.t*9);}
 p.needsUpdate=true;if(decay<.02){p.array.set(b);p.needsUpdate=true;pl.imp=null;}}}

/* banderines */
const flags=[];
for(const x of [-FX,FX])for(const z of [-FZ,FZ]){const pole=new THREE.Mesh(new THREE.CylinderGeometry(.025,.025,1.6,6),L(0xf5f5f5));add(pole,x,.8,z);
 const g=new THREE.PlaneGeometry(.45,.32,6,3);g.translate(.225,0,0);const f=new THREE.Mesh(g,L(z<0?0x22d3ee:0xf43f5e,{side:THREE.DoubleSide}));add(f,x,1.43,z);flags.push({f,g,base:Float32Array.from(g.attributes.position.array),ph:R()*6});}

/* gradas: perfil escalonado extruido en un marco local (campo en -z, exterior en +z) */
const concrete=L(0x3a4354),concreteD=L(0x262d3a),fasciaMat=new THREE.MeshBasicMaterial({color:0xffffff});
const seatM=[],crowdM=[],headM=[];
const _m=new THREE.Matrix4(),_o=new THREE.Object3D(),_v=new V3();
function stand(o){const g=new THREE.Group();g.rotation.y=o.rot;scene.add(g);g.updateMatrixWorld();
 const len=o.len,mk=(pts)=>{const sh=new THREE.Shape(pts.map(p=>new THREE.Vector2(p[0],p[1])));const geo=new THREE.ExtrudeGeometry(sh,{depth:len,bevelEnabled:false});
  geo.applyMatrix4(new THREE.Matrix4().set(0,0,-1,len/2,0,1,0,0,1,0,0,0,0,0,0,1));return geo;};
 // grada baja
 const t1=o.low,u0=t1.u,v0=t1.v;let pts=[[u0,0],[u0,v0]];for(let i=0;i<t1.rows;i++){pts.push([u0+i*t1.d,v0+(i+1)*t1.r]);pts.push([u0+(i+1)*t1.d,v0+(i+1)*t1.r]);}
 const uE=u0+t1.rows*t1.d,vT=v0+t1.rows*t1.r;
 if(o.up){const t2=o.up,vU=vT+t2.gap;pts.push([uE+2.6,vT],[uE+2.6,vU-1.2],[uE+3.2,vU-1.2],[uE+3.2,0]);}else pts.push([uE+.6,vT],[uE+.6,vT+1.1],[uE+1.1,vT+1.1],[uE+1.1,0]);
 const lowM=new THREE.Mesh(mk(pts),concrete);g.add(lowM);
 const rows=[];for(let i=0;i<t1.rows;i++)rows.push([u0+i*t1.d+t1.d*.5,v0+(i+1)*t1.r,i,0]);
 let top=vT,back=uE+1.1;
 if(o.up){const t2=o.up,u1=uE-t2.over,v1=vT+t2.gap;pts=[[u1,v1-1.3],[u1,v1]];for(let i=0;i<t2.rows;i++){pts.push([u1+i*t2.d,v1+(i+1)*t2.r]);pts.push([u1+(i+1)*t2.d,v1+(i+1)*t2.r]);}
  const uE2=u1+t2.rows*t2.d,vT2=v1+t2.rows*t2.r;pts.push([uE2+.6,vT2],[uE2+.6,vT2+1.3],[uE2+1.2,vT2+1.3],[uE2+1.2,0],[uE2,0],[uE2,v1-1.3]);
  g.add(new THREE.Mesh(mk(pts),concrete));
  for(let i=0;i<t2.rows;i++)rows.push([u1+i*t2.d+t2.d*.5,v1+(i+1)*t2.r,i,1]);
  // cinta LED entre gradas
  const rt=LED[1].clone();rt.needsUpdate=true;rt.repeat.x=len/18;const rib=new THREE.Mesh(new THREE.PlaneGeometry(len,1.1),new THREE.MeshBasicMaterial({map:rt}));rib.position.set(0,v1-.62,u1-.02);rib.rotation.y=Math.PI;g.add(rib);boards.push({t:rt,base:LED[1],len,rib:1});
  top=vT2;back=uE2+1.2;}
 // barandilla frontal
 const rail=new THREE.Mesh(new THREE.BoxGeometry(len,.06,.06),L(0xb8c2d0));rail.position.set(0,v0+.95,u0-.05);g.add(rail);
 // vomitorios
 const vom=[];if(o.vom)for(let x=-len/2+o.vom;x<len/2-4;x+=o.vom){vom.push(x);const b=new THREE.Mesh(new THREE.BoxGeometry(2.4,2.3,.4),concreteD);const ri=Math.floor(t1.rows*.45);b.position.set(x,v0+ri*t1.r+1.15,u0+ri*t1.d-.1);g.add(b);
  const lt=new THREE.Mesh(new THREE.PlaneGeometry(1.8,1.9),new THREE.MeshBasicMaterial({color:0x0a0d14}));lt.position.set(x,v0+ri*t1.r+1.05,u0+ri*t1.d-.31);lt.rotation.y=Math.PI;g.add(lt);}
 // asientos y público
 const pal=o.pal;
 for(const[u,v,i,tier]of rows){for(let x=-len/2+.5;x<len/2-.4;x+=.62){const col=Math.round((x+len/2)/.62);if(col%14===0)continue;
   if(tier===0&&vom.some(vx=>Math.abs(vx-x)<1.4)&&i>=Math.floor(t1.rows*.45)-1&&i<=Math.floor(t1.rows*.45)+2)continue;
   _v.set(x,v,u);_v.applyMatrix4(g.matrixWorld);const ry=o.rot;
   const sc=o.seat(x,i,tier,col);seatM.push([_v.x,_v.y,_v.z,ry,sc]);
   if(R()<o.fill)crowdM.push([_v.x,_v.y,_v.z,ry,pal[(R()*pal.length)|0]]);}}
 // techo
 if(o.roof){const rf=o.roof,dep=rf.u1-rf.u0;const slab=new THREE.Mesh(new THREE.BoxGeometry(len+4,.45,dep),L(0x1a1f2b));slab.position.set(0,rf.h,(rf.u0+rf.u1)/2);slab.rotation.x=-.04;g.add(slab);
  const edge=new THREE.Mesh(new THREE.BoxGeometry(len+4,.25,.25),fasciaMat);edge.position.set(0,rf.h-.25,rf.u0);g.add(edge);
  for(let x=-len/2;x<=len/2;x+=6){const a=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,dep*.62),concreteD);a.position.set(x,rf.h+2.1,rf.u0+dep*.33);a.rotation.x=.26;g.add(a);
   const b2=new THREE.Mesh(new THREE.BoxGeometry(.25,.25,dep*.45),concreteD);b2.position.set(x,rf.h+2.1,rf.u1-dep*.24);b2.rotation.x=-.38;g.add(b2);
   const c=new THREE.Mesh(new THREE.BoxGeometry(.25,4.4,.25),concreteD);c.position.set(x,rf.h+2.2,rf.u0+dep*.62);g.add(c);}
  for(let x=-len/2+6;x<len/2-3;x+=12){const col=new THREE.Mesh(new THREE.BoxGeometry(.7,rf.h,.7),concreteD);col.position.set(x,rf.h/2,rf.u1-.5);g.add(col);}
  for(let x=-len/2+2;x<=len/2-2;x+=4){_v.set(x,rf.h-.55,rf.u0+.6);_v.applyMatrix4(g.matrixWorld);lamps.push(_v.clone());}}
 return{g,top,back};}
const lamps=[];
const seatCol=(base,alt)=>(x,i,t,col)=>(Math.floor(col/14)%2===0&&i%4!==3)?base:alt;
const N=stand({rot:Math.PI,len:80,low:{u:24.6,v:1.1,rows:12,d:.85,r:.42},up:{rows:13,d:.85,r:.58,gap:4,over:3},vom:16,roof:{u0:28,u1:47,h:22},fill:.72,
 pal:[0x22d3ee,0x0ea5e9,0xffffff,0x1e293b,0x67e8f9,0xfacc15,0x0f172a,0x94a3b8,0xf43f5e],seat:seatCol(0x0e7490,0x0f3a4a)});
const Sth=stand({rot:0,len:80,low:{u:24.6,v:1.1,rows:9,d:.85,r:.42},vom:20,fill:.7,pal:[0x22d3ee,0xffffff,0x0ea5e9,0x1e293b,0xfacc15,0xf43f5e,0x94a3b8],seat:seatCol(0x0e7490,0x334155)});
const W=stand({rot:-Math.PI/2,len:46,low:{u:37.6,v:1.1,rows:11,d:.85,r:.42},up:{rows:12,d:.85,r:.58,gap:4,over:3},vom:15,roof:{u0:41,u1:58.5,h:21.5},fill:.66,
 pal:[0x22d3ee,0x67e8f9,0xffffff,0x0ea5e9,0x1e293b,0xfacc15],seat:seatCol(0x0e7490,0xe5e7eb)});
const Ea=stand({rot:Math.PI/2,len:46,low:{u:37.6,v:1.1,rows:11,d:.85,r:.42},up:{rows:12,d:.85,r:.58,gap:4,over:3},vom:15,roof:{u0:41,u1:58.5,h:21.5},fill:.7,
 pal:[0xf43f5e,0xe11d48,0xffffff,0x9f1239,0x1e293b,0xfb7185],seat:seatCol(0x9f1239,0x1e1e1e)});
/* esquinas */
const facade=E.canvasTex(64,128,g=>{g.fillStyle='#161b26';g.fillRect(0,0,64,128);for(let y=6;y<128;y+=12)for(let x=4;x<64;x+=10)if(R()<.5){g.fillStyle=R()<.6?'#ffcf7a':'#7fb8ff';g.globalAlpha=.3+R()*.5;g.fillRect(x,y,5,5);}});
facade.wrapS=facade.wrapT=THREE.RepeatWrapping;facade.repeat.set(3,2);
const masts=[];
for(const sx of [-1,1])for(const sz of [-1,1]){const blk=new THREE.Mesh(new THREE.BoxGeometry(17,19,17),L(0x1b2130,{emissive:0xffffff,emissiveMap:facade,emissiveIntensity:.7}));
 add(blk,sx*49,9.5,sz*35);blk.rotation.y=Math.PI/4*sx*sz;
 const mx=sx*46,mz=sz*32;const pole=new THREE.Mesh(new THREE.CylinderGeometry(.45,.7,24,10),L(0x3b4558));add(pole,mx,31,mz);
 const head=new THREE.Group();head.position.set(mx,44,mz);head.lookAt(0,0,0);scene.add(head);
 const frame=new THREE.Mesh(new THREE.BoxGeometry(7,4,.5),L(0x2a3142));head.add(frame);
 for(let i=0;i<4;i++)for(let j=0;j<3;j++){const l=new THREE.Mesh(new THREE.PlaneGeometry(1.4,1.05),new THREE.MeshBasicMaterial({color:0xfffbea}));l.position.set(-2.5+i*1.66,-1.2+j*1.2,.27);head.add(l);}
 masts.push(head);
 const gl=new THREE.Sprite(new THREE.SpriteMaterial({map:E.dotTex,color:0xfff3c8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false}));gl.position.set(mx,44,mz);gl.scale.set(26,26,1);scene.add(gl);
 const len=Math.hypot(mx,44,mz)*.85;const beam=new THREE.Mesh(new THREE.ConeGeometry(9,len,24,1,true),new THREE.MeshBasicMaterial({color:0xfff2c4,transparent:true,opacity:.045,blending:THREE.AdditiveBlending,depthWrite:false,side:THREE.DoubleSide,fog:false}));
 beam.geometry.translate(0,-len/2,0);beam.position.set(mx,44,mz);beam.lookAt(mx*.15,0,mz*.15);beam.rotateX(-Math.PI/2);scene.add(beam);}
/* focos del techo */
{const lg=new THREE.InstancedMesh(new THREE.BoxGeometry(.9,.35,.9),new THREE.MeshBasicMaterial({color:0xfff8e6}),lamps.length);lamps.forEach((p,i)=>{_o.position.copy(p);_o.rotation.set(0,0,0);_o.updateMatrix();lg.setMatrixAt(i,_o.matrix);});scene.add(lg);
 for(let i=0;i<lamps.length;i+=2){const s=new THREE.Sprite(new THREE.SpriteMaterial({map:E.dotTex,color:0xfff3c8,blending:THREE.AdditiveBlending,transparent:true,depthWrite:false,opacity:.75}));s.position.copy(lamps[i]);s.scale.set(5,5,1);scene.add(s);}}

/* asientos instanciados */
{const sg=new M.Seg().add(new THREE.BoxGeometry(.48,.06,.4),0xffffff,[0,.24,0]).add(new THREE.BoxGeometry(.48,.4,.06),0xffffff,[0,.45,.2],[-.12,0,0]).add(new THREE.BoxGeometry(.08,.22,.2),0x888888,[0,.11,.05]).geo();
 const im=new THREE.InstancedMesh(sg,L(0xffffff,{vertexColors:true}),seatM.length);const c=new THREE.Color();
 seatM.forEach((s,i)=>{_o.position.set(s[0],s[1],s[2]);_o.rotation.set(0,s[3],0);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);im.setColorAt(i,c.setHex(s[4]));});scene.add(im);}

/* público: cuerpos con brazos animados en el shader */
const CU=S.crowdU={uT:{value:0},uEx:{value:0},uWave:{value:0}};
function crowdMat(arms){const m=L(0xffffff);m.onBeforeCompile=sh=>{sh.uniforms.uT=CU.uT;sh.uniforms.uEx=CU.uEx;sh.uniforms.uWave=CU.uWave;
 sh.vertexShader='uniform float uT,uEx,uWave;\n'+(arms?'attribute float aArm;\n':'')+sh.vertexShader;
 const pre=`vec3 ip=vec3(instanceMatrix[3]);float hs=fract(sin(dot(ip.xz,vec2(12.9898,78.233)))*43758.5453);
 float ang=atan(ip.z,ip.x*.62);float wd=mod(ang-uT*1.3+3.14159,6.28318)-3.14159;float wv=uWave*exp(-wd*wd*16.);
 float jump=uEx*abs(sin(uT*(7.+hs*4.)+hs*20.))*.42+wv*.5+.015*sin(uT*2.+hs*30.);
 float raise=clamp(uEx*(2.1+hs)+wv*2.6+step(.975,hs)*1.4*(.5+.5*sin(uT*3.+hs*9.)),0.,2.9);`;
 sh.vertexShader=sh.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n'+pre+(arms?'if(aArm!=0.){float a=aArm*raise;float c=cos(a),s=sin(a);objectNormal.xy=mat2(c,s,-s,c)*objectNormal.xy;}':''));
 sh.vertexShader=sh.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n'+(arms?'if(aArm!=0.){float a=aArm*raise;float c=cos(a),s=sin(a);vec2 pv=vec2(aArm*.24,.42);transformed.xy=pv+mat2(c,s,-s,c)*(transformed.xy-pv);}':'')+'transformed.y+=jump;');};
 return m;}
{const parts=[[new M.Seg().add(new THREE.BoxGeometry(.4,.48,.24),0xffffff,[0,.24,0]).geo(),0],[new M.Seg().add(new THREE.BoxGeometry(.1,.42,.11),0xffffff,[-.255,.21,0]).geo(),-1],[new M.Seg().add(new THREE.BoxGeometry(.1,.42,.11),0xffffff,[.255,.21,0]).geo(),1]];
 let n=0;for(const[g]of parts)n+=g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),arm=new Float32Array(n);let o=0;
 for(const[g,a]of parts){const c=g.attributes.position.count;pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);arm.fill(a,o,o+c);o+=c;}
 const bg=new THREE.BufferGeometry();bg.setAttribute('position',new THREE.BufferAttribute(pos,3));bg.setAttribute('normal',new THREE.BufferAttribute(nor,3));bg.setAttribute('aArm',new THREE.BufferAttribute(arm,1));
 const bodies=new THREE.InstancedMesh(bg,crowdMat(true),crowdM.length),heads=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,8,6),crowdMat(false),crowdM.length);
 const skins=[0xf1c27d,0xe0ac69,0xc68642,0x8d5524,0xffdbac,0x6b4423],c=new THREE.Color();
 crowdM.forEach((p,i)=>{_o.position.set(p[0],p[1]+.3,p[2]);_o.rotation.set(0,p[3],0);_o.updateMatrix();bodies.setMatrixAt(i,_o.matrix);bodies.setColorAt(i,c.setHex(p[4]));
  _o.position.y+=.62;_o.updateMatrix();heads.setMatrixAt(i,_o.matrix);heads.setColorAt(i,c.setHex(skins[(R()*skins.length)|0]));});
 bodies.frustumCulled=heads.frustumCulled=false;scene.add(bodies);scene.add(heads);S.crowdCount=crowdM.length;}

/* banquillos, túnel, cámaras de TV y fotógrafos */
{const roofM=new THREE.MeshPhongMaterial({color:0x9fd8ff,transparent:true,opacity:.35,side:THREE.DoubleSide,depthWrite:false,shininess:80});
 const people=[];
 for(const[sx,team]of [[-1,0],[1,1]]){const g=new THREE.Group();g.position.set(sx*10,0,22.9);scene.add(g);
  const back=new THREE.Mesh(new THREE.BoxGeometry(7,1.6,.15),L(0x1f2937));back.position.set(0,.8,.75);g.add(back);
  const bench=new THREE.Mesh(new THREE.BoxGeometry(6.6,.45,.5),L(team?0x9f1239:0x0e7490));bench.position.set(0,.225,.35);g.add(bench);
  const rf=new THREE.Mesh(new THREE.CylinderGeometry(1.1,1.1,7,16,1,true,0,Math.PI),roofM);rf.rotation.z=Math.PI/2;rf.rotation.y=Math.PI/2;rf.position.set(0,1.3,.3);rf.scale.set(1,1,.9);g.add(rf);
  for(let i=0;i<6;i++)people.push([sx*10-2.6+i*1.05,.42,22.9+.3,Math.PI,team?0xf43f5e:0x22d3ee]);
  people.push([sx*6.5,0,21.6,Math.PI,0x111827]);}
 const tun=new THREE.Mesh(new THREE.BoxGeometry(4.4,3,1.2),L(0x111827));add(tun,0,1.5,24.4);
 const tin=new THREE.Mesh(new THREE.PlaneGeometry(3.4,2.5),new THREE.MeshBasicMaterial({color:0x020305}));add(tin,0,1.25,23.78).rotation.y=Math.PI;
 const arch=new THREE.Mesh(new THREE.TorusGeometry(2.1,.12,8,24,Math.PI),L(0x22d3ee,{emissive:0x22d3ee,emissiveIntensity:.6}));add(arch,0,2.55,23.75);
 // pórtico de TV
 const gan=new THREE.Mesh(new THREE.BoxGeometry(14,.4,3),L(0x2a3142));add(gan,0,7.6,33.4);
 const camGeo=new M.Seg().add(new THREE.BoxGeometry(.45,.4,.8),0x222222,[0,1.2,0]).add(new THREE.CylinderGeometry(.13,.16,.5,10),0x111111,[0,1.25,-.6],[Math.PI/2,0,0]).add(new THREE.CylinderGeometry(.03,.05,1,6),0x555555,[0,.5,0]).geo();
 for(const x of [-4,0,4]){const cm=new THREE.Mesh(camGeo,L(0xffffff,{vertexColors:true}));add(cm,x,7.8,33);people.push([x+.7,7.8,33.4,Math.PI,0x334155]);}
 // fotógrafos tras las porterías
 for(const sx of [-1,1])for(const z of [-9,-7.5,-6,6,7.5,9]){people.push([sx*35,0,z,sx<0?-Math.PI/2:Math.PI/2,R()<.5?0xf97316:0x111827,1]);
  const cm=new THREE.Mesh(new THREE.BoxGeometry(.18,.16,.5),L(0x111111));add(cm,sx*34.6,.95,z).rotation.y=Math.PI/2;}
 const bg=new M.Seg().add(new THREE.BoxGeometry(.42,.55,.26),0xffffff,[0,.6,0]).add(new THREE.BoxGeometry(.36,.5,.3),0x333344,[0,.25,.05]).geo();
 const im=new THREE.InstancedMesh(bg,L(0xffffff,{vertexColors:true}),people.length),hm=new THREE.InstancedMesh(new THREE.SphereGeometry(.13,10,8),L(0xe0ac69),people.length),c=new THREE.Color();
 people.forEach((p,i)=>{_o.position.set(p[0],p[1]-(p[5]?.2:0),p[2]);_o.rotation.set(0,p[3],0);_o.updateMatrix();im.setMatrixAt(i,_o.matrix);im.setColorAt(i,c.setHex(p[4]));_o.position.y+=1.05;_o.updateMatrix();hm.setMatrixAt(i,_o.matrix);});
 scene.add(im);scene.add(hm);}

/* pantallas gigantes */
const screens=[];
for(const sx of [-1,1]){const cv=document.createElement('canvas');cv.width=1024;cv.height=440;const t=new THREE.CanvasTexture(cv);
 const g=new THREE.Group();g.position.set(sx*42,17.5,0);g.rotation.y=-sx*Math.PI/2;scene.add(g);
 const fr=new THREE.Mesh(new THREE.BoxGeometry(15,6.8,.6),L(0x0b0f18));g.add(fr);const sc=new THREE.Mesh(new THREE.PlaneGeometry(14.2,6.1),new THREE.MeshBasicMaterial({map:t}));sc.position.z=.31;g.add(sc);
 for(const x of [-5,5]){const h=new THREE.Mesh(new THREE.BoxGeometry(.12,4,.12),concreteD);h.position.set(x,5.3,0);g.add(h);}
 screens.push({cv,t});}
let scrMsg='',scrMsgT=0,scrState={a:0,b:0,clock:'3:00'};
function drawScreens(){for(const s of screens){const g=s.cv.getContext('2d'),w=1024,h=440;g.fillStyle='#05070d';g.fillRect(0,0,w,h);
 if(scrMsgT>0){g.fillStyle=scrMsg.c||'#ffe14d';g.fillRect(0,0,w,h);g.fillStyle='#0b0b0b';g.font='900 150px Rubik, Arial Black, sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(scrMsg.t,w/2,h/2-30);
  g.font='800 54px Rubik, sans-serif';g.fillText(scrMsg.s||'',w/2,h/2+100);}
 else{g.fillStyle='#22d3ee';g.fillRect(30,40,400,130);g.fillStyle='#f43f5e';g.fillRect(594,40,400,130);g.fillStyle='#04232a';g.font='900 64px Rubik, Arial Black, sans-serif';g.textAlign='center';g.textBaseline='middle';
  g.fillText('COMETAS',230,108);g.fillStyle='#2b0710';g.fillText('TITANES',794,108);g.fillStyle='#fff';g.font='900 170px Rubik, Arial Black, sans-serif';g.fillText(scrState.a+' – '+scrState.b,w/2,290);
  g.font='800 60px Rubik, sans-serif';g.fillStyle='#ffe14d';g.fillText(scrState.clock,w/2,100);}
 g.globalAlpha=.12;g.fillStyle='#000';for(let y=0;y<h;y+=4)g.fillRect(0,y,w,2);g.globalAlpha=1;s.t.needsUpdate=true;}}
S.screen=(st)=>{const k=st.a+'|'+st.b+'|'+st.clock;if(k!==scrState.k||scrMsgT>0){scrState=Object.assign({k},st);if(scrMsgT<=0)drawScreens();}};
S.screenMsg=(t,s,c,dur)=>{scrMsg={t,s,c};scrMsgT=dur||3;drawScreens();};
drawScreens();

/* actualización */
S.update=(dt,T,ex,wave)=>{CU.uT.value=T;CU.uEx.value=ex;CU.uWave.value=wave;
 for(const b of boards)b.t.offset.x+=dt*(b.rib?.02:.04);
 if(goalFlash>0){goalFlash-=dt;if(goalFlash<=0)for(const b of boards){b.t.image=b.base.image;b.t.needsUpdate=true;}}
 if(scrMsgT>0){scrMsgT-=dt;if(scrMsgT<=0)drawScreens();}
 updNets(dt);
 for(const f of flags){const p=f.g.attributes.position;for(let i=0;i<p.count;i++){const x=f.base[i*3];p.array[i*3+2]=Math.sin(T*5+f.ph+x*7)*.07*x/.45;}p.needsUpdate=true;}};
S.bounds={x:38.5,z:24.2};
})();
