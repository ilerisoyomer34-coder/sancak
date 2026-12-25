// Ekran yönü: uygulama dik kilitliyse oyunun tamamı yan çevrilir (dokunma ve yerleşim de birlikte döner)
import {SET,saveSet,isTouch} from './core.js';
export const YON={yan:false};
export const EN=()=>YON.yan?innerHeight:innerWidth, BOY=()=>YON.yan?innerWidth:innerHeight;
/** olayın oyun içindeki konumu */
export const XY=e=>YON.yan?[e.clientY,innerWidth-e.clientX]:[e.clientX,e.clientY];
const kurallar=[]; let hazir=false,yazi=false;
function tara(){ if(hazir)return; for(const s of document.styleSheets){ let R; try{R=s.cssRules}catch(e){continue} for(const r of R)if(r.type===4&&/max-(width|height)/.test(r.media.mediaText))kurallar.push([r,r.media.mediaText]) } hazir=kurallar.length>0 }
export function yonKur(){ const dik=innerHeight>innerWidth,y=isTouch&&!!SET.yan&&dik&&!yazi,b=document.body; YON.yan=y; b.classList.toggle('yan',y); b.classList.toggle('dik',isTouch&&dik&&!y); b.style.width=y?innerHeight+'px':'';b.style.height=y?innerWidth+'px':'';b.style.transform=y?`translateX(${innerWidth}px) rotate(90deg)`:'';
  if(y)tara(); if(y||kurallar.length)for(const[r,t]of kurallar){ let m=t; if(y){const w=/max-width:\s*(\d+)px/.exec(t),h=/max-height:\s*(\d+)px/.exec(t);m=(!w||EN()<=+w[1])&&(!h||BOY()<=+h[1])?'all':'not all'} if(r.media.mediaText!==m)r.media.mediaText=m } }
/** yatay / dik düğmesi: önce telefonun kendisini döndürmeyi dene, olmazsa oyunu çevir */
export async function yonDegis(yatay){ SET.yan=yatay;saveSet(); if(yatay){ try{ if(!document.fullscreenElement&&document.documentElement.requestFullscreen)await document.documentElement.requestFullscreen({navigationUI:'hide'}); if(screen.orientation&&screen.orientation.lock)await screen.orientation.lock('landscape') }catch(e){} } else { try{screen.orientation&&screen.orientation.unlock&&screen.orientation.unlock()}catch(e){} } dispatchEvent(new Event('resize')) }
addEventListener('resize',yonKur,true); yonKur();
// yazı yazarken klavye dik açılır: o sırada çevirme
document.addEventListener('focusin',e=>{if(e.target.matches&&e.target.matches('input[type=text]')){yazi=true;if(YON.yan)dispatchEvent(new Event('resize'))}}); document.addEventListener('focusout',()=>{if(yazi){yazi=false;setTimeout(()=>dispatchEvent(new Event('resize')),150)}});
