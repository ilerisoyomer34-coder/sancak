// Yere düşen silah ve kalkanlar. Yakında gerçek beden (Rapier) ile elden kayıp düşer; uzakta ya da motor yoksa hafif hesapla düşer.
// Düşen hiçbir şey zaman dolunca kaybolmaz: yalnız sınır aşılınca görüş dışındaki en eski parça kaldırılır.
import {THREE,G,BUS,V,rnd} from './core.js'; import {geo} from './assets.js';
const q0=()=>new THREE.Quaternion(),_q=q0(),_a=V(),_b=V(),_n=V(),_u=V(0,1,0),EKS=[V(1,0,0),V(0,1,0),V(0,0,1)];
const olcu={};
const kutu=ad=>olcu[ad]||(olcu[ad]=(()=>{const g=geo('chars',ad,1);g.boundingBox||g.computeBoundingBox();const b=g.boundingBox,h=b.getSize(V()).multiplyScalar(.5);return{b,h,c:b.getCenter(V()),k:h.x<=h.y&&h.x<=h.z?0:h.y<=h.z?1:2}})());
export class Yerde{
  constructor(){ const M=!!G.quality.mob; this.L=[];this.mx=M?80:Math.min(300,100+G.quality.army);this.md=M?14:44;this.M=M }
  /** kutunun aşağı doğru uzanımı */
  alt(s){ const h=s.k.h;let r=0;for(let i=0;i<3;i++)r+=Math.abs(_a.copy(EKS[i]).applyQuaternion(s.q).y)*h.getComponent(i)*s.s;return r }
  yaz(s){ _a.copy(s.k.c).multiplyScalar(s.s).applyQuaternion(s.q);s.M.compose(_b.copy(s.m).sub(_a),s.q,_n.setScalar(s.s)) }
  /** silahı bırak. o.el: tutan beden parçası, o.t: elden kayma süresi, o.kal: elde kalır */
  dus(ad,M,v,o={}){ this.yer(); const p=V(),q=q0(),sc=V();M.decompose(p,q,sc); const k=kutu(ad),s={ad,k,s:sc.x,M:M.clone(),q,m:_a.copy(k.c).multiplyScalar(sc.x).applyQuaternion(q).add(p).clone(),v:V(v.x,v.y,v.z),w:V(rnd(-5,5),rnd(-3,3),rnd(-5,5)),y:0,d:false,dg:0,rb:null,j:null}; this.L.push(s);
    const F=G.fiz; if(F&&!o.uzak){ if(this.say()>=this.md){const e=this.L.find(e=>e.rb&&!e.j&&e.y>1.5&&(e.hz||0)<1.2);if(e)this.dur(e)} if(this.say()<this.md){try{s.rb=F.silahBeden(ad,p,q,sc.x,v,k);if(o.el){s.j=F.tuttur(o.el,s.rb,p,q);s.o=o.o;s.jt=o.kal?1e9:o.t||0;s.rb.setAngvel({x:0,y:0,z:0},true)}}catch(e){s.rb=null;s.j=null}} } return s }
  say(){ let n=0;for(const s of this.L)if(s.rb)n++;return n }
  /** gerçek beden → durgun ağ */
  dur(s){ this.birakEl(s);if(s.rb){G.fiz.w.removeRigidBody(s.rb);s.rb=null} s.d=true }
  /** dik duran uzun silah devrilir */
  yatir(s){ const h=s.k.h,u=h.x>=h.y&&h.x>=h.z?0:h.y>=h.z?1:2;this.zemin(s);const e=Math.abs(_a.copy(EKS[u]).applyQuaternion(s.q).dot(s.zn)); if(e>.3||s.m.y-this.alt(s)>s.zy+.45){s.d=false;s.v.set(0,0,0);s.w.set(0,0,0);s.dg=e>.3?1:0;s.y=2;s.yv=1} }
  birakEl(s){ if(s.j&&G.fiz){try{G.fiz.w.removeImpulseJoint(s.j,true)}catch(e){}} s.j=null;s.o=null }
  /** yıkılan beden motordan kalkınca bağ da kalkar */
  bagKop(o){ for(const s of this.L)if(s.o===o){s.j=null;s.o=null} }
  /** sınır doluysa yer aç: önce arkada ve uzakta kalanlar */
  yer(){ while(this.L.length>=this.mx){ const c=G.cam,f=c.getWorldDirection(V());let bi=-1,bs=-1; for(let i=0;i<this.L.length;i++){const s=this.L[i],dx=s.m.x-c.position.x,dz=s.m.z-c.position.z,d=Math.hypot(dx,dz),ark=dx*f.x+dz*f.z<d*.45;const p=d+(ark?60:0)+s.y*.25+(s.d?20:0);if(p>bs){bs=p;bi=i}} const s=this.L[bi];if(s.rb)this.dur(s);this.L.splice(bi,1) } }
  zemin(s){ const T=G.world.T,x=s.m.x,z=s.m.z,h=T.h(x,z);s.zy=G.world.ground(x,s.m.y,z,.35);if(s.zy-h>.12)s.zn=_u.clone();else s.zn=V(T.h(x-.3,z)-T.h(x+.3,z),.6,T.h(x,z-.3)-T.h(x,z+.3)).normalize() }
  hafif(s,dt){ s.v.y-=14.5*dt; s.m.addScaledVector(s.v,dt); const w=s.w.length(); if(w>.01){_q.setFromAxisAngle(_n.copy(s.w).multiplyScalar(1/w),w*dt);s.q.premultiply(_q).normalize()} if(!s.zn||(s.zt=(s.zt||0)-dt)<=0){this.zemin(s);s.zt=.12}
    const r=this.alt(s); if(s.m.y-r<=s.zy){ s.m.y=s.zy+r; if(s.v.y<-2.2&&!s.ses){s.ses=1;BUS.emit('silahdustu',s.m,s)} s.v.y=s.v.y<-1.4?-s.v.y*.24:0;const f=Math.exp(-7*dt);s.v.x*=.72*f;s.v.z*=.72*f;s.w.multiplyScalar(.45);s.dg=1 }
    if(s.dg){ const a=_a.copy(EKS[s.k.k]).applyQuaternion(s.q);if(a.dot(s.zn)<0)a.negate();const ac=Math.acos(Math.min(1,a.dot(s.zn)));_q.setFromUnitVectors(a,s.zn);const k=1-Math.exp(-(s.yv?3.2+s.y*1.4:11)*dt);s.q.premultiply(q0().slerp(_q,k)).normalize(); if(ac<.02&&Math.hypot(s.v.x,s.v.z)<.12&&s.v.y>=0){s.m.y=s.zy+this.alt(s)*.92;s.d=true} }
    if(s.y>6){this.zemin(s);s.m.y=s.zy+this.alt(s)*.92;s.d=true} this.yaz(s) }
  adim(dt){ for(const s of this.L){ if(s.d)continue; s.y+=dt; if(!s.rb){this.hafif(s,dt);continue} if(s.j&&(s.jt-=dt)<=0)this.birakEl(s); const t=s.rb.translation(),q=s.rb.rotation();s.q.set(q.x,q.y,q.z,q.w);s.M.compose(_b.set(t.x,t.y,t.z),s.q,_n.setScalar(s.s));s.m.copy(s.k.c).multiplyScalar(s.s).applyQuaternion(s.q).add(_b); const v=s.rb.linvel(),h=Math.hypot(v.x,v.y,v.z); if(!s.j&&(s.hz||0)>2.2&&h<s.hz*.55&&!s.ses){s.ses=1;BUS.emit('silahdustu',s.m,s)} s.hz=h; s.dz=h<.08&&!s.j?(s.dz||0)+dt:0; if(s.rb.isSleeping()&&!s.o||s.dz>.6||s.y>14){this.dur(s);this.yatir(s);continue} if(t.y<-60||!(h<90)){G.fiz.w.removeRigidBody(s.rb);s.rb=null;s.j=null;this.zemin(s);s.m.y=s.zy+this.alt(s);s.d=true;this.yaz(s)} } }
  /** patlama yerdeki silahları da savurur */
  patla(p,r,g){ for(const s of this.L){ const dx=s.m.x-p.x,dy=s.m.y-p.y+.5,dz=s.m.z-p.z,d=Math.hypot(dx,dy,dz);if(d>=r)continue; const k=(1-d/r)*g*1.1/Math.max(.4,d),v={x:dx*k,y:(dy+.6)*k,z:dz*k},w={x:rnd(-9,9),y:rnd(-9,9),z:rnd(-9,9)};s.y=0;s.ses=0;s.dz=0; if(s.rb){s.rb.setLinvel(v,true);s.rb.setAngvel(w,true)}else{s.d=false;s.dg=0;s.zn=null;s.v.set(v.x,v.y,v.z);s.w.set(w.x,w.y,w.z); if(G.fiz&&this.say()<this.md){_b.setFromMatrixPosition(s.M);try{s.rb=G.fiz.silahBeden(s.ad,_b,s.q,s.s,v,s.k)}catch(e){s.rb=null}}} } }
  ciz(at){ const c=G.cam.position,f=G.cam.getWorldDirection(_a),fx=f.x,fz=f.z,fy=f.y,y0=this.M?7:14,y1=this.M?48:120; for(const s of this.L){const e=s.M.elements,dx=e[12]-c.x,dy=e[13]-c.y,dz=e[14]-c.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d>y1||dx*fx+dy*fy+dz*fz<-2.5)continue;at.add(s.ad,d<y0?0:1,s.M)} }
}
