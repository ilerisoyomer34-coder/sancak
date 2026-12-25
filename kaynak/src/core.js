// Ortak durum, kalite ayarları, matematik yardımcıları
import * as THREE from 'three';
export {THREE};
export const isTouch = (navigator.maxTouchPoints>0 && matchMedia('(pointer:coarse)').matches);
export const G = { t:0, dt:0, quality:null, units:[], player:null, scene:null, cam:null, renderer:null, map:null, mode:null, paused:true, state:'menu', set:null };
export const QUALITY = {
  /* telefon yolu: ayrı doku ve model paketi (tm, *_m), pişirilmiş zemin, ucuz ışık, seyrek gölge */
  dusuk:  {ad:isTouch?'Akıcı (önerilen)':'Düşük', mob:1, pr:1.4, shadow:1024, shR:24, grass:2600, gR:20, blades:6, army:44, corpses:20, post:false, ao:false, lod:[6,17], tree0:13, tree1:46, treeD:.55, tex:512, aniso:2, treeSh:false, far:2048, ik:12},
  orta:   {ad:'Orta',   pr:1,  shadow:2048, shR:42, grass:13000,gR:34, blades:9, army:80, corpses:40, post:true,  ao:false, lod:[11,34],tree0:26, tree1:85, treeD:.8, tex:1024,aniso:4, treeSh:true, far:2048},
  yuksek: {ad:'Yüksek', pr:1.25,shadow:4096,shR:55, grass:26000,gR:44, blades:11, army:120,corpses:64, post:true,  ao:true,  lod:[15,45],tree0:38, tree1:120,treeD:1, tex:1024,aniso:8, treeSh:true, far:4096},
  ultra:  {ad:'Ultra',  pr:2,  shadow:4096, shR:60, grass:46000,gR:56, blades:12, army:200,corpses:90, post:true,  ao:true,  lod:[20,60],tree0:55, tree1:160,treeD:1.2,tex:1024,aniso:16,treeSh:true, far:4096},
};
const DEF={kalite:isTouch?'dusuk':'yuksek', ordu:0, kamera:3, dovus:'yon', hassas:1, ses:.8, muzik:.45, kan:1, zorluk:1, fov:70, ters:false, ad:'Yeniçeri', kare:60, kd:1, sr:0, yan:false};
export const SET=Object.assign({},DEF); try{Object.assign(SET,JSON.parse(localStorage.getItem('sancak.ayar')||'{}'))}catch(e){}
// eski kayıtlar: telefonda yeni akıcı ayara geç
if(SET.sr<2){if(isTouch){SET.kalite='dusuk';SET.ordu=0}SET.sr=2}
export const saveSet=()=>{try{localStorage.setItem('sancak.ayar',JSON.stringify(SET))}catch(e){}};
G.set=SET;
export const clamp=(x,a,b)=>x<a?a:x>b?b:x, lerp=(a,b,t)=>a+(b-a)*t, smooth=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)}, damp=(a,b,k,dt)=>lerp(a,b,1-Math.exp(-k*dt));
export const wrap=a=>{a=(a+Math.PI)%(2*Math.PI);if(a<0)a+=2*Math.PI;return a-Math.PI}, dampA=(a,b,k,dt)=>a+wrap(b-a)*(1-Math.exp(-k*dt)), TAU=Math.PI*2;
export function RNG(s){return()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
export const rnd=(a=1,b)=>b===undefined?Math.random()*a:a+Math.random()*(b-a), pick=a=>a[Math.random()*a.length|0];
// değer gürültüsü
const PERM=new Uint8Array(512);{const r=RNG(91);const p=[...Array(256).keys()];for(let i=255;i>0;i--){const j=r()*(i+1)|0;[p[i],p[j]]=[p[j],p[i]]}for(let i=0;i<512;i++)PERM[i]=p[i&255]}
const GX=new Float32Array(256),GY=new Float32Array(256);for(let i=0;i<256;i++){GX[i]=Math.cos(i/256*TAU);GY[i]=Math.sin(i/256*TAU)}
export function noise(x,y){const X=Math.floor(x),Y=Math.floor(y),fx=x-X,fy=y-Y,u=fx*fx*fx*(fx*(fx*6-15)+10),v=fy*fy*fy*(fy*(fy*6-15)+10),a=X&255,b=Y&255;const h=(i,j)=>PERM[PERM[(a+i)&255]+((b+j)&255)];const d=(i,j)=>{const k=h(i,j);return GX[k]*(fx-i)+GY[k]*(fy-j)};return lerp(lerp(d(0,0),d(1,0),u),lerp(d(0,1),d(1,1),u),v)*1.5}
export function fbm(x,y,o=4,l=2.03,g=.5){let s=0,a=1,n=0;for(let i=0;i<o;i++){s+=a*noise(x,y);n+=a;a*=g;const t=x*l+13.7;y=y*l+7.1;x=t}return s/n}
export function ridge(x,y,o=5){let s=0,a=.5,p=1;for(let i=0;i<o;i++){let n=1-Math.abs(noise(x,y));n*=n;s+=n*a*p;p=n;a*=.5;x=x*2.07+3.1;y=y*2.07+9.2}return s}
export const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export class Emitter{constructor(){this.m={}}on(k,f){(this.m[k]||=[]).push(f);return this}emit(k,...a){(this.m[k]||[]).forEach(f=>f(...a))}}
export const BUS=new Emitter();
