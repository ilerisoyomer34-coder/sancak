// Hareket kalitesi: yumuşak geçiş (atalet), yere basan ayaklar, darbeye yaylanan gövde
import {THREE,G,clamp,lerp,smooth,damp,wrap} from './core.js'; import {J} from './chars.js'; import {bacak} from './units.js';
/** kliplerin gerçek adım boyu (bir döngüde metre) */
export const ADIM={walk:1.17,jog:4.84,sprint:4.35,'polearm-run':2.40,'strafe-left':.58,'strafe-right':.45,'walk-relaxed':1.16,'walk-formal':1.17,'walk-large':.80,'walk-cautious':.74,'walk-injured':.86};
const N=22,SURE={wind:.15,rel:0,rec:0,free:.20,stag:.08,kick:.11,roll:.10,hav:.14,yer:.18,at:.30,set:.22,blk:.0,ney:.3};
/** durum değişince eski pozla yeni poz arasındaki farkı al, kısa sürede erit; böylece hiçbir hareket sıçramaz */
export function atalet(u,Q,dt,yaw,key,T){ const a=u.an; let o=a.at; if(!o){o=a.at={p:new Float32Array(N*4),d:new Float32Array(N*4),w:0,T:.2,k:key,y:yaw,dy:0};o.p.set(Q.subarray(0,N*4));return yaw}
  if(o.sk!==a.fc-1&&o.sk!==undefined&&dt>.11){o.p.set(Q.subarray(0,N*4));o.k=key;o.w=0;o.y=yaw} o.sk=a.fc;
  if(key!==o.k){ o.k=key; if(T>0){ const p=o.p,d=o.d; for(let j=0;j<N;j++){const k=j*4,x=-Q[k],y=-Q[k+1],z=-Q[k+2],w=Q[k+3],X=p[k],Y=p[k+1],Z=p[k+2],S=p[k+3];let a=S*x+X*w+Y*z-Z*y,b=S*y-X*z+Y*w+Z*x,c=S*z+X*y-Y*x+Z*w,e=S*w-X*x-Y*y-Z*z;if(e<0){a=-a;b=-b;c=-c;e=-e}d[k]=a;d[k+1]=b;d[k+2]=c;d[k+3]=e} o.w=1;o.T=T;o.dy=wrap(o.y-yaw) } }
  if(o.w>0){ o.w=Math.max(0,o.w-dt/o.T); const w=o.w*o.w*(3-2*o.w),d=o.d; if(w>.002){for(let j=0;j<N;j++){const k=j*4;let x=d[k]*w,y=d[k+1]*w,z=d[k+2]*w,s=1+(d[k+3]-1)*w;const l=1/Math.sqrt(x*x+y*y+z*z+s*s);x*=l;y*=l;z*=l;s*=l;const X=Q[k],Y=Q[k+1],Z=Q[k+2],S=Q[k+3];Q[k]=s*X+x*S+y*Z-z*Y;Q[k+1]=s*Y-x*Z+y*S+z*X;Q[k+2]=s*Z+x*Y-y*X+z*S;Q[k+3]=s*S-x*X-y*Y-z*Z} yaw=wrap(yaw+o.dy*w)} }
  o.p.set(Q.subarray(0,N*4)); o.y=yaw; return yaw }
export const sureOf=(eski,yeni,tip)=>SURE[tip]??.18;
/** eklem dönüşünü büyüt (adımı uzatmak için) */
export function buyut(Q,j,k){ const i=j*4; let w=Q[i+3],s=w<0?-1:1; const x=Q[i]*s,y=Q[i+1]*s,z=Q[i+2]*s; w*=s; const l=Math.hypot(x,y,z); if(l<1e-4)return; const a=Math.atan2(l,w)*k,q=Math.sin(a)/l; Q[i]=x*q;Q[i+1]=y*q;Q[i+2]=z*q;Q[i+3]=Math.cos(a) }
/* ------------------------------ darbe yayı ------------------------------ */
/** dünya yönünde (dx,dz) itki: gövde o yana savrulur, sonra toparlar */
export function sars(u,dx,dz,g,tw=0){ const a=u.an,s=Math.sin(u.yaw),c=Math.cos(u.yaw),y=a.yy||(a.yy={x:0,z:0,t:0,c:0,vx:0,vz:0,vt:0,vc:0}); y.vx+=(dx*s+dz*c)*g;y.vz-=(dx*c-dz*s)*g;y.vt+=tw*g;y.uy=0 }
export function cok(u,g){ const a=u.an,y=a.yy||(a.yy={x:0,z:0,t:0,c:0,vx:0,vz:0,vt:0,vc:0}); y.vc+=g }
export function yaylan(u,r,dt){ const y=u.an.yy; if(!y)return 0; const n=dt>.03?3:dt>.016?2:1,h=dt/n; for(let i=0;i<n;i++){ for(const[p,v,k,d]of _Y){y[v]+=(-k*y[p]-d*y[v])*h;y[p]+=y[v]*h} } y.x=clamp(y.x,-.62,.62);y.z=clamp(y.z,-.55,.55);y.t=clamp(y.t,-.7,.7);y.c=clamp(y.c,-.04,.30); if(Math.abs(y.x)+Math.abs(y.z)+Math.abs(y.t)>.004){ r.rotL(J.s1,1,0,0,y.x*.30);r.rotL(J.s2,1,0,0,y.x*.35);r.rotL(J.s3,1,0,0,y.x*.30);r.rotL(J.nk,1,0,0,-y.x*.20+y.vx*.012); r.rotL(J.s1,0,0,1,y.z*.32);r.rotL(J.s2,0,0,1,y.z*.34);r.rotL(J.s3,0,0,1,y.z*.26);r.rotL(J.nk,0,0,1,-y.z*.25+y.vz*.010); r.rotL(J.s2,0,1,0,y.t*.5);r.rotL(J.s3,0,1,0,y.t*.5); r.rotL(J.cl,0,0,1,-Math.abs(y.x)*.25);r.rotL(J.cr,0,0,1,Math.abs(y.x)*.25) } return y.c }
const _Y=[['x','vx',95,11],['z','vz',95,11],['t','vt',110,13],['c','vc',130,15]];
/* ------------------------------ ayaklar ------------------------------ */
const _p=new THREE.Vector3(),_n=new THREE.Vector3(),_u=new THREE.Vector3(0,1,0),_t=new THREE.Quaternion(),_q=new THREE.Quaternion();
/** basan ayağı yere sabitle, zemine göre eğ; çömelme payını dizlere ver. Dönen değer 1 ise iskelet yeniden çözülmeli */
export function ayak(A,u,r,rest,Y,dt,cokme){ const a=u.an,X=r.X,W=r.W,T=G.T,s=u.scale,F=a.ay||(a.ay=[{on:0,x:0,z:0,ox:0,oz:0,d:0,q:new THREE.Quaternion(),w:0},{on:0,x:0,z:0,ox:0,oz:0,d:0,q:new THREE.Quaternion(),w:0}]); const yer=Math.abs(T.h(u.x,u.z)-u.y)<.14,v=Math.hypot(u.vx,u.vz); if(dt>.10||a.ayf!==a.fc-1){for(const f of F){f.on=0;f.ox=f.oz=0;f.w=0}} a.ayf=a.fc; let en=0; const L=[[J.tl,J.kl,J.fl,J.bl,F[0]],[J.tr,J.kr,J.fr,J.br,F[1]]];
  for(const[t,k,f,b,o]of L){ const x=X[f*3],z=X[f*3+2],hb=X[b*3+1]-Y-.015*s,ha=X[f*3+1]-Y-.098*s,bas=Math.min(hb,ha)<.032*s; if(o.on){ o.ox=o.x-x;o.oz=o.z-z; if(!bas||Math.hypot(o.ox,o.oz)>.20+Math.min(.24,v*.075))o.on=0 } else { const e=Math.exp(-(v>3?20:13)*dt);o.ox*=e;o.oz*=e; if(bas&&hb<.02*s){if(yer&&v>.6&&u.near<26)G.fx&&G.fx.iz(x+o.ox,z+o.oz,W,f,f===J.fl);o.on=1;o.x=x+o.ox;o.z=z+o.oz;o.q.set(W[f*4],W[f*4+1],W[f*4+2],W[f*4+3])} } o.w=damp(o.w,o.on?1:0,o.on?22:16,dt); o.b=bas; const g=yer?clamp(T.h(x+o.ox,z+o.oz)-u.y,-.38,.38):0; o.d=damp(o.d,g,o.on?26:16,dt) }
  a.po=damp(a.po||0,Math.min(F[0].d,F[1].d,0)-cokme*s-(yer?Math.min(.05,Math.abs(F[0].d-F[1].d)*.12):0),cokme>.01?30:15,dt);
  for(const[t,k,f,b,o]of L){ if(Math.abs(o.ox)+Math.abs(o.oz)<.004&&Math.abs(o.d-a.po)<.006&&o.w<.05)continue; en=1; _p.set(X[f*3]+o.ox,X[f*3+1]+o.d-a.po,X[f*3+2]+o.oz); _q.set(W[f*4],W[f*4+1],W[f*4+2],W[f*4+3]); if(o.w>.02)_q.slerp(o.q,o.w*.85); if(yer&&o.b){T.normal(X[f*3]+o.ox,X[f*3+2]+o.oz,_n,.35);if(_n.y>.6){_t.setFromUnitVectors(_u,_n);_q.premultiply(_t)}} bacak(r,t,k,f,_p,_q.clone(),u.yaw) } return en }

/* ------------------------------ bakış ------------------------------ */
const _h=new THREE.Quaternion(),_k=new THREE.Quaternion(),_e=new THREE.Euler(0,0,0,'YXZ');
/** baş hedefe bakar: gövde nasıl eğilirse eğilsin gözler ileride kalır */
export function bak(u,r,rest,out,o,w){ const W=r.W,Q=r.Q,q=J.hd*4,n=J.nk*4,g=J.s3*4; const y=u.yaw+(u.an.hl||0),p=-clamp((u.pitch||0)*.7,-.7,.6)+.04; _h.setFromEuler(_e.set(p,y,0)); _k.set(W[g],W[g+1],W[g+2],W[g+3]); // göğse göre en çok 75 derece
  const a=_k.angleTo(_h),t=_h.clone();if(a>1.32)t.copy(_k).slerp(_h,1.32/a); const b=_q.set(W[n],W[n+1],W[n+2],W[n+3]).slerp(t,w*.55).clone(),h=_t.set(W[q],W[q+1],W[q+2],W[q+3]).slerp(t,w); const l=_k.invert().multiply(b);Q[n]=l.x;Q[n+1]=l.y;Q[n+2]=l.z;Q[n+3]=l.w; const m=b.invert().multiply(h);Q[q]=m.x;Q[q+1]=m.y;Q[q+2]=m.z;Q[q+3]=m.w; r.kismi(rest,u.scale,out,o,[J.nk,J.hd]) }
