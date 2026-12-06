/* Estrellas del Balón · modelos de personajes y sistema de animación por fotogramas clave */
(()=>{'use strict';const E=window.EDB;if(!E.ok)return;const{TAU,V3,clamp,lerp}=E.U;
const M=E.M={};
const tc=new THREE.Color(),tc2=new THREE.Color();
const shade=(c,f)=>tc.setHex(c).multiplyScalar(f).getHex();
const mix=(a,b,t)=>tc.setHex(a).lerp(tc2.setHex(b),t).getHex();
M.mat=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.66,metalness:.03});
const SPH=new THREE.SphereGeometry(1,18,14);
const cyl=(rt,rb,h,s)=>new THREE.CylinderGeometry(rt,rb,h,s||14,1);
const box=(x,y,z)=>new THREE.BoxGeometry(x,y,z);
const cone=(r,h,s)=>new THREE.ConeGeometry(r,h,s||8);
const lathe=(pts,seg)=>new THREE.LatheGeometry(pts.map(p=>new THREE.Vector2(p[0],p[1])),seg||18);
const qE=new THREE.Euler(),qQ=new THREE.Quaternion(),mM=new THREE.Matrix4(),vP=new V3(),vS=new V3();

/* Un "segmento" junta muchas piezas con color por vértice en una sola malla (una llamada de dibujo por hueso) */
class Seg{constructor(){this.parts=[];}
 add(geo,color,p,r,s){const g=geo.index?geo.toNonIndexed():geo.clone();
  vP.set(p?p[0]:0,p?p[1]:0,p?p[2]:0);qE.set(r?r[0]:0,r?r[1]:0,r?r[2]:0);qQ.setFromEuler(qE);
  if(s==null)vS.set(1,1,1);else if(typeof s==='number')vS.set(s,s,s);else vS.set(s[0],s[1],s[2]);
  mM.compose(vP,qQ,vS);g.applyMatrix4(mM);if(g.attributes.uv)g.deleteAttribute('uv');
  const n=g.attributes.position.count,c=new Float32Array(n*3);tc.setHex(color);for(let i=0;i<n;i++){c[i*3]=tc.r;c[i*3+1]=tc.g;c[i*3+2]=tc.b;}
  g.setAttribute('color',new THREE.BufferAttribute(c,3));this.parts.push(g);return this;}
 geo(){let n=0;for(const g of this.parts)n+=g.attributes.position.count;const pos=new Float32Array(n*3),nor=new Float32Array(n*3),col=new Float32Array(n*3);let o=0;
  for(const g of this.parts){pos.set(g.attributes.position.array,o*3);nor.set(g.attributes.normal.array,o*3);col.set(g.attributes.color.array,o*3);o+=g.attributes.position.count;g.dispose();}
  this.parts=[];const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(pos,3));g.setAttribute('normal',new THREE.BufferAttribute(nor,3));g.setAttribute('color',new THREE.BufferAttribute(col,3));g.computeBoundingSphere();return g;}
 mesh(parent,mat){const m=new THREE.Mesh(this.geo(),mat||M.mat);m.castShadow=true;if(parent)parent.add(m);return m;}}
M.Seg=Seg;M.shade=shade;M.mix=mix;

/* dorsal */
function numberTex(num,fg,bg){return E.canvasTex(128,128,g=>{g.font='900 92px Rubik, Arial Black, sans-serif';g.textAlign='center';g.textBaseline='middle';
 g.lineWidth=10;g.strokeStyle=bg;g.strokeText(String(num),64,70);g.fillStyle=fg;g.fillText(String(num),64,70);});}

M.HIP=.92;
M.buildRig=function(ch,s,o){o=o||{};const gk=!!o.gk,glove=o.glove||0xf8fafc;
 const kit=s.kit,kit2=s.kit2,skin=s.skin,hair=s.hair,boot=s.boots;
 const G=()=>new THREE.Group();
 const body=G();body.position.y=M.HIP;body.rotation.order='YXZ';
 const pelvis=G();body.add(pelvis);
 new Seg().add(lathe([[0,.1],[.158,.1],[.172,.04],[.188,-.06],[.198,-.15],[0,-.15]],18),kit2,null,null,[1,1,.72])
  .add(cyl(.16,.162,.028,18),shade(kit2,.75),[0,.094,0],null,[1,1,.73])
  .add(box(.012,.2,.13),kit,[.192,-.03,0],[0,0,.08]).add(box(.012,.2,.13),kit,[-.192,-.03,0],[0,0,-.08])
  .mesh(pelvis);
 const leg=sd=>{const th=G();th.position.set(.1*sd,-.05,0);pelvis.add(th);
  new Seg().add(cyl(.1,.097,.17,14),kit2,[0,-.07,0]).add(cyl(.098,.098,.02,14),kit,[0,-.15,0])
   .add(cyl(.088,.064,.3,14),skin,[0,-.26,0]).add(SPH,skin,[0,-.4,.018],null,[.06,.06,.055]).mesh(th);
  const kn=G();kn.position.y=-.41;th.add(kn);
  new Seg().add(lathe([[0,.01],[.062,.01],[.07,-.07],[.074,-.15],[.06,-.27],[.046,-.35],[.05,-.41],[0,-.41]],14),kit,null,null,[1,1,1.05])
   .add(cyl(.067,.07,.05,14),kit2,[0,-.03,0]).add(box(.075,.14,.025),shade(kit,.88),[0,-.19,.066]).mesh(kn);
  const an=G();an.position.y=-.41;kn.add(an);
  new Seg().add(SPH,boot,[0,-.03,.045],null,[.062,.052,.14]).add(box(.1,.065,.1),boot,[0,-.035,-.045])
   .add(box(.106,.022,.275),0x161616,[0,-.077,.035]).add(box(.006,.03,.13),0xffffff,[.058*sd,-.04,.03],[0,0,0])
   .add(box(.045,.008,.08),0xf4f4f4,[0,.012,.07],[-.25,0,0]).add(cyl(.05,.055,.04,12),boot,[0,.005,-.01])
   .mesh(an);
  return[th,kn,an];};
 const[thL,knL,anL]=leg(-1),[thR,knR,anR]=leg(1);
 const spine=G();spine.position.y=.08;pelvis.add(spine);
 new Seg().add(lathe([[0,-.07],[.16,-.07],[.166,.06],[.172,.2],[0,.2]],18),kit,null,null,[1,1,.66]).mesh(spine);
 const chest=G();chest.position.y=.2;spine.add(chest);chest.rotation.order='YXZ';
 new Seg().add(lathe([[0,-.02],[.174,-.02],[.198,.08],[.22,.19],[.224,.26],[.2,.32],[.12,.355],[0,.365]],20),kit,null,null,[1,1,.64])
  .add(SPH,kit,[-.2,.275,0],null,[.088,.076,.088]).add(SPH,kit,[.2,.275,0],null,[.088,.076,.088])
  .add(cyl(.068,.078,.045,16),kit2,[0,.352,0],null,[1,1,.92]).add(box(.06,.05,.02),kit2,[0,.32,.12],[.35,0,0])
  .add(box(.014,.3,.11),kit2,[-.206,.12,0],[0,0,.07]).add(box(.014,.3,.11),kit2,[.206,.12,0],[0,0,-.07])
  .add(SPH,kit2,[.085,.23,.128],null,[.035,.04,.012]).add(SPH,0xffffff,[.085,.23,.137],null,[.018,.021,.006])
  .add(box(.11,.02,.012),kit2,[-.07,.22,.134])
  .mesh(chest);
 // dorsal y nombre en la espalda
 const nt=numberTex(o.number||10,'#'+new THREE.Color(kit2).getHexString(),'#'+new THREE.Color(mix(kit,0xffffff,.6)).getHexString());
 const numMat=new THREE.MeshStandardMaterial({map:nt,transparent:true,alphaTest:.35,roughness:.8});
 const num=new THREE.Mesh(new THREE.PlaneGeometry(.21,.21),numMat);num.position.set(0,.15,-.143);num.rotation.y=Math.PI;chest.add(num);
 const arm=sd=>{const sh=G();sh.position.set(.212*sd,.275,0);chest.add(sh);
  new Seg().add(cyl(.073,.068,.16,14),kit,[0,-.06,0]).add(cyl(.07,.07,.025,14),gk?kit:kit2,[0,-.135,0])
   .add(cyl(.056,.05,.15,12),gk?kit:skin,[0,-.2,0]).mesh(sh);
  const el=G();el.position.y=-.28;sh.add(el);
  const fs=new Seg().add(SPH,gk?kit:skin,null,null,.052).add(cyl(.05,.038,.22,12),gk?kit:skin,[0,-.11,0]);
  if(gk)fs.add(cyl(.05,.055,.06,12),shade(glove,.75),[0,-.21,0]).add(SPH,glove,[0,-.28,.008],null,[.062,.088,.046]).add(SPH,glove,[-.042*sd,-.25,.035],null,[.026,.042,.026]);
  else fs.add(SPH,skin,[0,-.27,.004],null,[.042,.066,.028]).add(SPH,skin,[-.03*sd,-.245,.022],null,[.016,.03,.016]);
  fs.mesh(el);return[sh,el];};
 const[shL,elL]=arm(-1),[shR,elR]=arm(1);
 const neck=G();neck.position.y=.33;chest.add(neck);
 new Seg().add(cyl(.054,.062,.13,12),skin,[0,.03,0]).mesh(neck);
 const head=G();head.position.y=.08;neck.add(head);head.rotation.order='YXZ';
 const brow=ch.hair==='bald'?shade(hair,1):hair;
 const hs=new Seg().add(SPH,skin,[0,.13,0],null,[.152,.172,.16]).add(SPH,skin,[0,.05,.025],null,[.12,.095,.125])
  .add(SPH,skin,[-.152,.11,-.005],null,[.026,.046,.035]).add(SPH,skin,[.152,.11,-.005],null,[.026,.046,.035])
  .add(box(.032,.065,.045),shade(skin,.96),[0,.1,.158],[-.28,0,0])
  .add(SPH,0xffffff,[-.055,.14,.136],null,[.031,.022,.02]).add(SPH,0xffffff,[.055,.14,.136],null,[.031,.022,.02])
  .add(SPH,0x2a1a10,[-.055,.14,.152],null,[.015,.017,.008]).add(SPH,0x2a1a10,[.055,.14,.152],null,[.015,.017,.008])
  .add(box(.056,.014,.016),brow,[-.056,.178,.146],[0,0,.13]).add(box(.056,.014,.016),brow,[.056,.178,.146],[0,0,-.13])
  .add(box(.056,.012,.012),0x8a3434,[0,.05,.149]).add(SPH,shade(skin,.94),[0,.0,.06],null,[.07,.04,.07]);
 const capH=(c,sy)=>hs.add(SPH,c,[0,.2,-.03],null,[.158,sy||.12,.166]);
 switch(ch.hair){
  case'spiky':capH(hair);for(let i=0;i<11;i++){const a=i/11*TAU,rr=.09;hs.add(cone(.042,.17,7),hair,[Math.sin(a)*rr,.29,Math.cos(a)*rr-.04],[Math.cos(a)*.8-.2,0,-Math.sin(a)*.8]);}
   hs.add(cone(.045,.2,7),hair,[0,.34,-.02],[-.2,0,0]).add(cone(.04,.16,7),hair,[-.06,.27,.11],[.9,0,.3]).add(cone(.04,.16,7),hair,[.05,.27,.11],[.9,0,-.3]);break;
  case'ponytail':capH(hair,.125);hs.add(SPH,o.tie||kit2,[0,.21,-.18],null,.032).add(SPH,hair,[0,.16,-.23],null,[.05,.06,.05]).add(SPH,hair,[0,.08,-.25],null,[.042,.06,.042]).add(SPH,hair,[0,.01,-.24],null,[.032,.05,.032])
   .add(SPH,hair,[-.13,.13,.04],null,[.03,.07,.04]).add(SPH,hair,[.13,.13,.04],null,[.03,.07,.04]);break;
  case'afro':hs.add(SPH,hair,[0,.27,-.06],null,[.225,.2,.225]);for(let i=0;i<9;i++){const a=i/9*TAU;hs.add(SPH,hair,[Math.sin(a)*.19,.25+Math.cos(a*2)*.03,Math.cos(a)*.19-.07],null,.085);}hs.add(SPH,hair,[0,.4,-.06],null,.1);break;
  case'bald':hs.add(lathe([[.171,-.02],[.176,0],[.176,.03],[.171,.05]],20),kit2,[0,.21,-.005],null,[1,1,1.02]).add(SPH,hair,[0,.035,.07],null,[.13,.075,.09]).add(box(.09,.016,.02),hair,[0,.07,.15]).add(SPH,mix(skin,hair,.15),[0,.2,-.03],null,[.153,.11,.162]);break;
  case'flame':capH(hair,.13);for(let i=0;i<6;i++){const x=(i%3-1)*.06,zz=.08-Math.floor(i/3)*.1;hs.add(cone(.065,.3,7),hair,[x,.33,zz-.03],[-1.05-i*.08,0,(i%3-1)*.2]).add(cone(.035,.2,6),o.aura||0xffe08a,[x,.37,zz-.07],[-1.1-i*.08,0,(i%3-1)*.2]);}break;
  case'mohawk':hs.add(SPH,mix(skin,hair,.45),[0,.2,-.03],null,[.154,.115,.163]);for(let i=0;i<7;i++){const t=i/6;hs.add(box(.045,.16-t*.06,.075),hair,[0,.33-t*.05+Math.sin(t*3)*.02,.12-t*.3],[-.4+t*.9,0,0]);}break;}
 const headMesh=hs.mesh(head);
 return{body,pelvis,spine,chest,neck,head,headMesh,thL,knL,anL,thR,knR,anR,shL,elL,shR,elR,numMat};};
M.disposeRig=r=>{r.body.traverse(o=>{if(o.isMesh){o.geometry.dispose();if(o.material!==M.mat){if(o.material.map)o.material.map.dispose();o.material.dispose();}}});};

/* ---------- canales de pose ---------- */
const CH='bY bX bZ bR pX pY pZ sX sZ cX cY hX hY tL tLz tLy kL aL tR tRz tRy kR aR sL sLz sLy eL sR sRz sRy eR'.split(' ');
const IX={};CH.forEach((c,i)=>IX[c]=i);M.CH=CH;M.IX=IX;M.N=CH.length;
M.apply=(r,P)=>{r.body.position.y=M.HIP+P[0];r.body.rotation.set(P[1],P[3],P[2]);r.pelvis.rotation.set(P[4],P[5],P[6]);r.spine.rotation.set(P[7],0,P[8]);
 r.chest.rotation.set(P[9],P[10],0);r.head.rotation.set(P[11],P[12],0);
 r.thL.rotation.set(P[13],P[15],P[14]);r.knL.rotation.x=P[16];r.anL.rotation.x=P[17];r.thR.rotation.set(P[18],P[20],P[19]);r.knR.rotation.x=P[21];r.anR.rotation.x=P[22];
 r.shL.rotation.set(P[23],P[25],P[24]);r.elL.rotation.x=P[26];r.shR.rotation.set(P[27],P[29],P[28]);r.elR.rotation.x=P[30];};
const MIR=[['tL','tR'],['tLz','tRz'],['tLy','tRy'],['kL','kR'],['aL','aR'],['sL','sR'],['sLz','sRz'],['sLy','sRy'],['eL','eR']].map(a=>[IX[a[0]],IX[a[1]]]);
const NEG=['tLz','tRz','tLy','tRy','sLz','sRz','sLy','sRy','bZ','bR','pY','pZ','sZ','cY','hY'].map(c=>IX[c]);
M.mirror=P=>{for(const[i,j]of MIR){const t=P[i];P[i]=P[j];P[j]=t;}for(const i of NEG)P[i]=-P[i];};

/* ---------- locomoción procedural ---------- */
M.loco=(P,o)=>{const sp=o.sp,w=clamp(sp/1.4,0,1),s=clamp((sp-2)/7,0,1),ph=o.ph;
 const back=o.fw<-.35*sp?-1:1,sideW=sp>.6?clamp(Math.abs(o.sd)/sp,0,1):0,fwW=1-sideW*.75,A=lerp(.42,1.05,s)*w*fwW;
 for(let L=0;L<2;L++){const a=ph+(L?Math.PI:0),sn=Math.sin(a),cs=Math.cos(a);
  const hip=-A*sn*back-.1*s*w,knee=.1+w*fwW*((.45+1.35*s)*Math.pow(Math.max(0,Math.cos(a+.35)),1.4)+.22*Math.max(0,-cs));
  let st=clamp(-cs*1.5+.5,0,1);st=st*st*(3-2*st);const ank=lerp(.3*s*w-.05,-(hip+knee),st);
  const b=L?13:18;P[b]=hip;P[b+3]=knee;P[b+4]=ank;P[b+1]=(L?-1:1)*(.035+.26*sideW*w*Math.abs(sn));}
 const sn=Math.sin(ph),cs=Math.cos(ph);
 P[0]=w*(.025+.045*s)*(Math.abs(sn)-.5)-.015*w;P[5]=-.2*w*fwW*sn*back;P[6]=.05*w*cs;P[10]=.26*w*fwW*sn*back*(.6+.4*s);
 P[7]=.05+.24*s*w+(o.acc||0);P[8]=.03*w*cs;const Aa=lerp(.3,.95,s)*w;P[23]=-Aa*sn*back;P[27]=Aa*sn*back;
 P[24]=-.1-.06*s;P[28]=.1+.06*s;P[26]=-(.3+.95*s)*w-.15-.35*w*Math.max(0,sn);P[30]=-(.3+.95*s)*w-.15-.35*w*Math.max(0,-sn);
 P[2]=clamp(-o.turn*sp*.028,-.35,.35);P[11]=-P[7]*.6;
 const iw=1-w,t=o.t;
 if(iw>0){P[9]+=.03*Math.sin(t*2.1)*iw;P[6]+=.035*Math.sin(t*.7)*iw;P[13]-=.05*iw;P[18]-=.05*iw;P[16]+=.1*iw;P[21]+=.1*iw;P[17]-=.05*iw;P[22]-=.05*iw;
  P[23]+=.05*Math.sin(t*1.3)*iw;P[27]-=.05*Math.sin(t*1.3)*iw;P[12]+=.25*Math.sin(t*.45)*iw;}
 if(o.ready){const r=1-clamp(sp/6,0,.6);P[13]-=.5*r;P[18]-=.5*r;P[16]+=.85*r;P[21]+=.85*r;P[17]-=.35*r;P[22]-=.35*r;P[0]-=.13*r;P[7]+=.3*r;P[11]-=.25*r;
  P[23]=lerp(P[23],-.55,r);P[27]=lerp(P[27],-.55,r);P[24]=lerp(P[24],-.45,r);P[28]=lerp(P[28],.45,r);P[26]=lerp(P[26],-.7,r);P[30]=lerp(P[30],-.7,r);}
 if(o.own){P[0]-=.03;P[7]+=.08;P[24]-=.12;P[28]+=.12;}
 if(o.hold){P[23]=P[27]=-1;P[24]=.32;P[28]=-.32;P[26]=P[30]=-1.15;}
 if(o.boost&&sp>3){P[23]=P[27]=1.25;P[26]=P[30]=-.1;P[24]=-.2;P[28]=.2;P[7]+=.25;P[11]-=.2;}};

/* ---------- clips de fotogramas clave ---------- */
const EASE={io:t=>t*t*(3-2*t),lin:t=>t,in:t=>t*t,out:t=>1-(1-t)*(1-t)};
function compile(c){const tr={};for(const k of c.keys){const[t,v,e]=k;for(const n in v)(tr[n]=tr[n]||[]).push([t,v[n],e||'io']);}
 c.tr=Object.keys(tr).map(n=>[IX[n],tr[n]]);return c;}
/* Cada canal interpola entre las claves que lo contienen; antes de la primera y después de la última vuelve a la pose base */
M.blendClip=(c,u,P,w)=>{w=w==null?1:w;for(const[i,tr]of c.tr){const f=tr[0],l=tr[tr.length-1];let v;
 if(u<=f[0])v=f[0]<=0?f[1]:lerp(P[i],f[1],EASE[f[2]](u/f[0]));
 else if(u>=l[0])v=l[0]>=1?l[1]:lerp(l[1],P[i],EASE.io((u-l[0])/(1-l[0])));
 else for(let k=1;k<tr.length;k++){if(u<=tr[k][0]){const a=tr[k-1],b=tr[k];v=lerp(a[1],b[1],EASE[b[2]]((u-a[0])/(b[0]-a[0])));break;}}
 P[i]=w>=1?v:lerp(P[i],v,w);}};
const C=M.CLIPS={
 kick:{dur:.52,fire:.42,keys:[[.3,{tR:.95,kR:1.75,aR:.55,tL:-.2,kL:.35,aL:-.1,sX:-.06,cY:.5,pY:-.25,sL:-1,sLz:-.9,eL:-.3,sR:.5,sRz:.5,bZ:-.12,hX:.35,bY:-.05},'out'],
  [.42,{tR:-1.1,kR:.15,aR:.65,tL:-.1,kL:.3,aL:-.25,sX:.12,cY:-.3,pY:.3,sL:-.6,sLz:-1.1,eL:-.3,sR:.3,sRz:.7,bZ:.05,hX:.45,bY:-.02},'in'],
  [.62,{tR:-1.75,kR:.35,aR:.5,tL:.15,kL:.2,aL:.35,sX:.05,cY:-.45,pY:.35,sL:-.3,sLz:-.9,eL:-.3,sR:.1,sRz:.6,sRy:0,bZ:0,hX:.25,bY:.06,bX:-.05}],
  [.85,{tR:-.4,kR:.5,aR:.2,tL:0,kL:.2,aL:0,sX:.05,cY:-.1,pY:.1,sL:-.2,sLz:-.4,eL:-.3,sR:0,sRz:.3,hX:.1,bY:0,bX:0,bZ:0}]]},
 pass:{dur:.42,fire:.45,keys:[[.32,{tR:.55,kR:.85,tRy:.25,tRz:.2,tL:-.15,kL:.35,sL:-.5,sLz:-.6,sRz:.45,cY:.25,hX:.35,bY:-.04},'out'],
  [.45,{tR:-.55,kR:.2,tRy:.75,tRz:.3,aR:0,tL:-.1,kL:.3,sL:-.4,sLz:-.7,sRz:.5,cY:-.1,hX:.35,bY:-.03},'in'],[.72,{tR:-.75,kR:.3,tRy:.6,tRz:.2,cY:-.2,hX:.2,bY:0}]]},
 volley:{dur:1.05,fire:.42,keys:[[.22,{bY:.45,bX:-.55,tL:-1,kL:.6,tR:.4,kR:1.2,sL:.9,sR:.9,sLz:-1,sRz:1}],
  [.42,{bY:.85,bX:-1.4,tR:-2.4,kR:.1,aR:.4,tL:.5,kL:1.2,sL:1.5,sR:1.5,sLz:-1.3,sRz:1.3,hX:.4},'in'],
  [.6,{bY:.45,bX:-1.65,tR:-1.8,kR:.3,tL:-.4,kL:.6,sL:1.2,sR:1.2,sLz:-1.5,sRz:1.5,hX:.3}],
  [.76,{bY:-.66,bX:-1.52,tR:-.4,kR:.4,tL:-.3,kL:.4,sL:.8,sR:.8,sLz:-1.4,sRz:1.4,hX:.4},'in'],[.86,{bY:-.68,bX:-1.5,tR:-.4,kR:.4,tL:-.3,kL:.4,sL:.8,sR:.8,sLz:-1.4,sRz:1.4,hX:.4}]]},
 header:{dur:.6,fire:.42,keys:[[.3,{bY:.32,hX:-.55,sX:-.3,sL:-.6,sR:-.6,sLz:-.7,sRz:.7,eL:-.6,eR:-.6,tL:-.3,kL:.9,tR:-.1,kR:.6,aL:.4,aR:.4}],
  [.45,{bY:.38,hX:.6,sX:.38,sL:-.3,sR:-.3,sLz:-.8,sRz:.8,tL:-.2,kL:.6,tR:0,kR:.4},'in'],[.75,{bY:.02,hX:.2,sX:.1,kL:.4,kR:.4}]]},
 tackle:{dur:.42,fire:.3,keys:[[.3,{tR:-1.2,kR:.15,aR:.3,tL:.25,kL:.65,bY:-.15,sX:.38,sL:-.5,sLz:-.4,sR:.4,sRz:.6,hX:-.1},'out'],[.65,{tR:-1.1,kR:.2,tL:.25,kL:.65,bY:-.15,sX:.38,sL:-.5,sLz:-.4,sR:.4,sRz:.6}]]},
 slide:{dur:.72,keys:[[.14,{bY:-.35,bX:-.4,tR:-.9,kR:.2,tL:-.2,kL:1.5,sL:.6,sR:-.3,sRz:.9,sLz:-.4,sX:.3}],
  [.26,{bY:-.72,bX:-1.15,tR:-.4,kR:.05,aR:.2,tL:.35,kL:1.9,aL:.3,sL:.4,sLz:-1.2,sR:-.4,sRz:1,sX:.5,hX:.6},'out'],
  [.74,{bY:-.72,bX:-1.15,tR:-.4,kR:.05,aR:.2,tL:.35,kL:1.9,aL:.3,sL:.4,sLz:-1.2,sR:-.4,sRz:1,sX:.5,hX:.6}],[.9,{bY:-.4,bX:-.6,tL:.2,kL:1.6,tR:-.6,kR:.7,sX:.4}]]},
 fall:{dur:1.35,keys:[[.12,{bX:-.5,bY:-.15,sL:-1,sR:-1,sLz:-.8,sRz:.8,kL:.5,kR:.3,tL:-.4,hX:.3}],
  [.3,{bX:-1.5,bY:-.76,sL:-1.6,sR:-1.4,sLz:-.6,sRz:.6,tL:-.6,kL:.5,tR:-.3,kR:.2,hX:.5},'in'],
  [.62,{bX:-1.5,bY:-.76,sL:-1.5,sR:-1.5,sLz:-.7,sRz:.7,tL:-.7,kL:.7,tR:-.2,kR:.2,hX:.45}],
  [.82,{bX:-.4,bY:-.45,tL:-1.6,kL:2.2,aL:-.4,tR:-1.4,kR:2,aR:-.5,sL:-.4,sR:.4,sX:.6,hX:-.2}]]},
 stumble:{dur:.55,keys:[[.25,{bX:.45,sX:.3,sL:-1.3,sR:-1.1,sLz:-.6,sRz:.6,tL:-.6,kL:.9,tR:.4,kR:.6,bY:-.12,hX:-.2},'out']]},
 spin:{dur:.55,fire:.5,keys:[[0,{bR:0},'lin'],[.35,{sLz:-1.1,sRz:1.1,tR:-.5,kR:.7,bY:-.05}],[1,{bR:TAU},'lin']]},
 elastico:{dur:.55,fire:.45,keys:[[.22,{tR:-.3,tRz:.5,kR:.4,aR:.3,bZ:-.16,tL:.1,kL:.3,sLz:-.7,sRz:.4,pY:-.2}],[.45,{tR:-.2,tRz:-.35,kR:.3,bZ:.3,tL:-.1,tLz:-.45,kL:.45,sLz:-.4,sRz:.9,pY:.3},'in'],[.8,{bZ:.15,tLz:-.2}]]},
 sombrero:{dur:.62,fire:.33,keys:[[.24,{tR:.6,kR:2.1,aR:-.3,tL:-.15,kL:.4,sX:.25,sL:-.6,sR:-.6,sLz:-.5,sRz:.5}],[.34,{tR:1,kR:1.8,sX:.3},'in'],[.62,{tR:-.3,kR:.4,bY:.1}]]},
 stepover:{dur:.62,fire:.55,keys:[[.15,{tR:-.5,tRz:-.4,kR:.6,bZ:.12,pY:.3}],[.3,{tR:-.2,tRz:.5,kR:.4,bZ:-.1,pY:0}],[.45,{tL:-.5,tLz:.4,kL:.6,bZ:-.12,pY:-.3}],[.6,{tL:-.2,tLz:-.5,kL:.4,bZ:.1,pY:0}],[.85,{bZ:.2,tR:.2}]]},
 stomp:{dur:.95,fire:.45,keys:[[.3,{bY:.62,tL:-1,kL:1.8,tR:-1,kR:1.8,aL:.5,aR:.5,sL:-2.7,sR:-2.7,sLz:-.3,sRz:.3,sX:-.1,hX:-.3},'out'],
  [.45,{bY:-.32,tL:-.6,kL:1.25,tR:-.6,kR:1.25,aL:-.45,aR:-.45,sL:-.3,sR:-.3,sLz:-1.2,sRz:1.2,sX:.5,hX:.3},'in'],[.72,{bY:-.25,tL:-.55,kL:1.1,tR:-.55,kR:1.1,aL:-.4,aR:-.4,sLz:-1.1,sRz:1.1,sX:.45}]]},
 throw:{dur:.62,fire:.55,keys:[[.4,{sR:1.3,sRz:.4,eR:-1.6,cY:.6,pY:.2,sX:-.15,tL:-.3,kL:.3,tR:.3,sL:-.8,sLz:-.4}],[.55,{sR:-2.7,eR:-.2,cY:-.4,sX:.3,tL:-.5,kL:.4,tR:.5,kR:.3,sL:-.3},'in'],[.8,{sR:-1.2,eR:-.3,cY:-.3,sX:.25}]]},
 danza:{dur:2,keys:[[0,{bR:0,sLz:-1.3,sRz:1.3,eL:0,eR:0,bY:-.05,tL:-.25,kL:.45},'lin'],[1,{bR:TAU*8,sLz:-1.3,sRz:1.3,eL:0,eR:0,bY:-.05,tL:-.25,kL:.45},'lin']]},
 cel_jump:{dur:.72,loop:1,keys:[[0,{bY:-.04,sL:-2.9,sR:-2.9,sLz:-.3,sRz:.3,eL:-.2,eR:-.2,tL:-.2,kL:.5,tR:-.2,kR:.5,aL:-.2,aR:-.2,hX:-.3}],
  [.4,{bY:.55,sL:-3,sR:-2.6,sLz:-.5,sRz:.5,eL:0,eR:0,tL:.1,kL:.25,tR:-.3,kR:.9,aL:.5,aR:.4,hX:-.4},'out'],[1,{bY:-.04,sL:-2.9,sR:-2.9,sLz:-.3,sRz:.3,eL:-.2,eR:-.2,tL:-.2,kL:.5,tR:-.2,kR:.5,aL:-.2,aR:-.2,hX:-.3},'in']]},
 cel_bolt:{dur:1.3,keys:[[.35,{sR:-2.6,sRz:.65,eR:0,sL:-.2,sLz:-1.25,eL:-1.9,tLz:-.35,tRz:.25,tL:-.25,kL:.45,bZ:.12,cY:.3,hY:.45,hX:-.35,bY:-.05}],[1,{sR:-2.6,sRz:.65,eR:0,sL:-.2,sLz:-1.25,eL:-1.9,tLz:-.35,tRz:.25,tL:-.25,kL:.45,bZ:.12,cY:.3,hY:.45,hX:-.35,bY:-.05}]]},
 cel_knee:{dur:1.6,keys:[[.25,{bY:-.5,tL:.25,kL:1.65,aL:.6,tR:.25,kR:1.65,aR:.6,sX:-.35,sL:-2.2,sR:-2.2,sLz:-.9,sRz:.9,hX:-.55}],[1,{bY:-.5,tL:.25,kL:1.65,aL:.6,tR:.25,kR:1.65,aR:.6,sX:-.45,sL:-2.4,sR:-2.4,sLz:-.8,sRz:.8,hX:-.6}]]},
 cel_flip:{dur:1.25,keys:[[0,{bX:0,bY:0},'lin'],[.18,{bY:-.22,bX:0,tL:-.6,kL:1.2,tR:-.6,kR:1.2,sL:.8,sR:.8}],[.36,{bY:.6,bX:-1.5,tL:-1.4,kL:1.9,tR:-1.4,kR:1.9,sL:-1.6,sR:-1.6},'out'],
  [.54,{bY:.95,bX:-3.6,tL:-1.9,kL:2.3,tR:-1.9,kR:2.3,sL:-.9,sR:-.9}],[.72,{bY:.35,bX:-5.6,tL:-.6,kL:.8,tR:-.6,kR:.8,sL:-2.4,sR:-2.4}],[.86,{bY:-.15,bX:-TAU,tL:-.4,kL:.7,tR:-.4,kR:.7,sL:-2.8,sR:-2.8,sLz:-.4,sRz:.4}],
  [1,{bY:0,bX:-TAU,tL:0,kL:.1,tR:0,kR:.1,sL:-2.9,sR:-2.9,sLz:-.4,sRz:.4}]]},
 cel_chest:{dur:.8,loop:1,keys:[[0,{sL:-1.2,sLy:.5,eL:-2.2,sR:-.4,eR:-.5,sRz:.6,sX:-.15,hX:-.3,bY:-.05}],[.25,{sL:-.9,sLy:.5,eL:-2.4,sR:-.4,eR:-.5,sRz:.6,sX:-.2,hX:-.35,bY:-.08}],
  [.5,{sR:-1.2,sRy:-.5,eR:-2.2,sL:-.4,sLy:0,eL:-.5,sLz:-.6,sRz:0,sX:-.15,hX:-.3,bY:-.05}],[.75,{sR:-.9,sRy:-.5,eR:-2.4,sL:-.4,eL:-.5,sLz:-.6,sX:-.2,hX:-.35,bY:-.08}],[1,{sL:-1.2,sLy:.5,eL:-2.2,sR:-.4,sRy:0,eR:-.5,sRz:.6,sLz:0,sX:-.15,hX:-.3,bY:-.05}]]},
 cel_wings:{dur:1,loop:1,keys:[[0,{sLz:-1,sRz:1,sL:.2,sR:.2,tR:-1.1,kR:1.5,aR:.4,hX:-.4,sX:-.15,bY:0}],[.5,{sLz:-1.65,sRz:1.65,sL:.1,sR:.1,tR:-1.2,kR:1.6,aR:.4,hX:-.45,sX:-.18,bY:.12}],[1,{sLz:-1,sRz:1,sL:.2,sR:.2,tR:-1.1,kR:1.5,aR:.4,hX:-.4,sX:-.15,bY:0}]]},
 cel_bow:{dur:1.4,keys:[[.4,{sX:.95,sR:-.9,sRz:-.5,eR:-1.6,sL:.8,sLz:.3,eL:-1.4,hX:.3,tL:.1,tR:-.15}],[1,{sX:.95,sR:-.9,sRz:-.5,eR:-1.6,sL:.8,sLz:.3,eL:-1.4,hX:.3,tL:.1,tR:-.15}]]},
 sad1:{dur:1.2,keys:[[.4,{sL:-2.4,sR:-2.4,sLz:-.9,sRz:.9,eL:-2.2,eR:-2.2,hX:.45,sX:.2}],[1,{sL:-2.4,sR:-2.4,sLz:-.9,sRz:.9,eL:-2.2,eR:-2.2,hX:.5,sX:.25}]]},
 sad2:{dur:1.2,keys:[[.4,{sX:.85,bY:-.15,tL:-.55,kL:.85,aL:-.3,tR:-.55,kR:.85,aR:-.3,sL:-.75,sR:-.75,eL:-.15,eR:-.15,hX:-.35}],[1,{sX:.9,bY:-.15,tL:-.55,kL:.85,aL:-.3,tR:-.55,kR:.85,aR:-.3,sL:-.8,sR:-.8,eL:-.15,eR:-.15,hX:-.3}]]},
 cel_arms:{dur:.6,loop:1,keys:[[0,{sL:-2.8,sR:-2.5,sLz:-.4,sRz:.4,eL:-.2,eR:-.3}],[.5,{sL:-2.5,sR:-2.9,sLz:-.4,sRz:.4,eL:-.3,eR:-.2}],[1,{sL:-2.8,sR:-2.5,sLz:-.4,sRz:.4,eL:-.2,eR:-.3}]]},
 wave:{dur:1.2,keys:[[.2,{sR:-2.6,sRz:.5,eR:-.6}],[.35,{sR:-2.6,sRz:.8,eR:-.3}],[.5,{sR:-2.6,sRz:.4,eR:-.7}],[.65,{sR:-2.6,sRz:.8,eR:-.3}],[.8,{sR:-2.6,sRz:.5,eR:-.6}]]}};
for(const k in C)compile(C[k]);
M.addClip=(n,c)=>{M.CLIPS[n]=compile(c);};
M.CEL={rayo:'cel_bolt',tifon:'cel_knee',danza:'cel_flip',muro:'cel_chest',fenix:'cel_wings',sombra:'cel_bow'};

/* estirada del portero (paramétrica) */
M.dive=(P,o)=>{const k=clamp(o.k,0,1),e=1-(1-k)*(1-k),peak=clamp(o.ty-1.05,-.7,.85),land=clamp(o.after/.35,0,1);
 P[0]=o.after>0?lerp(peak,-.72,land*land):lerp(0,peak,e);P[2]=o.side*lerp(0,1.48,e);P[1]=.08*e;
 P[23]=P[27]=-2.95*e;P[24]=-.15*e;P[28]=.15*e;P[26]=P[30]=-.08;P[13]=-.35*e;P[16]=.5*e;P[18]=.15*e;P[21]=.7*e;P[14]=-.1*e;P[19]=.2*e;P[11]=-.25*e;P[12]=0;P[7]=0;};
})();
