// Arbalet: omuzda nişan, elde taşıma, üzengiye basıp kirişi germe. Duruş yöne göre hesaplanır, eller tutuş noktalarına götürülür.
import {THREE,G,clamp,lerp,smooth,damp,V} from './core.js'; import {J} from './chars.js'; import {kol,bacak,basis,POLE} from './units.js';
const _f=V(),_r=V(),_u=V(0,1,0),_p=V(),_d=V(),_t=V(),_x=V(),_q=new THREE.Quaternion(),_m=new THREE.Matrix4(),_s=V(),_L=V();
const SAG=[J.cr,J.ur,J.lr,J.hr],SOL=[J.cl,J.ul,J.ll,J.hl];
/** 0..1 doldurma zamanı: indir, ger, oku koy, kaldır */
export const dolum=(u,T)=>u.st==='rec'?clamp(u.t/T[2],0,1):-1;
export const egil=(u,T)=>{const k=dolum(u,T);return k<0?0:smooth(.04,.20,k)*(1-smooth(.56,.74,k))};
export function arbalet(A,u,r,rest,Y,yaw,dt){ const a=u.an,T=A.tim(u),X=r.X,s=u.scale,ya=u.yaw,pt=clamp(u.pitch||0,-1,1),k=dolum(u,T); _f.set(Math.sin(ya)*Math.cos(pt),Math.sin(pt),Math.cos(ya)*Math.cos(pt)); const fx=Math.sin(ya),fz=Math.cos(ya); _r.set(-fz,0,fx);
  const S=a.ab||(a.ab={p:V(.16,1.05,.30),d:V(-.5,.2,.8),n:V(0,1,0),g:0}); const nis=u.st==='wind'||u.st==='rel',om=J.ur*3; let hiz=11,g=0;
  if(nis){ // omuz: dipçik omuz çukurunda
    _p.set(X[om]-u.x,X[om+1]-Y+.015*s,X[om+2]-u.z); _t.set(_p.x*_r.x+_p.z*_r.z-.045*s,_p.y,_p.x*fx+_p.z*fz); const gt=u.st==='rel'?.045*Math.exp(-u.t*18):0; _t.y+=Math.sin(pt)*.30*s;_t.z+=(Math.cos(pt)*.30+.03-gt)*s; _d.set(-.02,Math.sin(pt),Math.cos(pt)); _x.set(0,1,0); hiz=14 }
  else if(k>=0){ const in_=smooth(.03,.18,k)*(1-smooth(.62,.80,k)); g=smooth(.24,.54,k)*(1-smooth(.56,.60,k)); // yere dayalı ↔ önde yatay
    _t.set(lerp(.10,.03,in_),lerp(1.12,.585,in_)*s,lerp(.30,.40,in_)*s); _d.set(lerp(-.55,.0,in_),lerp(.10,-1,in_),lerp(.82,.10,in_)); _x.set(0,lerp(1,.08,in_),lerp(0,1,in_)); hiz=9 }
  else { const kos=smooth(2.5,5,Math.hypot(u.vx,u.vz)),b=Math.sin((a.st||0)*Math.PI*4)*.02*kos; _t.set(.15,(1.02+b)*s,(.27)*s); _d.set(-.62,lerp(.22,.42,kos),.75); _x.set(0,1,.1); hiz=8 }
  const w=1-Math.exp(-hiz*dt); S.p.lerp(_t,w);S.d.lerp(_d.normalize(),w).normalize();S.n.lerp(_x.normalize(),w).normalize();S.g=damp(S.g,g,16,dt);
  const W=(v,o)=>o.set(_r.x*v.x+fx*v.z,v.y,_r.z*v.x+fz*v.z); const P=W(S.p,V()).add(_t.set(u.x,Y,u.z)),Z=W(S.d,V()),N=W(S.n,V()); N.addScaledVector(Z,-N.dot(Z)).normalize(); const XX=V().crossVectors(N,Z); _q.setFromRotationMatrix(_m.makeBasis(XX,N,Z)); _s.setScalar(s); a.abM=(a.abM||new THREE.Matrix4()).compose(P,_q,_s);
  // XX: silahın +x ekseni (askerin solu)
  const yq=new THREE.Quaternion().setFromAxisAngle(V(0,1,0),yaw); const el=(n,h,z,x,sg,pole)=>{const q=basis(z,x,new THREE.Quaternion()),H=h.clone().sub(V(-.088*sg,-.028,.006).multiplyScalar(s).applyQuaternion(q));POLE.v=pole;kol(r,rest,s,n,yq,H,q)}; const nok=(x,y,z)=>V(x,y,z).applyMatrix4(a.abM); const sag=_r;
  const cek=S.g,ger=k>=0&&k<.62&&k>.12; // kirişi iki elle çek
  const ay=k>=0?smooth(.06,.18,k)*(1-smooth(.58,.70,k)):0; if(ay>.02){const h=V().fromArray(X,J.fl*3),y0=h.y;h.lerp(nok(0,0,.40),ay);h.y=lerp(y0,Y+.115*s,ay)+.05*Math.sin(ay*Math.PI);bacak(r,J.tl,J.kl,J.fl,h,null,ya)}
  if(ger){ const z=lerp(.30,.08,cek),e=smooth(.12,.22,k)*(1-smooth(.56,.62,k)); const yan=XX.clone(); el(SAG,nok(-.075,.05,z).lerp(nok(0,-.03,-.03),1-e),yan.clone().multiplyScalar(-1),Z.clone().multiplyScalar(-1).addScaledVector(N,.3),1,V(sag.x,.1,sag.z)); el(SOL,nok(.075,.05,z).lerp(nok(0,-.035,.22),1-e),yan,Z.clone().addScaledVector(N,-.3),-1,V(-sag.x,.1,-sag.z)) }
  else { const ok=k>=.62&&k<.86?Math.sin((k-.62)/.24*Math.PI):0; el(SAG,nok(0,-.022,-.035).lerp(nok(-.01,.06,.18),ok),Z.clone().addScaledVector(N,-.25),N.clone().multiplyScalar(-.75).addScaledVector(XX,-.75),1,V(sag.x*.9-fx*.35,-.75,sag.z*.9-fz*.35)); el(SOL,nok(0,-.030,.235),Z.clone(),N.clone().multiplyScalar(.85).addScaledVector(XX,-.55),-1,V(-sag.x*.55,-1.1,-sag.z*.55)) }
  POLE.v=null; a.abB=nis&&u.st==='wind'||k<0&&u.ammo>0||k>.78; return 1 }
