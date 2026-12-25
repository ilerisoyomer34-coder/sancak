// Telefon hız bekçisi: kare süresini ölçer, gerekirse çözünürlüğü ve ayrıntıyı kademe kademe düşürür, yer varsa geri yükseltir.
import {G,SET,saveSet,THREE} from './core.js';
/** p: çözünürlük, ot: çimen, uz: ayrıntı uzaklığı, g: gölge kaç karede bir */
export const KADEME=[{p:1,ot:1,uz:1,g:1},{p:.86,ot:1,uz:1,g:2},{p:.75,ot:.8,uz:.92,g:2},{p:.66,ot:.6,uz:.85,g:2},{p:.58,ot:.4,uz:.78,g:3},{p:.5,ot:.2,uz:.7,g:3},{p:.43,ot:0,uz:.62,g:4}];
const PEN=45;
export class Bekci{
  constructor(uygula){ this.uygula=uygula; this.k=Math.min(Math.max(SET.kd|0,0),KADEME.length-1); this.kilit=0; this.bekle=14; this.sifir() }
  sifir(ara=30){ this.n=0;this.t=0;this.at=ara;this.yavas=0;this.iyi=0 }
  kur(){ G.kd=G.quality&&G.quality.mob?KADEME[this.k]:null; return G.kd?G.kd.p:1 }
  git(k,neden){ k=Math.min(Math.max(k,0),KADEME.length-1); if(k===this.k)return; this.k=k; this.kur(); this.uygula(); this.sifir(12); this.son=performance.now(); this.neden=neden; if(SET.kd!==k&&!this.dene){SET.kd=k;saveSet()} }
  /** menüde ekranın kendi hızını ölç: pil tasarrufunda telefon 30 kareye kilitlenir */
  menu(ms){ if(ms<6||ms>60){this.mn=0;this.mt=0;return} this.mt=(this.mt||0)+ms; if((this.mn=(this.mn||0)+1)>=50){this.otuz=this.mt/this.mn>30;this.mn=0;this.mt=0} }
  /** her karede: ms = iki kare arası süre */
  kare(ms){ if(ms>1500){this.sifir(8);this.agir=0;return} if(ms>220){ if((this.agir=(this.agir||0)+1)>=4){this.agir=0;this.git(this.k+2,'çok yavaş')} return } this.agir=0; if(this.at>0){this.at--;return} this.t+=ms; if(++this.n<PEN)return; const m=this.t/this.n,H=SET.kare===30||this.kilit===2||this.otuz?33.4:16.7; this.n=0;this.t=0; this.ort=m;
    if(m>H*1.22){ this.iyi=0; const s=performance.now();
      if(this.dene&&s-this.son<6000){ this.dene=0; this.bekle=Math.min(this.bekle*2,240); this.git(this.k+1,'geri'); return }
      // düşürmek işe yaramıyorsa ve hız tam 30'da kilitliyse (pil tasarrufu) kaliteyi boşa düşürme
      if(H<20&&Math.abs(m-33.4)<1.6){ if(!this.kilit){this.kilit=1;this.k0=this.k} else if(this.kilit===1&&this.k===KADEME.length-1){ this.kilit=2; this.git(this.k0,'30 kilidi'); return } } else if(this.kilit===1)this.kilit=0;
      if(++this.yavas>=(m>H*1.6?1:2))this.git(this.k+(m>H*2.4?2:1),'yavaş'); return }
    this.yavas=0; if(this.dene&&performance.now()-this.son>6000){this.dene=0;SET.kd=this.k;saveSet()}
    if(this.k>0&&m<H*1.07){ if(++this.iyi*PEN*m/1000>this.bekle){this.dene=1;this.git(this.k-1,'yükselt')} } else this.iyi=0 }
}
/** yükleme ekranı açıkken her modeli, dokuyu ve gölgeyi bir kez çiz: savaşta ilk görünüşte takılma olmaz */
export async function isit(R,ciz){ const sc=G.scene,T=new Set(),K=[]; sc.traverse(o=>{ if(!o.material)return; for(const m of[].concat(o.material)){for(const k in m)if(m[k]&&m[k].isTexture)T.add(m[k]); if(m.uniforms)for(const k in m.uniforms){const v=m.uniforms[k].value;if(v&&v.isTexture)T.add(v)}} });
  let i=0; for(const t of T){ if(t.isRenderTargetTexture||t.isDepthTexture||!t.image)continue; try{R.initTexture(t)}catch(e){} if(++i%6===0)await new Promise(r=>setTimeout(r)) }
  sc.traverse(o=>{ if(!o.isMesh&&!o.isPoints&&!o.isLine)return; const g=o.geometry,q={o,v:o.visible,c:o.count,i:g&&g.isInstancedBufferGeometry?g.instanceCount:-1,b:o.onBeforeRender,s:o.onBeforeShadow}; K.push(q); o.visible=true; if(o.isInstancedMesh&&!o.count)o.count=1; if(q.i===0)g.instanceCount=1; if(o.castShadow){o.onBeforeRender=()=>{};o.onBeforeShadow=()=>{}} });
  R.shadowMap.needsUpdate=true; try{ if(R.compileAsync&&!window.__hizli)await Promise.race([R.compileAsync(sc,G.cam),new Promise(r=>setTimeout(r,9000))]); R.render(sc,G.cam) }catch(e){console.warn(e)}
  for(const q of K){ q.o.visible=q.v; if(q.o.isInstancedMesh)q.o.count=q.c; if(q.i>=0)q.o.geometry.instanceCount=q.i; q.o.onBeforeRender=q.b;q.o.onBeforeShadow=q.s }
  R.shadowMap.needsUpdate=true; ciz() }
