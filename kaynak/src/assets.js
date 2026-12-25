// Varlık yükleme: paketlenmiş geometri, animasyon ve dokular
import {THREE,G,QUALITY,SET} from './core.js';
export const A={index:null,bins:{},tex:{},img:{}}; const BASE='a/';
let total=0,done=0,cb=()=>{}; export const onProgress=f=>cb=f; const tick=n=>{done+=n;cb(Math.min(1,done/Math.max(total,1)))};
async function bin(name,size){const r=await fetch(BASE+name); if(!r.ok) throw new Error(name+' yüklenemedi ('+r.status+')'); const rd=r.body&&r.body.getReader?r.body.getReader():null; if(!rd){const b=await r.arrayBuffer();tick(size);return b} const parts=[];let n=0;for(;;){const{done:d,value}=await rd.read();if(d)break;parts.push(value);n+=value.length;tick(value.length)}const o=new Uint8Array(n);let k=0;for(const p of parts){o.set(p,k);k+=p.length}return o.buffer}
/* geometri ve ışık verileri base64 JSON olarak tutulur; böylece herkese açık bağlantıda da yüklenir */
export const decode64=async(n,s)=>{const t=new TextDecoder().decode(await bin(n+'.json',s)),i=t.indexOf('"b":"')+5,j=t.lastIndexOf('"'),b=atob(t.slice(i,j)),o=new Uint8Array(b.length);for(let k=0;k<b.length;k++)o[k]=b.charCodeAt(k);return o.buffer};
export async function loadCore(){ const M=A.mob=!!(G.quality&&G.quality.mob),e=M?'_m':''; const idx=await (await fetch(BASE+'index'+e+'.json')).json(); A.index=idx; total=idx.sizes.core;done=0; await Promise.all([['chars',e],['world',e],['anim','']].map(async([n,x])=>{A.bins[n]=await decode64(n+x,0)})); }
/** kalite yolu değişince (telefon <-> bilgisayar paketi) her şeyi bırak */
export const temizle=()=>{ for(const p of tc.values())p.then(t=>t.dispose()).catch(()=>{}); tc.clear();cache.clear(); for(const g of gc.values())g.dispose(); gc.clear(); A.index=null;A.bins={} };
const cache=new Map(); const TL=new THREE.TextureLoader();
export function image(n){ if(!cache.has(n)) cache.set(n,new Promise((ok,no)=>{const i=new Image();i.onload=()=>{tick(A.index.sizes.t[n]||6e4);ok(i)};i.onerror=()=>no(new Error('doku: '+n));i.decoding='async';i.src=BASE+(A.mob?'tm/':'t/')+n+'.webp'})); return cache.get(n)}
const tc=new Map();
const kur=(t,srgb,repeat,aniso)=>{ t.colorSpace=srgb?THREE.SRGBColorSpace:THREE.NoColorSpace; t.flipY=false; if(repeat)t.wrapS=t.wrapT=THREE.RepeatWrapping; t.anisotropy=aniso||G.quality.aniso; t.generateMipmaps=true; t.minFilter=THREE.LinearMipmapLinearFilter; t.needsUpdate=true; t.userData.kal=1; return t };
/** telefonda: resmi arka planda çöz, ekran kartına geçince belleği bırak */
async function bitmap(n){ try{ const r=await fetch(BASE+'tm/'+n+'.webp'); if(!r.ok)return null; const b=await createImageBitmap(await r.blob(),{premultiplyAlpha:'none',colorSpaceConversion:'none'}); tick(A.index.sizes.t[n]||6e4); return b }catch(e){return null} }
export async function tex(n,{srgb=false,repeat=false,aniso,size}={}){ const key=n+srgb+repeat; if(tc.has(key)) return tc.get(key); const p=(async()=>{ if(A.mob&&window.createImageBitmap){ const b=await bitmap(n); if(b){const t=new THREE.Texture(b);kur(t,srgb,repeat,aniso);t.userData.wh=[b.width,b.height];t.onUpdate=()=>{t.onUpdate=null;b.close&&b.close()};return t} } const im=await image(n); let src=im; const mx=size||G.quality.tex*2; if(im.width>mx){const c=document.createElement('canvas');c.width=mx;c.height=Math.round(im.height*mx/im.width);c.getContext('2d').drawImage(im,0,0,c.width,c.height);src=c} return kur(new THREE.Texture(src),srgb,repeat,aniso)})(); tc.set(key,p); return p}
export const plan=(names)=>{total+=names.reduce((s,n)=>s+(cache.has(n)?0:(A.index.sizes.t[n]||6e4)),0)};
const gc=new Map();
export function geo(pack,name,lod=0){ const k=pack+name+lod; if(gc.has(k)) return gc.get(k); const m=A.index[pack][name]; if(!m) throw new Error('geometri yok: '+name); const L=m.lods[Math.min(lod,m.lods.length-1)],B=A.bins[pack]; const g=new THREE.BufferGeometry();
  const pq=new Int16Array(B,L.p,L.n*4),nq=new Int8Array(B,L.nr,L.n*4),uq=new Uint16Array(B,L.u,L.n*2); const p=new Float32Array(L.n*3),u=new Float32Array(L.n*2),n=new Int8Array(L.n*4);n.set(nq); const s=m.ext/65535;
  for(let i=0;i<L.n;i++){for(let c=0;c<3;c++)p[i*3+c]=(pq[i*4+c]+32768)*s+m.lo[c];u[i*2]=uq[i*2]/65535*(m.uhi[0]-m.ulo[0])+m.ulo[0];u[i*2+1]=uq[i*2+1]/65535*(m.uhi[1]-m.ulo[1])+m.ulo[1]}
  g.setAttribute('position',new THREE.BufferAttribute(p,3)); g.setAttribute('normal',new THREE.BufferAttribute(n,4,true)); g.setAttribute('uv',new THREE.BufferAttribute(u,2)); if(L.j!==undefined){g.setAttribute('skinIndex',new THREE.BufferAttribute(new Uint8Array(B,L.j,L.n*4).slice(),4));g.setAttribute('skinWeight',new THREE.BufferAttribute(new Uint8Array(B,L.w,L.n*4).slice(),4,true))}
  g.setIndex(new THREE.BufferAttribute(L.s?new Uint16Array(B,L.ix,L.i).slice():new Uint32Array(B,L.ix,L.i).slice(),1)); g.computeBoundingSphere(); g.computeBoundingBox(); g.userData.meta=m.meta; g.userData.kal=1; gc.set(k,g); return g}
export const has=(pack,name)=>!!A.index[pack][name];
export const names=(pack,pre)=>Object.keys(A.index[pack]).filter(n=>n.startsWith(pre));
/* ---- Dışarıdan (ör. Sketchfab'den indirilen) GLB takma noktası: Models.replace('kale_kapisi', geometry, material) ---- */
export const Models={over:{},replace(n,g,m){this.over[n]={g,m}}};
