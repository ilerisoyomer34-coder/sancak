// Kuşam: parça parça giyilen zırh, başlık, sakal. Aynı iskelete bağlı parçalar tek satırda çizilir.
import {lerp} from './core.js';
const N=[.6,.6,.6],AL=[.40,.045,.035],KIR=[.33,.05,.035],MAVI=[.065,.115,.23],YES=[.085,.17,.075],KUM=[.55,.44,.30],SIY=[.10,.095,.09],KAH=[.25,.15,.085];
/** yuva: bas govde kol ayak; z: koruma payı, a: ağırlık payı */
export const PARCA={
 bk_b:{ad:'Yeniçeri börkü',yuva:'bas',z:.03,a:0},
 mg_b:{ad:'Osmanlı miğferi',yuva:'bas',z:.10,a:.03},lm_b:{ad:'Gözlüklü miğfer',yuva:'bas',z:.11,a:.035},pl_b:{ad:'Pullu miğfer',yuva:'bas',z:.09,a:.025},
 lm_g:{ad:'Plakalı zırh',yuva:'govde',z:.20,a:.08},pl_g:{ad:'Pullu zırh',yuva:'govde',z:.23,a:.10},gb_g:{ad:'Kuşaklı kapitone dolama',yuva:'govde',z:.09,a:.0},
 lm_k:{ad:'Plakalı kolçak',yuva:'kol',z:.05,a:.015},pl_k:{ad:'Pullu kolçak',yuva:'kol',z:.06,a:.02},
 lm_a:{ad:'Dizlikli çizme',yuva:'ayak',z:.05,a:.02},pl_a:{ad:'Pullu dizlik',yuva:'ayak',z:.06,a:.025}};
export const KUMAS={al:['Al',AL],kiraz:['Vişne',KIR],mavi:['Lacivert',MAVI],yesil:['Yeşil',YES],kum:['Ham keten',KUM],siyah:['Kara',SIY],kahve:['Toprak',KAH]};
export const SAC={kara:['Kara',[.16,.13,.11]],kumral:['Kumral',[.42,.27,.16]],kir:['Kır',[.62,.58,.53]]};
export const SAKAL={sakal:'Gür sakal',biyik:'Pala bıyık',yok:'Sakalsız'};
export const DON={doru:['Doru',[.225,.090,.040]],al:['Al',[.50,.235,.105]],yagiz:['Yağız',[.070,.062,.060]],kir:['Kır',[.66,.64,.60]]};
export const YUVA=[['bas','Baş'],['govde','Gövde'],['kol','Kol'],['ayak','Ayak']];
/** sınıfların hazır takımları; dizi = olası seçenekler */
export const TAKIM={
 yeniceri:{bas:['bk_b','bk_b','bk_b','mg_b','mg_b','lm_b'],govde:['lm_g','lm_g','lm_g','gb_g','pl_g'],kol:['lm_k','lm_k','pl_k',null],ayak:['lm_a','lm_a','pl_a'],renk:['al','al','al','kiraz','mavi']},
 okcu:{bas:['bk_b','bk_b','mg_b','pl_b'],govde:['gb_g','gb_g','gb_g','lm_g'],kol:['lm_k','lm_k',null],ayak:['lm_a'],renk:['yesil','yesil','kum','kahve']},
 azap:{bas:['mg_b','pl_b','pl_b','lm_b'],govde:['gb_g','gb_g','gb_g','pl_g'],kol:[null,null,'lm_k'],ayak:['lm_a','lm_a','pl_a'],renk:['mavi','siyah','kahve','kum']},
 sipahi:{bas:['mg_b','mg_b','lm_b'],govde:['pl_g','pl_g','lm_g'],kol:['pl_k','pl_k','lm_k'],ayak:['pl_a'],renk:['al','kiraz','siyah','yesil']}};
/** tek parça hazır savaşçılar: [vücut, el modeli] */
export const TEK={aga:['aga','eller_a'],mithril:['mithril',null],mithrilh:['mithril',null]};
/** askerlerin elindeki silah çeşitleri */
export const CESIT={aga:['fatih','fatih','samsir','yatagan'],yeniceri:['fatih','fatih','yatagan','yatagan','samsir','samsir','nacak','karga'],sipahi:['topuz','topuz','nacak','karga','samsir'],okcu:['yay','yay','tatar'],azap:['mizrak','mizrak','harbe','tirpan','tirpan','yaba'],tapinak:['uzunkilic','uzunkilic','uzunkilic','gaga'],sovalye:['cekic','balta','luzern'],muhafiz:['kargi','kargi','kargilik','harbe']};
let R=Math.random; const s=a=>a[R()*a.length|0];
/** asker çeşitliliği kimliğe bağlıdır: çevrimiçi oyunda herkes aynı askeri görür */
export const tohumla=f=>{R=f||Math.random};
/** haçlı kuşamları: hazır parça listeleri */
const BEZ=[.52,.49,.42],HK=[.36,.045,.04],HM=[.10,.13,.20],HS=[.13,.12,.11];
const HACLI={sovalye:()=>[['or_z',N,2],['or_d',N,2],['or_o',N,1],['or_g',s([HK,HM,HS]),2],['or_a',N,2],['or_b',N,2],['or_k',N,1],['or_y',N,1]],
 muhafiz:()=>[['or_o',N,2],['or_g',s([HK,HK,HM,BEZ]),2],['or_a',N,2],['or_e',N,1],['or_k',N,2],['or_y',N,1],...(R()<.65?[['or_b',N,2]]:[])],
 kemankes:()=>[['gb_g',s([BEZ,BEZ,HK]),2],['or_a',N,2],['or_e',N,1],['or_k',N,2],['or_y',N,1]],
 komutan:()=>[['sv_t',N,2]],aga:()=>[['aga',N,2]],mithril:()=>[['mithril',N,2]],mithrilh:()=>[['mithril',N,2]]};
export const hacli=c=>HACLI[c]?.();
export function rasgele(cls){ const t=TAKIM[cls]; if(!t)return null; const g=s(t.govde); return {bas:s(t.bas),govde:g,kol:g==='gb_g'&&cls!=='okcu'?null:s(t.kol),ayak:s(t.ayak),renk:s(t.renk),sakal:(q=>q<.55?'sakal':q<.88?'biyik':'yok')(R()),sac:s(['kara','kara','kumral','kir'])} }
/** kuşam seçimini çizilecek parça listesine çevir: [model, renk, en uzak LOD] */
export function parcalar(k,v=1){ if(k.tek)return[[TEK[k.tek][0],N,2]]; const t=(KUMAS[k.renk]||KUMAS.al)[1].map(c=>c*v),h=(SAC[k.sac]||SAC.kara)[1],L=[]; for(const y of['govde','ayak','kol','bas'])if(k[y])L.push([k[y],t,2]); L.push(['yuzb',N,2]); if(k.sakal==='sakal')L.push(['sakalb',h,1],['biyikb',h,1]); else if(k.sakal==='biyik')L.push(['biyikb',h,1]); return L }
export const MODELLER=[...Object.keys(PARCA),'sv_t',...'zdogabkye'].map(k=>k.length===1?'or_'+k:k).concat('yuzb','sakalb','biyikb');
/** silah seçenekleri: sınıfın varsayılanını değiştirir */
export const SILAH={aga:['fatih','samsir','yatagan','topuz','karga'],mithril:['ejder','kkilic','cekic'],yeniceri:['fatih','yatagan','samsir','topuz','nacak','karga'],sipahi:['topuz','nacak','karga','samsir','fatih'],okcu:['yay','tatar'],azap:['mizrak','harbe','tirpan','yaba']};
export const SAD={ejder:'Ejder baltası',fatih:'Fatih kılıcı',yatagan:'Yatağan',samsir:'Şemşir',topuz:'Topuz',yay:'Türk yayı',mizrak:'Mızrak',nacak:'Altın kakma nacak',karga:'Kargagagası',tatar:'Tatar yayı',harbe:'Harbe',tirpan:'Savaş tırpanı',yaba:'Üç dişli yaba',balta:'Savaş baltası',cekic:'Savaş çekici',luzern:'Kancalı çekiç',kargi:'Teber',kargilik:'Kılıçlı mızrak',uzunkilic:'Uzun kılıç',gaga:'Şövalye çekici',uzunyay:'Uzun yay',arbalet:'Arbalet',kkilic:'Büyük kılıç'};
export const SOZU={ejder:'Ağır ve uzun',kkilic:'Hızlı ve uzun',cekic:'Zırh ezer',fatih:'Dengeli',yatagan:'Çok hızlı',samsir:'Uzun erimli',topuz:'Zırh ezer',yay:'Uzak menzil',mizrak:'Uzun menzil',nacak:'Hızlı ve ağır',karga:'Zırh deler',tatar:'Çabuk çekilir',harbe:'Güçlü saplama',tirpan:'Geniş savurma',yaba:'Üç dişle saplar'};
const SOZ={ejder:{w:'ejder',dmg:{R:60,L:60,U:76,T:42},reach:2.55,spdA:1.16,crush:1.6},kkilic:{w:'kkilic',dmg:{R:52,L:52,U:62,T:50},reach:2.45,spdA:1.02,crush:1.1},cekic:{w:'cekic',dmg:{R:58,L:58,U:72,T:40},reach:2.42,spdA:1.14,crush:2},fatih:{w:'fatih',dmg:{R:41,L:41,U:50,T:38},reach:2.08,spdA:1.02,crush:1},yatagan:{w:'yatagan',dmg:{R:43,L:43,U:44,T:30},reach:1.92,spdA:.90,crush:.9},samsir:{w:'samsir',dmg:{R:40,L:40,U:46,T:40},reach:2.18,spdA:1.0,crush:.95},topuz:{w:'topuz',dmg:{R:46,L:46,U:58,T:26},reach:1.95,spdA:1.12,crush:1.6},nacak:{w:'nacak',dmg:{R:43,L:43,U:55,T:24},reach:1.94,spdA:1.04,crush:1.4},karga:{w:'karga',dmg:{R:47,L:44,U:60,T:22},reach:1.98,spdA:1.14,crush:1.3},tatar:{w:'tatar',spdA:.84,dmg:{R:32,L:32,U:38,T:30,ok:52}},harbe:{w:'harbe',dmg:{R:32,L:32,U:40,T:56},reach:2.84,spdA:1.02},tirpan:{w:'tirpan',dmg:{R:44,L:44,U:50,T:32},reach:2.72,spdA:1.08},yaba:{w:'yaba',dmg:{R:30,L:30,U:36,T:52},reach:2.7,spdA:.95}};
const VAR={aga:{silah:'fatih',kalkan:1},mithril:{silah:'ejder'},yeniceri:{bas:'bk_b',govde:'lm_g',kol:'lm_k',ayak:'lm_a',renk:'al',silah:'fatih',kalkan:1},okcu:{bas:'mg_b',govde:'gb_g',kol:'lm_k',ayak:'lm_a',renk:'yesil',silah:'yay'},azap:{bas:'pl_b',govde:'gb_g',kol:null,ayak:'lm_a',renk:'mavi',silah:'mizrak'},sipahi:{bas:'mg_b',govde:'pl_g',kol:'pl_k',ayak:'pl_a',renk:'al',silah:'topuz',kalkan:1}};
let KAY=null; const oku=()=>{ if(!KAY){KAY={};try{KAY=JSON.parse(localStorage.getItem('sancak.kusam')||'{}')||{}}catch(e){}} return KAY };
export function temiz(cls,k){ const d={sakal:'sakal',sac:'kara',...VAR[cls]},o={}; k=k&&typeof k==='object'?k:{}; if(TEK[cls])return{tek:cls,silah:SILAH[cls].includes(k.silah)?k.silah:d.silah,kalkan:d.kalkan?(k.kalkan===1?1:0):0}; for(const[y]of YUVA)o[y]=k[y]===null&&y!=='govde'&&y!=='ayak'?null:PARCA[k[y]]?.yuva===y?k[y]:d[y]; o.renk=KUMAS[k.renk]?k.renk:d.renk;o.sakal=SAKAL[k.sakal]?k.sakal:d.sakal;o.sac=SAC[k.sac]?k.sac:d.sac;o.silah=SILAH[cls].includes(k.silah)?k.silah:d.silah;o.kalkan=d.kalkan?(k.kalkan===0?0:1):0; return o }
export const kitAl=cls=>temiz(cls,oku()[cls]); export const kitYaz=(cls,k)=>{oku()[cls]=k;try{localStorage.setItem('sancak.kusam',JSON.stringify(KAY))}catch(e){}};
export const atAl=()=>DON[oku().at]?KAY.at:'doru'; export const atYaz=d=>{oku().at=d;try{localStorage.setItem('sancak.kusam',JSON.stringify(KAY))}catch(e){}};
/** sınıf özelliklerini kuşama göre değiştir */
export function ozellik(B,cls,k){ if(k.tek)return{...B,...(SOZ[k.silah]||{}),sh:k.kalkan?'kalkan':undefined,spd:B.spd-(k.kalkan?.02:0)}; let z=0,a=0; for(const[y]of YUVA){const p=PARCA[k[y]];if(p){z+=p.z;a+=p.a}} const s=SOZ[k.silah]||{}; return {...B,...s,sh:k.kalkan?'kalkan':undefined,arm:Math.max(.5,1.12-z*.8-(cls==='sipahi'?.08:0)),spd:1.10-a*.6-(k.kalkan?.01:0)} }
export function koruma(k){ let z=0,a=0; for(const [y] of YUVA){const p=PARCA[k[y]];if(p){z+=p.z;a+=p.a}} return {arm:Math.max(.5,1.02-z),spd:1.08-a} }
