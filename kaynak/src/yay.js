// Yay: gerçek atış hesabı ve nişan duruşu. Ok, artı işaretinin gösterdiği noktaya düşer; eller ve ok aynı çizgidedir.
import {THREE,G,clamp,lerp,smooth,damp,V} from './core.js'; import {J} from './chars.js'; import {kol,basis,POLE} from './units.js';
export const YCEK=7.4;
/** o noktasından T noktasına sp hızıyla atılan okun çıkış yönü (alçak yay); yetişmezse 45 dereceye yakın */
export function atis(o,T,sp,g=YCEK){ const dx=T.x-o.x,dz=T.z-o.z,H=T.y-o.y,D=Math.hypot(dx,dz); if(D<.6)return V(dx,H,dz).normalize(); const s2=sp*sp,q=s2*s2-g*(g*D*D+2*H*s2),t=q>0?(s2-Math.sqrt(q))/(g*D):1,c=1/Math.sqrt(1+t*t); return V(dx/D*c,t*c,dz/D*c) }
const _q=new THREE.Quaternion(),SAG=[J.cr,J.ur,J.lr,J.hr],SOL=[J.cl,J.ul,J.ll,J.hl];
const P3=(X,k,o=V())=>o.set(X[k*3],X[k*3+1],X[k*3+2]);
export function yayKol(A,u,r,rest,yaw,dt){ const a=u.an,T=A.tim(u),X=r.X,W=r.W,s=u.scale,w0=u.st==='wind'||u.st==='rel'?1:u.st==='rec'?1-smooth(.35,1,u.t/T[2]):0; a.yk=damp(a.yk||0,w0,w0>.5?16:9,dt); const w=a.yk; if(w<.03){a.yf=null;return 0}
  const pt=clamp(u.pitch||0,-1.2,1.2),y=u.yaw,F=V(Math.sin(y)*Math.cos(pt),Math.sin(pt),Math.cos(y)*Math.cos(pt)),R=V(-Math.cos(y),0,Math.sin(y)),U=V().crossVectors(R,F); if(U.y<0)U.negate();
  const p=u.st==='wind'?clamp(u.t/T[0],0,1):1,cek=u.st==='wind'?smooth(.30,.95,p):u.st==='rel'||u.st==='rec'?1:0,kac=u.st==='rel'?smooth(0,.5,u.t/T[1]):u.st==='rec'?1:0;
  // çene altı dayanak noktası ve yay eli
  const bas=P3(X,J.hd),om=P3(X,J.ul),L=V(rest[J.ll*3]-rest[J.ul*3],rest[J.ll*3+1]-rest[J.ul*3+1],rest[J.ll*3+2]-rest[J.ul*3+2]).length()*s+V(rest[J.hl*3]-rest[J.ll*3],rest[J.hl*3+1]-rest[J.ll*3+1],rest[J.hl*3+2]-rest[J.ll*3+2]).length()*s;
  const ank=bas.clone().addScaledVector(R,.075*s).addScaledVector(U,-.005*s).addScaledVector(F,.055*s); let grip=ank.clone().addScaledVector(F,.70*s); { const d=grip.clone().sub(om),l=d.length(),mx=(L+.07*s)*.985; if(l>mx){ // kolun yetişeceği yere ok çizgisi üstünde kaydır
      const b=d.dot(F),c=l*l-mx*mx,k=b-Math.sqrt(Math.max(0,b*b-c)); grip.addScaledVector(F,-k) } }
  if(u.st==='wind'){const on=smooth(.02,.30,p);grip.addScaledVector(U,-.20*(1-on)*s).addScaledVector(R,.10*(1-on)*s)} grip.addScaledVector(F,u.st==='rel'?.03*Math.exp(-u.t*16):0);
  const uz=U.clone().addScaledVector(R,.16).normalize(),ql=basis(uz,F,new THREE.Quaternion()),lh=grip.clone().sub(V(.088,-.028,.006).multiplyScalar(s).applyQuaternion(ql));
  // kiriş eli: sadaktan ok al, kirişe tak, çek, bırakınca geri savrul
  const kir=grip.clone().addScaledVector(F,-lerp(.16,.70,cek)*s); if(cek>.98)kir.lerp(ank,.5); if(kac)kir.addScaledVector(F,-.13*kac*s).addScaledVector(R,.12*kac*s).addScaledVector(U,-.02*kac); if(u.st==='wind'&&p<.30){const sd=P3(X,J.s3),q0=_q.set(W[J.s3*4],W[J.s3*4+1],W[J.s3*4+2],W[J.s3*4+3]),k=smooth(.10,.30,p),al=V(-.16,.30,-.10).multiplyScalar(s).applyQuaternion(q0).add(sd);kir.lerp(al,(1-k)*smooth(0,.10,p));if(k>0&&k<1)kir.addScaledVector(R,.16*Math.sin(k*Math.PI)*s)}
  const qr=basis(U.clone().addScaledVector(R,.25),F.clone().negate().addScaledVector(R,.45),new THREE.Quaternion()),rh=kir.clone().sub(V(-.10,-.02,.02).multiplyScalar(s).applyQuaternion(qr));
  const uy=(j,h,q,pole)=>{const k=j[3]*4,h0=P3(X,j[3]),q0=new THREE.Quaternion(W[k],W[k+1],W[k+2],W[k+3]);h0.lerp(h,w);q0.slerp(q,w);POLE.v=pole;kol(r,rest,s,j,new THREE.Quaternion().setFromAxisAngle(V(0,1,0),yaw),h0,q0)};
  uy(SOL,lh,ql,V().addScaledVector(R,-.75).addScaledVector(U,-1).addScaledVector(F,-.1)); uy(SAG,rh,qr,V().addScaledVector(R,.9).addScaledVector(U,lerp(-.5,.22,cek)).addScaledVector(F,-.7)); POLE.v=null; return 1 }
