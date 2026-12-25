// Tüm yüzey malzemeleri: uzak gölge, yükseklik sisi, rüzgâr
import {THREE,G} from './core.js'; import {tex} from './assets.js';
export const mob=()=>!!(G.quality&&G.quality.mob);
/** telefonda metal olmayan yüzeyler ucuz (Lambert) ışıkla çizilir */
export const mat=(o,metal=false)=>{ if(!mob()||metal)return new THREE.MeshStandardMaterial(o); const q={...o}; delete q.roughness;delete q.metalness;delete q.roughnessMap;delete q.metalnessMap; return new THREE.MeshLambertMaterial(q) };
export const U={ uTime:{value:0}, uFS:{value:null}, uFSM:{value:new THREE.Matrix4()}, uFSO:{value:0}, uSunDir:{value:new THREE.Vector3(0,1,0)}, uSunCol:{value:new THREE.Color(1,1,1)}, uFogCol:{value:new THREE.Color(.6,.7,.8)}, uFogSun:{value:new THREE.Color(1,.8,.6)}, uFog:{value:new THREE.Vector4(.0016,.02,20,0)}, uWind:{value:new THREE.Vector4(.8,.3,1,0)}, uCam:{value:new THREE.Vector3()}, uNearR:{value:50}, uSnow:{value:0} };
const FOG_PARS=`
#ifdef USE_FOG
 uniform vec3 uFogCol,uFogSun,uSunDir,uCam; uniform vec4 uFog; varying vec3 vWP;
 vec3 aerial(vec3 col,vec3 wp){ vec3 d=wp-uCam; float L=length(d); vec3 r=d/max(L,.001); float k=uFog.y; float hh=exp(-max(uCam.y-uFog.z,0.)*k); float q=r.y*k; float f=abs(q)>1e-5?(1.-exp(-min(L*q,40.)))/q:L; float a=1.-exp(-max(f,0.)*uFog.x*hh); float s=pow(max(dot(r,uSunDir),0.),7.); vec3 fc=mix(uFogCol,uFogSun,s*.75); return mix(col,fc,clamp(a,0.,1.)); }
#endif
`;
THREE.ShaderChunk.fog_pars_vertex=`
#ifdef USE_FOG
 varying vec3 vWP;
#endif
`; THREE.ShaderChunk.fog_vertex=`
#ifdef USE_FOG
 vec4 wpF=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 wpF=instanceMatrix*wpF;
 #endif
 vWP=(modelMatrix*wpF).xyz;
#endif
`; THREE.ShaderChunk.fog_pars_fragment=FOG_PARS; THREE.ShaderChunk.fog_fragment=`
#ifdef USE_FOG
 gl_FragColor.rgb=aerial(gl_FragColor.rgb,vWP);
#endif
`;
// uzak (sabit) gölge haritası
const FS=`
#ifdef USE_FOG
#ifdef MOB
uniform highp sampler2DShadow uFS; uniform mat4 uFSM; uniform float uFSO,uNearR;
float farShadow(){ if(uFSO<.5) return 1.; vec3 p=(uFSM*vec4(vWP,1.)).xyz*.5+.5; if(p.z>1.||p.x<.002||p.x>.998||p.y<.002||p.y>.998) return 1.; return texture(uFS,vec3(p.xy,p.z-.0009)); }
#else
uniform highp sampler2D uFS; uniform mat4 uFSM; uniform float uFSO,uNearR;
float farShadow(){ if(uFSO<.5) return 1.; vec4 c=uFSM*vec4(vWP,1.); vec3 p=c.xyz*.5+.5; if(p.x<.002||p.x>.998||p.y<.002||p.y>.998||p.z>1.) return 1.; vec2 ts=1./vec2(textureSize(uFS,0)); float s=0.; vec2 q=p.xy/ts-.5; vec2 f=fract(q); vec2 b=(floor(q)+.5)*ts; float z=p.z-.0016;
 float a0=step(z,texture2D(uFS,b).r),a1=step(z,texture2D(uFS,b+vec2(ts.x,0.)).r),a2=step(z,texture2D(uFS,b+vec2(0.,ts.y)).r),a3=step(z,texture2D(uFS,b+ts).r); s=mix(mix(a0,a1,f.x),mix(a2,a3,f.x),f.y); float d=distance(vWP.xz,uCam.xz); return mix(1.,s,smoothstep(uNearR*.72,uNearR*.95,d)); }
#endif
#else
float farShadow(){return 1.;}
#endif
`;
const LB=THREE.ShaderChunk.lights_fragment_begin; const MARK='RE_Direct( directLight, geometryPosition, geometryNormal, geometryViewDir, geometryClearcoatNormal, material, reflectedLight );'; const di=LB.indexOf('NUM_DIR_LIGHTS > 0 ) && defined( RE_Direct )'); const mk=LB.indexOf(MARK,di); if(di<0||mk<0) console.warn('uzak gölge yaması bulunamadı');
THREE.ShaderChunk.lights_fragment_begin=LB.slice(0,mk)+'#ifdef FSH\n directLight.color*=farShadow();\n#endif\n\t\t'+LB.slice(mk);
// yakın gölge: telefonda tek örnek
{const k='shadowmap_pars_fragment',a='shadow = (\n',s=THREE.ShaderChunk[k],i=s.indexOf(a),j=s.indexOf(') * 0.2;',i); if(i<0||j<0)console.warn('gölge yaması bulunamadı'); else THREE.ShaderChunk[k]=s.slice(0,i)+'\n#ifdef MOB\nshadow = texture( shadowMap, vec3( shadowCoord.xy, shadowCoord.z ) );\n#else\n'+s.slice(i,j+8)+'\n#endif\n'+s.slice(j+8);}
// telefonun renk ayarı: bilgisayardaki son görüntü geçişinin aynısı, tek geçişte
{const k='tonemapping_pars_fragment',a='vec3 CustomToneMapping( vec3 color ) { return color; }',s=THREE.ShaderChunk[k]; if(!s.includes(a))console.warn('ton yaması bulunamadı'); THREE.ShaderChunk[k]=s.replace(a,`vec3 CustomToneMapping(vec3 c){ const mat3 A=mat3(vec3(.59719,.07600,.02840),vec3(.35458,.90834,.13383),vec3(.04823,.01566,.83777));const mat3 B=mat3(vec3(1.60475,-.10208,-.00327),vec3(-.53108,1.10813,-.07276),vec3(-.07367,-.00605,1.07602)); c*=toneMappingExposure/.6; c=A*c; c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081); c=clamp(B*c,0.,1.); c=mix(c,c*c*(3.-2.*c),.30); return mix(vec3(dot(c,vec3(.2126,.7152,.0722))),c,1.06); }`);}
export function patch(m,{vs,fs,vsPars='',fsPars='',uniforms={},key='',wind=0}={}){ const MB=mob(); if(MB)key+='M'; m.fog=true; m.onBeforeCompile=s=>{ for(const k in U) s.uniforms[k]=U[k]; Object.assign(s.uniforms,uniforms); s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nuniform float uTime;uniform vec4 uWind;\n'+vsPars); s.fragmentShader=s.fragmentShader.replace('#include <lights_physical_pars_fragment>','#include <lights_physical_pars_fragment>\n'+FS).replace('#include <lights_lambert_pars_fragment>','#include <lights_lambert_pars_fragment>\n'+FS).replace('#include <common>','#include <common>\n#define FSH\n'+fsPars); if(wind) s.vertexShader=s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
 #ifdef USE_INSTANCING
 { vec3 o=instanceMatrix[3].xyz; float ph=dot(o.xz,vec2(.13,.17)); float k=clamp(position.y/${wind.toFixed(1)},0.,1.); k*=k; float g=sin(uTime*1.1+ph)*.6+sin(uTime*2.3+ph*2.1)*.25+.5; transformed.xz+=uWind.xy*uWind.z*g*k*.32; transformed+=normal.xyz*0.+vec3(sin(uTime*4.+position.x*3.+ph),cos(uTime*3.4+position.z*3.),sin(uTime*3.7+position.y*3.))*.018*k*uWind.z*2.; }
 #endif`); if(vs) s.vertexShader=vs(s.vertexShader); if(fs) s.fragmentShader=fs(s.fragmentShader); if(MB){ let f=s.fragmentShader; if(m.isMeshLambertMaterial){if(!f.includes('float roughnessFactor'))f=f.replace('void main() {','void main() {\nfloat roughnessFactor=1.;')} else if(m.roughnessMap&&m.roughnessMap===m.metalnessMap&&!f.includes('texture2D(roughnessMap,vRoughnessMapUv).b')) f=f.replace('void main() {','void main() {\nvec4 orm=texture2D(roughnessMap,vRoughnessMapUv);').replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*orm.g;').replace('#include <metalnessmap_fragment>','float metalnessFactor=metalness*orm.b;').replace('float mk=texture2D(roughnessMap,vRoughnessMapUv).r;','float mk=orm.r;'); s.fragmentShader='#define MOB\n'+f.replace('#include <fog_fragment>','').replace('#include <tonemapping_fragment>','#include <fog_fragment>\n#include <tonemapping_fragment>') } }; m.customProgramCacheKey=()=>key+'w'+wind; return m }
const mc=new Map();
/** döşenen PBR malzeme: <ad>_d (renk) ve <ad>_n (normal.xy + pürüz) */
export async function tileMat(n,{scale=.4,rough=1,metal=0,color=0xffffff,snow=true,key='',normal=1,side}={}){ const k=n+scale+color+rough+key; if(mc.has(k)) return mc.get(k); const p=(async()=>{const [d,nr]=await Promise.all([tex(n+'_d',{srgb:true,repeat:true}),tex(n+'_n',{repeat:true})]); const m=mat({map:d,normalMap:nr,roughnessMap:nr,roughness:rough,metalness:metal,color}); if(side)m.side=side; const uS={value:scale};
  m.normalScale.set(normal,-normal); patch(m,{key:'tile'+snow,uniforms:{uS},vs:s=>s.replace('#include <uv_vertex>','#include <uv_vertex>\n vMapUv=uv*uS;vNormalMapUv=vMapUv;\n#ifdef USE_ROUGHNESSMAP\n vRoughnessMapUv=vMapUv;\n#endif').replace('#include <common>','#include <common>\nuniform float uS;'),fs:s=>tileFS(s,snow)}); m.userData.kal=1; return m})(); mc.set(k,p); return p}
export const tileFS=(s,snow)=>s.replace('#include <roughnessmap_fragment>','float roughnessFactor=roughness*texture2D(roughnessMap,vRoughnessMapUv).b;').replace('#include <normal_fragment_maps>',`{vec2 nq=texture2D(normalMap,vNormalMapUv).xy*2.-1.; vec3 mapN=vec3(nq*normalScale,0.);mapN.z=sqrt(max(1.-dot(nq,nq),.05)); normal=normalize(tbn*mapN);} ${snow?SNOWF:''}`).replace('#include <map_fragment>',`#include <map_fragment>
 #ifdef USE_FOG
 {float m1=sin(vWP.x*.31+sin(vWP.z*.23))*sin(vWP.y*.4+vWP.z*.19);diffuseColor.rgb*=.93+.10*m1;}
 #endif`).replace('#include <common>','#include <common>\nuniform float uSnow;');
export const SNOWF=`
#ifdef USE_FOG
 if(uSnow>.01){ vec3 wN=inverseTransformDirection(normal,viewMatrix); float sn=smoothstep(.45,.78,wN.y+.12*sin(vWP.x*3.)*sin(vWP.z*2.7))*uSnow; diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.86,.89,.94),sn); roughnessFactor=mix(roughnessFactor,.82,sn); }
#endif
`;
/** atlas malzemesi: _diff, _nor, _orm (R: boya maskesi/AO, G: pürüz, B: metal) */
export async function atlasMat(n,{mask=true,snow=false,extra={}}={}){ const k='at'+n; if(mc.has(k)) return mc.get(k); const p=(async()=>{const [d,nr,o]=await Promise.all([tex(n+'_diff',{srgb:true}),tex(n+'_nor'),tex(n+'_orm')]); const m=new THREE.MeshStandardMaterial(Object.assign({map:d,normalMap:nr,roughnessMap:o,metalnessMap:o,roughness:1,metalness:1},extra)); m.normalScale.set(1,-1); patch(m,{key:'atlas'+snow,fs:snow?s=>s.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+SNOWF).replace('#include <common>','#include <common>\nuniform float uSnow;'):null}); m.userData.kal=1; return m})(); mc.set(k,p); return p}
export async function fortMat(part){ const k='f'+part; if(mc.has(k)) return mc.get(k); const p=(async()=>{const [d,n,a]=await Promise.all([tex(`fort_${part}_d`,{srgb:true,repeat:true}),tex(`fort_${part}_n`,{repeat:true}),mob()?null:tex(`fort_${part}_a`,{repeat:true})]); const m=mat({map:d,normalMap:n,roughnessMap:a,metalnessMap:a,roughness:1,metalness:1});m.normalScale.set(1,-1); patch(m,{key:'fort',fs:s=>s.replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n'+SNOWF).replace('#include <common>','#include <common>\nuniform float uSnow;')}); m.userData.kal=1; return m})(); mc.set(k,p); return p}
let _gm=null; /** gölge vekili: yalnız gölge geçişinde çizilir */
export const golgeMat=()=>_gm||(_gm=new THREE.MeshBasicMaterial({colorWrite:false,depthWrite:false}),_gm.userData.kal=1,_gm);
export const temizleMat=()=>{ for(const p of mc.values())p.then(m=>m.dispose()).catch(()=>{}); mc.clear() };

/** sahne kapanırken: önbellekte tutulmayan her geometri, malzeme ve dokuyu ekran kartından bırak */
export function birak(sc){ const T=new Set(),tk=t=>{if(t&&t.isTexture&&!t.isRenderTargetTexture&&!t.isDepthTexture&&!(t.userData&&t.userData.kal))T.add(t)}; const mt=m=>{ if(!m||m.userData.kal)return; for(const k in m)tk(m[k]); if(m.uniforms)for(const k in m.uniforms)if(!U[k])tk(m.uniforms[k].value); m.dispose() };
  sc.traverse(o=>{ if(o.isInstancedMesh)o.dispose(); if(o.geometry&&!o.geometry.userData.kal)o.geometry.dispose(); if(o.material)[].concat(o.material).forEach(mt); if(o.customDepthMaterial)mt(o.customDepthMaterial); if(o.isLight&&o.shadow)o.dispose() }); for(const t of T)t.dispose() }
