// World data, height field, shared shader code, sky, water and the terrain clipmap.
import * as THREE from 'three';
export const Q={n:128,shadow:2048,trees:1,grass:1,npc:64,px:1.5};
export const W={};
// assets travel as gzip + base64 inside json so that every viewer can load them
export const unz=async(u,p)=>{const r=await fetch(u),b=[];const rd=r.body.getReader();for(;;){const{done,value}=await rd.read();if(done)break;b.push(value);p&&p(value.length)}const t=JSON.parse(await new Blob(b).text()).z,s=atob(t),a=new Uint8Array(s.length);for(let i=0;i<a.length;i++)a[i]=s.charCodeAt(i);return new Uint8Array(await new Response(new Blob([a]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer())};
export const mulberry=a=>()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
export const clamp=(x,a,b)=>x<a?a:x>b?b:x,lerp=(a,b,t)=>a+(b-a)*t,sst=(a,b,x)=>{x=clamp((x-a)/(b-a),0,1);return x*x*(3-2*x)};
export const U={uTime:{value:0},uSun:{value:new THREE.Vector3(0,1,0)},uSunC:{value:new THREE.Color()},uZen:{value:new THREE.Color()},uHor:{value:new THREE.Color()},uGlow:{value:new THREE.Color()},uNight:{value:0},uCam:{value:new THREE.Vector3()},uH:{value:null},uAux:{value:null},uN:{value:null},uNT:{value:null},uPl:{value:new THREE.Vector3()},uDens:{value:.00015},uCloud:{value:.45},uWet:{value:0}};
export async function loadWorld(prog){
  const j=await(await fetch('assets/world.json')).json();Object.assign(W,j);
  const [a,b]=await Promise.all([unz('assets/height.json',prog),unz('assets/aux.json',prog)]);
  const n=W.w*W.h,H=new Float32Array(n),A8=new Uint8Array(n*4);for(let y=0,i=0;y<W.h;y++){let v=0,c0=0,c1=0,c2=0;for(let x=0;x<W.w;x++,i++){const z=a[i]<<8|a[n+i];v=(v+((z>>1)^-(z&1)))&65535;H[i]=v/65535*420-40;c0=c0+b[i]&255;c1=c1+b[n+i]&255;c2=c2+b[2*n+i]&255;A8[i*4]=c0;A8[i*4+1]=c1;A8[i*4+2]=c2;A8[i*4+3]=255}}
  W.H=H;W.A=A8;
  const t=new THREE.DataTexture(H,W.w,W.h,THREE.RedFormat,THREE.FloatType);t.needsUpdate=true;U.uH.value=t;
  const x=new THREE.DataTexture(W.A,W.w,W.h,THREE.RGBAFormat);x.magFilter=x.minFilter=THREE.LinearFilter;x.needsUpdate=true;U.uAux.value=x;
  const r=mulberry(77),N=new Float32Array(65536);for(let i=0;i<65536;i++)N[i]=r();W.N=N;
  const q=new THREE.DataTexture(N,256,256,THREE.RedFormat,THREE.FloatType);q.wrapS=q.wrapT=THREE.RepeatWrapping;q.needsUpdate=true;U.uN.value=q;
  // tiling multi-octave noise (four channels) with mipmaps for material detail
  const S=512,D=new Uint8Array(S*S*4),vn=(x,y,p,s)=>{let i=Math.floor(x),k=Math.floor(y),f=x-i,g=y-k;f=f*f*(3-2*f);g=g*g*(3-2*g);const h=(a,b)=>N[(((b%p+p)%p)*131+((a%p+p)%p)*17+s*977)&65535];return(h(i,k)*(1-f)+h(i+1,k)*f)*(1-g)+(h(i,k+1)*(1-f)+h(i+1,k+1)*f)*g};
  for(let y=0;y<S;y++)for(let x=0;x<S;x++){const o=(y*S+x)*4;for(let c=0;c<4;c++){let v=0,am=.5,p=[8,16,32,64][c];for(let k=0;k<4&&p<=256;k++){v+=am*vn(x/S*p,y/S*p,p,c*5+k);am*=.5;p*=2}D[o+c]=clamp((v/(1-am*2+.5*0+0.0001)-.5)*1.7+.5,0,1)*255}}
  const d=new THREE.DataTexture(D,S,S,THREE.RGBAFormat);d.wrapS=d.wrapT=THREE.RepeatWrapping;d.magFilter=THREE.LinearFilter;d.minFilter=THREE.LinearMipmapLinearFilter;d.generateMipmaps=true;d.anisotropy=8;d.needsUpdate=true;U.uNT.value=d;
}
// ---- height, identical in JS and GLSL
const tn=(x,y)=>{let i=Math.floor(x),k=Math.floor(y),f=x-i,g=y-k;f=f*f*(3-2*f);g=g*g*(3-2*g);const N=W.N,a=(k&255)<<8,b=((k+1)&255)<<8,c=i&255,d=(i+1)&255;return(N[a+c]*(1-f)+N[a+d]*f)*(1-g)+(N[b+c]*(1-f)+N[b+d]*f)*g};
export const noise2=tn;
const w4=(t,o)=>{const u=1-t;o[0]=u*u*u/6;o[1]=(3*t*t*t-6*t*t+4)/6;o[2]=(3*u*u*u-6*u*u+4)/6;o[3]=t*t*t/6},wx=[0,0,0,0],wy=[0,0,0,0];
export function aux(x,z,o){let a=clamp((x-W.x0)/W.px,0,W.w-1.01),b=clamp((z-W.z0)/W.px,0,W.h-1.01),i=a|0,k=b|0,f=a-i,g=b-k,p=(k*W.w+i)*4,A=W.A,w=W.w*4;for(let c=0;c<3;c++)o[c]=((A[p+c]*(1-f)+A[p+4+c]*f)*(1-g)+(A[p+w+c]*(1-f)+A[p+w+4+c]*f)*g)/255;return o}
const _a=[0,0,0];
export function height(x,z){
  const a=(x-W.x0)/W.px,b=(z-W.z0)/W.px,i=Math.floor(a),k=Math.floor(b);w4(a-i,wx);w4(b-k,wy);let h=0;
  for(let r=0;r<4;r++){const y=clamp(k-1+r,0,W.h-1)*W.w;let s=0;for(let c=0;c<4;c++)s+=wx[c]*W.H[y+clamp(i-1+c,0,W.w-1)];h+=s*wy[r]}
  aux(x,z,_a);const r=(sst(5,30,h)*.9+.1)*sst(5,22,_a[0]*51)*(1-_a[2]);
  return h+((tn(x/41,z/41)-.5)*9+(tn(x/13+7,z/13+7)-.5)*3.2+(tn(x/4.3+3,z/4.3+3)-.5)*.8)*r}
export const slope=(x,z)=>{const h=height(x,z);return Math.hypot(height(x+2,z)-h,height(x,z+2)-h)/2};
export function forest(x,z,h,sl){aux(x,z,_a);const rd=_a[0]*51;if(h<2.4||rd<7||_a[2]>.12||_a[1]>.35)return 0;let f=sst(.36,.6,tn(x/170,z/170)*.65+tn(x/52+9,z/52+9)*.35);f=Math.max(f,sst(14,34,h)*.93);f*=1-sst(.95,1.35,sl);f*=1-sst(158,196,h+tn(x/30,z/30)*18);const F=W.fuji;f*=1-.55*sst(520,150,Math.hypot(x-F[0],z-F[1]))*sst(60,140,h);return f}
export const GL_H=`
uniform highp sampler2D uH;uniform sampler2D uAux;uniform highp sampler2D uN;
float tn(vec2 p){vec2 i=floor(p),f=p-i;f=f*f*(3.-2.*f);ivec2 a=ivec2(i)&255,b=(ivec2(i)+1)&255;return mix(mix(texelFetch(uN,a,0).r,texelFetch(uN,ivec2(b.x,a.y),0).r,f.x),mix(texelFetch(uN,ivec2(a.x,b.y),0).r,texelFetch(uN,b,0).r,f.x),f.y);}
vec4 w4(float t){float u=1.-t;return vec4(u*u*u,3.*t*t*t-6.*t*t+4.,3.*u*u*u-6.*u*u+4.,t*t*t)/6.;}
vec3 auxv(vec2 w){vec2 g=clamp((w-vec2(X0,Z0))/PXS,vec2(0.),vec2(HW,HH)-1.01);ivec2 i=ivec2(g);vec2 f=fract(g);return mix(mix(texelFetch(uAux,i,0).rgb,texelFetch(uAux,i+ivec2(1,0),0).rgb,f.x),mix(texelFetch(uAux,i+ivec2(0,1),0).rgb,texelFetch(uAux,i+1,0).rgb,f.x),f.y);}
float hb(vec2 w){vec2 g=(w-vec2(X0,Z0))/PXS,i=floor(g);vec4 a=w4(g.x-i.x),b=w4(g.y-i.y);float h=0.;for(int r=0;r<4;r++){float s=0.;for(int c=0;c<4;c++)s+=a[c]*texelFetch(uH,clamp(ivec2(i)+ivec2(c-1,r-1),ivec2(0),ivec2(HW,HH)-1),0).r;h+=s*b[r];}return h;}
float hgt(vec2 w){float h=hb(w);vec3 a=auxv(w);float r=(smoothstep(5.,30.,h)*.9+.1)*smoothstep(5.,22.,a.r*51.)*(1.-a.b);return h+((tn(w/41.)-.5)*9.+(tn(w/13.+7.)-.5)*3.2+(tn(w/4.3+3.)-.5)*.8)*r;}
float forestD(vec2 w,float h,float sl,vec3 a){float rd=a.r*51.;float f=smoothstep(.36,.6,tn(w/170.)*.65+tn(w/52.+9.)*.35);f=max(f,smoothstep(14.,34.,h)*.93);f*=1.-smoothstep(.95,1.35,sl);f*=1.-smoothstep(158.,196.,h+tn(w/30.)*18.);f*=1.-.55*(1.-smoothstep(150.,520.,distance(w,FUJI)))*smoothstep(60.,140.,h);return f*step(2.4,h)*step(7.,rd)*step(a.b,.12)*step(a.g,.35);}
`;
export const defs=()=>({X0:W.x0.toFixed(1),Z0:W.z0.toFixed(1),PXS:W.px.toFixed(1),HW:W.w+'.',HH:W.h+'.',FUJI:`vec2(${W.fuji[0].toFixed(1)},${W.fuji[1].toFixed(1)})`});
export const GL_SKY=`
uniform vec3 uSun,uZen,uHor,uGlow,uSunC;uniform float uNight,uDens,uTime;
vec3 skyc(vec3 d){float y=clamp(d.y,0.,1.);float s=clamp(dot(d,uSun),0.,1.);vec3 c=mix(uHor,uZen,1.-pow(1.-y,3.4));c+=uGlow*(pow(s,5.)*.35+pow(s,40.)*.5)*(1.-y*.6);return c;}
vec3 atmos(vec3 c,vec3 v){float l=length(v);vec3 d=v/max(l,1e-3);float hx=l*d.y*.006;float hf=exp(-max(cameraPosition.y,0.)*.006)*(abs(hx)>1e-3?(1.-exp(-max(hx,-3.)))/hx:1.);float f=1.-exp(-l*uDens*clamp(hf,.12,1.35));f=pow(clamp(f,0.,1.),1.25);c=clamp(c,0.,60.);return mix(c,skyc(normalize(vec3(d.x,abs(d.y)*.35+.02,d.z))),clamp(f,0.,1.));}
`;
// every material goes through here: shared uniforms + aerial perspective
export function fx(m,o={}){
  m.defines={...(m.defines||{}),...defs()};
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,o.uniforms||{});
    s.vertexShader=s.vertexShader.replace('void main() {','varying vec3 vVW;\n'+(o.vh||'')+'\nvoid main() {').replace('#include <fog_vertex>','vVW=transpose(mat3(viewMatrix))*mvPosition.xyz;');
    s.fragmentShader=s.fragmentShader.replace('void main() {','varying vec3 vVW;\n'+GL_SKY+(o.fh||'')+'\nvoid main() {').replace('#include <fog_fragment>','gl_FragColor.rgb=atmos(gl_FragColor.rgb,vVW);');
    for(const[a,b]of o.v||[])s.vertexShader=s.vertexShader.replace(a,b);for(const[a,b]of o.f||[])s.fragmentShader=s.fragmentShader.replace(a,b)};
  m.customProgramCacheKey=()=>o.key||'fx';return m}
export const BUMP=`vec3 bmp(vec3 n,float h,float k){vec3 p=-vViewPosition;vec3 a=dFdx(p),b=dFdy(p);vec3 r1=cross(b,n),r2=cross(n,a);float d=dot(a,r1);vec3 g=sign(d)*(dFdx(h)*r1+dFdy(h)*r2);vec3 q=abs(d)*n-g*k;float l=length(q);return l>1e-12&&l<1e12?q/l:n;}`;
export function makeTerrain(scene){
  const N=Q.n,P=new Float32Array((N+1)*(N+1)*3),I=[];let k=0;for(let j=0;j<=N;j++)for(let i=0;i<=N;i++){P[k++]=i-N/2;P[k++]=0;P[k++]=j-N/2}
  for(let j=0;j<N;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i,b=a+1,c=a+N+1,d=c+1;I.push(a,c,b,b,c,d)}
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(P,3));g.setIndex(I);
  const L=[];
  for(let l=0;l<9;l++){
    const u={uC:{value:new THREE.Vector2()},uS:{value:2**l*(128/N)},uIn:{value:new THREE.Vector4(1e9,1e9,1e9,1e9)}};
    const m=fx(new THREE.MeshStandardMaterial({roughness:.95}),{key:'terrain',uniforms:u,
      vh:`uniform vec2 uC;uniform float uS;varying vec3 vP;varying vec3 vNW;`+GL_H,
      v:[['#include <beginnormal_vertex>',`vec2 gp=position.xz;float mo=smoothstep(.72,.94,max(abs(gp.x),abs(gp.y))/${(N/2).toFixed(1)});gp-=fract(gp*.5)*2.*mo;vec2 wp=uC+gp*uS;float hh=hgt(wp),e=max(.7,uS*.75);vec3 objectNormal=normalize(vec3(hh-hgt(wp+vec2(e,0.)),e,hh-hgt(wp+vec2(0.,e))));vNW=objectNormal;`],['#include <begin_vertex>','vec3 transformed=vec3(wp.x,hh,wp.y);vP=transformed;']],
      fh:`uniform vec4 uIn;varying vec3 vP;varying vec3 vNW;uniform sampler2D uNT;uniform vec3 uPl;uniform float uWet;`+GL_H+BUMP+`float gRough,gB;`,
      f:[['#include <clipping_planes_fragment>','if(vP.x>uIn.x&&vP.x<uIn.z&&vP.z>uIn.y&&vP.z<uIn.w)discard;'],
      ['#include <color_fragment>',`
vec2 w=vP.xz;vec3 ax=texture2D(uAux,((w-vec2(X0,Z0))/PXS+.5)/vec2(HW,HH)).rgb;float rd=ax.r*51.,tw=ax.b,dist=length(vVW);
vec4 n1=texture2D(uNT,w/6.),n2=texture2D(uNT,w/47.+.3),n3=texture2D(uNT,w/410.+.7),n0=texture2D(uNT,w/1.4);
float nr=1.-smoothstep(25.,140.,dist);vec3 nw=normalize(vNW);float sl=length(nw.xz)/max(nw.y,.05);float h=vP.y;
float mixv=n2.r*.5+n3.g*.5;
vec3 grass=mix(vec3(.105,.135,.032),vec3(.2,.185,.062),smoothstep(.35,.7,mixv));grass=mix(grass,vec3(.13,.165,.045),n1.b*.5);grass*=.72+.56*mix(.5,n0.a,nr);
vec3 soil=mix(vec3(.17,.115,.07),vec3(.27,.2,.13),n1.r)*(.75+.5*mix(.5,n0.b,nr));
vec4 r1=texture2D(uNT,vec2(w.x+w.y,vP.y*1.7)/9.),r2=texture2D(uNT,vec2(w.x-w.y,vP.y*2.6)/2.7);
vec3 rock=mix(vec3(.16,.15,.14),vec3(.34,.31,.28),r1.g*.6+r2.b*.4);rock*=.7+.6*r2.a*nr+.3*(1.-nr);
float fd=forestD(w,h,sl,ax);
vec3 can=mix(vec3(.03,.055,.018),vec3(.075,.1,.03),texture2D(uNT,w/38.).a);can=mix(can,vec3(.34,.2,.22),smoothstep(.62,.78,n3.b)*.4*smoothstep(110.,20.,h));
vec3 c=grass;gRough=.93;gB=(n0.a*.5+n1.b)*.05;
float far=smoothstep(240.,700.,dist);c=mix(c,mix(soil*.55,can,.35+far*.6),fd*mix(.65,1.,far));gB=mix(gB,texture2D(uNT,w/30.).a*5.,fd*far);
// rice paddies on the plains
float pl=(1.-smoothstep(9.,13.,h))*step(2.6,h)*(1.-smoothstep(.05,.1,sl))*(1.-fd)*smoothstep(.02,.0,tw)*step(9.,rd)*smoothstep(.45,.52,n3.r)*step(ax.g,.2);
if(pl>.01){float an=floor(n3.a*5.)*.0+.35;vec2 q=mat2(cos(an),-sin(an),sin(an),cos(an))*w/vec2(24.,15.);vec2 id=floor(q),f=abs(fract(q)-.5);float berm=smoothstep(.465,.485,max(f.x+.0,f.y-.0));float rn=tn(id*1.7+.5);vec3 wet=mix(vec3(.05,.06,.045),vec3(.1,.16,.035),rn);vec2 rw=fract(q*vec2(24.,15.)*1.6);wet=mix(wet,vec3(.13,.24,.04),step(.35,rn)*smoothstep(.32,.18,length(rw-.5))*.9*(1.-smoothstep(40.,160.,dist))+step(.35,rn)*.4*smoothstep(40.,160.,dist));c=mix(c,mix(wet,grass*1.1,berm),pl);gRough=mix(gRough,mix(.08+.5*step(.35,rn)*.3,.95,berm),pl);gB*=1.-pl;}
c=mix(c,rock,smoothstep(.62,.95,sl+(n1.g-.5)*.5));gRough=mix(gRough,.85,smoothstep(.62,.95,sl));gB=mix(gB,(r1.g+r2.a*.4)*.5*nr,smoothstep(.62,.95,sl));
float fj=1.-smoothstep(300.,640.,distance(w,FUJI));vec3 ash=mix(vec3(.075,.05,.045),vec3(.17,.1,.08),n1.g*.5+n2.g*.5);c=mix(c,ash,fj*smoothstep(70.,130.,h+(n2.a-.5)*40.));
float sn=smoothstep(168.,205.,h+(n2.g-.5)*46.+(n3.a-.5)*30.-fj*18.)*smoothstep(1.7,.8,sl-fj*.7);c=mix(c,vec3(.83,.87,.93),sn);gRough=mix(gRough,.55,sn);
vec3 sand=mix(vec3(.42,.35,.25),vec3(.55,.47,.35),n1.a);c=mix(c,sand,1.-smoothstep(1.,2.1,h+(n1.b-.5)*.9));
c=mix(c,mix(c*.55,vec3(.05,.09,.1),.65),smoothstep(.45,.75,ax.g)*smoothstep(3.,6.,h)*(1.-smoothstep(.5,.8,sl)));gRough=mix(gRough,.12,smoothstep(.45,.75,ax.g)*smoothstep(3.,6.,h));
vec3 dirt=mix(vec3(.27,.205,.14),vec3(.37,.3,.215),n1.a*.35+n2.b*.65)*(.88+.24*mix(.5,n0.g,nr*.8));float rut=smoothstep(.55,.25,abs(rd-1.05));
float road=1.-smoothstep(2.4,3.9,rd+(n1.r-.5)*2.);road*=step(.5,h);float rt=max(road,smoothstep(.1,.6,tw+(n1.g-.5)*.5));c=mix(c,dirt*(1.-.22*rut*nr*road),rt);gB=mix(gB,n0.g*.007+n1.b*.02,rt);
c*=.86+.28*n2.a;c=mix(c,c*vec3(.45,.5,.55),1.-smoothstep(-.3,.45,h));
float wt=uWet*(1.-sn);c*=1.-.38*wt;gRough=mix(gRough,mix(.62,.1,smoothstep(.5,.62,n2.b+n1.r*.2)*max(rt,.35)),wt);diffuseColor.rgb=c;`],
      ['#include <roughnessmap_fragment>','float roughnessFactor=gRough;'],['#include <normal_fragment_maps>','normal=bmp(normal,gB,1.);']]});
    const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.receiveShadow=l<4;M.matrixAutoUpdate=false;scene.add(M);L.push({M,u})}
  return p=>{let b=null;for(let l=0;l<9;l++){const{u}=L[l],s=u.uS.value,x=Math.round(p.x/(2*s))*2*s,z=Math.round(p.z/(2*s))*2*s;u.uC.value.set(x,z);if(b)u.uIn.value.set(...b);const h=s*N/2;b=[x-h,z-h,x+h,z+h]}}}
export function makeSky(scene){
  const m=new THREE.ShaderMaterial({side:THREE.BackSide,depthWrite:false,depthTest:false,uniforms:U,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*mat4(mat3(viewMatrix))*vec4(position,1.);gl_Position=p.xyww;}',
  fragmentShader:`varying vec3 d;uniform sampler2D uNT;uniform float uCloud;`+GL_SKY+`
float fb(vec2 p){return texture2D(uNT,p).r*.55+texture2D(uNT,p*2.3+.4).g*.28+texture2D(uNT,p*5.1).b*.17;}
void main(){vec3 v=normalize(d);vec3 c=skyc(v);float s=dot(v,uSun);
c+=uSunC*smoothstep(.99962,.9998,s)*18.*(1.-uNight);
vec3 mo=normalize(vec3(-uSun.x,abs(uSun.y)*.8+.25,-uSun.z+.3));float ms=dot(v,mo);float disc=smoothstep(.99985,.9999,ms);c+=uNight*(disc*vec3(.95,.92,.82)*2.2*(.75+.5*texture2D(uNT,v.xy*9.).r)+vec3(.1,.13,.2)*pow(max(ms,0.),90.));
if(uNight>.02&&v.y>0.){vec3 q=v*170.;vec3 i=floor(q);float r=fract(sin(dot(i,vec3(12.98,78.23,37.7)))*43758.5);float st=smoothstep(.45,.0,length(fract(q)-.5))*step(.985,r);c+=st*uNight*(.5+.5*sin(uTime*2.+r*900.))*vec3(.9,.95,1.)*smoothstep(0.,.2,v.y)*1.2;}
if(v.y>.012){vec2 p=v.xz/(v.y+.11)*.11+uTime*.00055;float n=fb(p)-.02;float dn=smoothstep(1.-uCloud,1.-uCloud+.34,n+.12);float lit=clamp((n-fb(p+uSun.xz*.018))*5.+.62,0.,1.3);vec3 cc=mix(uHor*.62+uZen*.2,uHor*.45+uSunC*.42,lit);cc+=uGlow*pow(max(s,0.),10.)*.7;float f=smoothstep(.012,.16,v.y);c=mix(c,cc,dn*f*.92);}
gl_FragColor=vec4(c,1.);}`});
  const k=new THREE.Mesh(new THREE.SphereGeometry(1,48,24),m);k.frustumCulled=false;k.renderOrder=-10;scene.add(k);return k}
export function makeWater(scene){
  const g=new THREE.RingGeometry(.01,1,96,60);g.rotateX(-Math.PI/2);const p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),z=p.getZ(i),r=Math.hypot(x,z)||1e-6,k=Math.pow(r,3.2)*15000/r;p.setXYZ(i,x*k,0,z*k)}
  const m=new THREE.ShaderMaterial({transparent:true,uniforms:U,defines:defs(),vertexShader:`varying vec3 vP;uniform float uTime;uniform vec3 uCam;void main(){vP=position+vec3(uCam.x,0.,uCam.z);float d=length(position.xz);vP.y=(sin(vP.x*.21+uTime*.9)+sin(vP.z*.17+vP.x*.08+uTime*1.1))*.07*smoothstep(400.,20.,d);gl_Position=projectionMatrix*viewMatrix*vec4(vP,1.);}`,
  fragmentShader:`varying vec3 vP;uniform sampler2D uNT;uniform float uCloud;`+GL_SKY+GL_H+`
vec3 wn(vec2 p,float t){vec2 e=vec2(.35,0.);
#define F(q) (texture2D(uNT,(q)/19.+t*.012).g*1.1+texture2D(uNT,(q).yx/7.3-t*.021).b*.5+texture2D(uNT,(q)/61.+t*.004).r*1.6)
float a=F(p);return normalize(vec3(a-F(p+e.xy),1.25,a-F(p+e.yx)));}
void main(){vec2 w=vP.xz;vec3 V=vP-cameraPosition;float l=length(V);vec3 d=V/l;float h=hb(w);
vec3 n=wn(w,uTime);n=normalize(mix(vec3(0.,1.,0.),n,1./(1.+l*.0022)));if(d.y>0.)n=-n;
vec3 r=reflect(d,n);r.y=abs(r.y)+.01;float fr=.02+.98*pow(1.-clamp(dot(-d,n),0.,1.),5.);float dep=max(-h,0.);
float li=.12+.88*(1.-uNight);vec3 deep=vec3(.01,.04,.055)*li,sh=vec3(.05,.15,.145)*li;vec3 c=mix(sh,deep,1.-exp(-dep*.32));
vec3 col=mix(c,skyc(r),fr*.92);col+=uSunC*pow(clamp(dot(r,uSun),0.,1.),420.)*7.*(1.-uNight*.92);
float fo=smoothstep(1.1,.05,dep+sin(uTime*.8+tn(w/9.)*9.)*.28+(texture2D(uNT,w/5.+uTime*.01).b-.5)*1.4)*step(h,1.);col=mix(col,vec3(.8,.85,.88)*li,fo*.62*smoothstep(900.,200.,l));
gl_FragColor=vec4(atmos(col,V),clamp(smoothstep(-.05,.7,dep)*.72+fr*.4+.2+l*.002,0.,1.));}`});
  const M=new THREE.Mesh(g,m);M.frustumCulled=false;M.renderOrder=2;scene.add(M);return M}
// time of day 0..24 -> light
const K=[[0,'#05070f','#141e34','#000000','#6f8fc4',.5,.75],[4.6,'#0a1024','#2a2b45','#3a1d18','#6f86b8',.45,.65],[5.7,'#28406e','#d98f6a','#ff7a35','#ffb27a',1.5,.5],[7.2,'#2f63a8','#cfcdbf','#ffb870','#ffdcb0',3.2,.85],[12,'#2c62a4','#b4cbdc','#ffe9c8','#fff2de',4.3,1.05],[16,'#2b5fa3','#d3cbb4','#ffcc88','#ffe0b0',3.7,.95],[17.8,'#3a4a78','#ec9a5c','#ff6a22','#ff9a55',2.1,.6],[18.8,'#141c3c','#7a4a55','#8a2c1c','#a08cb0',.3,.34],[20,'#060915','#16213a','#000000','#6f8fc4',.5,.75],[24,'#05070f','#141e34','#000000','#6f8fc4',.5,.75]].map(k=>[k[0],...k.slice(1,5).map(c=>new THREE.Color(c)),k[5],k[6]]);
export function setTime(t,sun,hemi){let i=0;while(K[i+1][0]<t)i++;const a=K[i],b=K[i+1],f=(t-a[0])/(b[0]-a[0]);U.uZen.value.lerpColors(a[1],b[1],f);U.uHor.value.lerpColors(a[2],b[2],f);U.uGlow.value.lerpColors(a[3],b[3],f);U.uSunC.value.lerpColors(a[4],b[4],f);
  const an=(t-5.6)/13.0*Math.PI,day=t>5.4&&t<18.8;const s=U.uSun.value;s.set(Math.cos(an)*.86,Math.sin(an),.42).normalize();U.uNight.value=t<12?sst(5.9,4.6,t):sst(18.1,19.4,t);
  sun.color.copy(U.uSunC.value);sun.intensity=lerp(a[5],b[5],f)*(day?1:1);hemi.intensity=lerp(a[6],b[6],f);hemi.color.copy(U.uZen.value).lerp(U.uHor.value,.55).multiplyScalar(1.1);hemi.groundColor.setRGB(.16,.13,.09).multiplyScalar(.4+.9*(1-U.uNight.value));
  const L=s.clone();if(!day||s.y<.06){if(U.uNight.value>.5)L.set(-s.x,Math.abs(s.y)*.8+.25,-s.z+.3).normalize();else L.y=Math.max(L.y,.09)}W.light=L.normalize()}
