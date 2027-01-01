// Кадр от сцены до экрана. Сцена считается с небольшим числом точек и каждый раз сдвинута на долю точки; соседние кадры
// складываются в картинку полного размера (накопление). Поэтому контуры и сетки гладкие, а видеокарте не тяжелее, чем раньше.
// Порядок: сцена → свечение → цвет, контуры, тени в углах (look.js, GRADE) → накопление → резкость, хмель, зерно (SCREEN).
import * as THREE from 'three';import {SAFE,GRADE,SCREEN,U} from './look.js';
const VS='varying vec2 vU;void main(){vU=position.xy*.5+.5;gl_Position=vec4(position.xy,0.,1.);}',HF=THREE.HalfFloatType,M4=THREE.Matrix4;
const halton=(i,b)=>{let f=1,r=0;while(i>0){f/=b;r+=f*(i%b);i=Math.floor(i/b);}return r;};
const mat=(fragmentShader,uniforms)=>new THREE.ShaderMaterial({vertexShader:VS,fragmentShader:SAFE+fragmentShader,uniforms,depthTest:false,depthWrite:false,blending:THREE.NoBlending});
const rt=(o={})=>new THREE.WebGLRenderTarget(4,4,{type:HF,depthBuffer:false,minFilter:THREE.LinearFilter,magFilter:THREE.LinearFilter,...o});
// светящиеся места, уменьшенные вчетверо; яркая одиночная точка не должна мигать, поэтому вес меньше у самых ярких
const DOWN=`uniform sampler2D tA;uniform vec2 uS;uniform float uCut;varying vec2 vU;vec3 g(vec2 o){vec3 c=ok(texture2D(tA,vU+o*uS).rgb);if(uCut>0.)c=min(c,vec3(14.))*smoothstep(.82,1.08,dot(c,vec3(.299,.587,.114)));return c;}
  void main(){vec3 s=vec3(0.);float w=0.;for(int i=0;i<4;i++){vec3 c=g(vec2(i<2?-1.:1.,(i==0||i==2)?-1.:1.));float k=uCut>0.?1./(1.+max(c.r,max(c.g,c.b))*.35):1.;s+=c*k;w+=k;}vec3 c=g(vec2(0.));float k=uCut>0.?1./(1.+max(c.r,max(c.g,c.b))*.35):1.;s+=c*k;w+=k;gl_FragColor=vec4(s/w,1.);}`;
const UP=`uniform sampler2D tA,tB;uniform vec2 uS;varying vec2 vU;void main(){vec3 s=texture2D(tB,vU).rgb*.25;for(int i=0;i<4;i++){float a=float(i)*1.5708;vec2 o=vec2(cos(a),sin(a));s+=texture2D(tB,vU+o*uS).rgb*.125+texture2D(tB,vU+vec2(o.x-o.y,o.x+o.y)*uS).rgb*.0625;}gl_FragColor=vec4(texture2D(tA,vU).rgb+s,1.);}`;
// накопление: девять точек сцены вокруг, старая картинка на том месте, где это же место было в прошлом кадре, и её проверка по соседям
const TAA=`uniform sampler2D tG,tH;uniform vec2 uR,uO,uJ,uP;uniform mat4 uM;uniform float uK,uNew;varying vec2 vU;
  vec3 yc(vec3 c){return vec3(dot(c,vec3(.25,.5,.25)),dot(c,vec3(.5,0.,-.5)),dot(c,vec3(-.25,.5,-.25)));}vec3 rg(vec3 c){float t=c.x-c.z;return vec3(t+c.y,c.x+c.z,t-c.y);}
  vec3 old(vec2 u){vec2 p=u*uO-.5,b=floor(p)+.5,f=p+.5-b;vec2 w0=f*(-.5+f*(1.-.5*f)),w1=1.+f*f*(-2.5+1.5*f),w2=f*(.5+f*(2.-1.5*f)),w3=f*f*(-.5+.5*f),w=w1+w2,a=(b-1.)/uO,m=(b+w2/w)/uO,z=(b+2.)/uO;
    vec4 s=vec4(texture2D(tH,m).rgb,1.)*w.x*w.y+vec4(texture2D(tH,vec2(m.x,a.y)).rgb,1.)*w.x*w0.y+vec4(texture2D(tH,vec2(a.x,m.y)).rgb,1.)*w0.x*w.y+vec4(texture2D(tH,vec2(z.x,m.y)).rgb,1.)*w3.x*w.y+vec4(texture2D(tH,vec2(m.x,z.y)).rgb,1.)*w.x*w3.y;return max(s.rgb/s.a,0.);}
  vec3 clip(vec3 h,vec3 m,vec3 s){vec3 d=h-m,a=abs(d)/max(s,vec3(1e-4));float k=max(a.x,max(a.y,a.z));return k>1.?m+d/k:h;}
  void main(){vec2 q=vU*uR,i0=floor(q+uJ);vec3 s=vec3(0.),m=vec3(0.),m2=vec3(0.);float w=0.,z=0.,near=0.;
    for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 i=clamp(i0+vec2(float(x),float(y)),vec2(0.),uR-1.);vec4 t=texture2D(tG,(i+.5)/uR);vec3 c=yc(t.rgb);vec2 d=i+.5-uJ-q;float k=exp(-uK*dot(d,d));s+=c*k;w+=k;near=max(near,k);m+=c;m2+=c*c;z=max(z,t.a);}
    vec3 cur=s/max(w,1e-5);m/=9.;vec3 sd=sqrt(max(m2/9.-m*m,0.));
    vec4 p=uM*vec4((vU*2.-1.)*uP,-1.,z);vec2 u=p.xy/p.w*.5+.5;float mv=length((u-vU)*uO);bool out1=p.w<=0.||u.x<0.||u.y<0.||u.x>1.||u.y>1.;
    if(uNew>.9||out1&&z<.35){gl_FragColor=vec4(rg(cur),1.);return;}
    sd*=mix(1.55,1.05,min(1.,mv*.25));sd+=vec3(.004);vec3 h=yc(mv<.02?texture2D(tH,vU).rgb:old(clamp(u,vec2(0.),vec2(1.))));
    if(z>.35&&mv>.5){vec3 g=yc(texture2D(tH,vU).rgb),a=(h-m)/sd,b=(g-m)/sd;if(out1||dot(b,b)<dot(a,a))h=g;} // своё тело, оружие и салон машины едут вместе с камерой
    vec3 hc=clip(h,m,sd);float a=mix(.075,.16,min(1.,mv*.06))*mix(.12,1.,near)+.25*min(1.,length(h-hc)*1.2)*near;a=max(a,uNew*near);gl_FragColor=vec4(rg(mix(hc,cur,clamp(a,.008,1.))),1.);}`;
export class Post{
  constructor(re,scene,cam){Object.assign(this,{re,scene,cam,n:0,hi:0,fresh:true,last:null,jit:true,gloss:1});const A=this.A=new THREE.WebGLRenderTarget(4,4,{type:HF,samples:4,stencilBuffer:true});A.depthTexture=new THREE.DepthTexture(4,4,THREE.UnsignedInt248Type);A.depthTexture.format=THREE.DepthStencilFormat;
    this.G=rt({minFilter:THREE.NearestFilter,magFilter:THREE.NearestFilter});this.H=[rt(),rt()];this.D=[];this.Ub=[];for(let i=0;i<6;i++){this.D.push(rt());this.Ub.push(rt());}
    const u=this.uniforms=THREE.UniformsUtils.clone(GRADE.uniforms);this.grade=mat(GRADE.fragmentShader,u);const su={};for(const k of['uFx','uTip','uT','uFade','uRes'])su[k]=u[k];this.screen=mat(SCREEN.fragmentShader,{tH:{value:null},uO:{value:new THREE.Vector2(1,1)},uSh:{value:.3},...su});
    this.down=mat(DOWN,{tA:{value:null},uS:{value:new THREE.Vector2()},uCut:{value:0}});this.up=mat(UP,{tA:{value:null},tB:{value:null},uS:{value:new THREE.Vector2()}});
    this.taa=mat(TAA,{tG:{value:this.G.texture},tH:{value:null},uR:{value:new THREE.Vector2()},uO:{value:new THREE.Vector2()},uJ:{value:new THREE.Vector2()},uP:{value:new THREE.Vector2()},uM:{value:new M4()},uK:{value:2.3},uNew:{value:1}});
    const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,3,-1,0,-1,3,0]),3));this.q=new THREE.Mesh(g,this.screen);this.q.frustumCulled=false;this.oc=new THREE.OrthographicCamera(-1,1,1,-1,0,1);this.pv=new M4();this.V=new THREE.Vector3();this.lp=new THREE.Vector3(1e9,0,0);}
  // w, h: точки сцены; ow, oh: точки экрана; o: сглаживание, тени в углах (сколько проб), во сколько раз уменьшено начало свечения
  size(w,h,ow,oh,o){const{A,G,H}=this;if(A.samples!==o.ms){A.samples=o.ms;A.dispose();}A.setSize(w,h);G.setSize(w,h);for(const t of H)t.setSize(ow,oh);let d=o.bd;for(let i=0;i<6;i++){const a=Math.max(2,Math.round(w/d)),b=Math.max(2,Math.round(h/d));this.D[i].setSize(a,b);this.Ub[i].setSize(a,b);d*=2;}
    this.nb=o.bd>2?5:6;const u=this.uniforms;u.uRes.value.set(w,h);u.uAO.value=o.ao;u.uSt.value=o.st||0;this.gl=o.st?1:0;const s=ow/w;this.seq=Math.max(8,Math.min(32,Math.ceil(8*s*s)));const t=this.taa.uniforms;t.uR.value.set(w,h);t.uO.value.set(ow,oh);t.uK.value=2.3*Math.pow(Math.max(1,s),1.3);this.screen.uniforms.uO.value.set(ow,oh);this.screen.uniforms.uSh.value=Math.min(.62,.26+.2*(s-1));this.w=w;this.h=h;this.fresh=true;}
  draw(m,to){this.q.material=m;this.re.setRenderTarget(to);this.re.render(this.q,this.oc);}
  render(){const{re,cam,A,G,H,D,Ub}=this,u=this.uniforms,t=this.taa.uniforms,e=cam.projectionMatrix.elements,a8=e[8],a9=e[9],i=1+(this.n++%this.seq),jx=this.jit?halton(i,2)-.5:0,jy=this.jit?halton(i,3)-.5:0,ac=re.autoClear;
    if(this.last!==this.scene||this.V.setFromMatrixPosition(cam.matrixWorld).distanceTo(this.lp)>6){this.fresh=true;this.last=this.scene;}this.lp.copy(this.V);
    e[8]-=2*jx/this.w;e[9]-=2*jy/this.h;U.uHs.value.set(A.samples?0:1,this.n%64);re.setRenderTarget(A);re.autoClear=false;re.clear();re.render(this.scene,cam);U.uHs.value.x=1;e[8]=a8;e[9]=a9;re.autoClear=ac;
    const d=this.down.uniforms,p=this.up.uniforms,N=this.nb;let src=A;for(let k=0;k<N;k++){d.tA.value=src.texture;d.uS.value.set(1/src.width,1/src.height);d.uCut.value=k?0:1;this.draw(this.down,D[k]);src=D[k];}
    for(let k=N-2;k>=0;k--){p.tA.value=D[k].texture;p.tB.value=src.texture;p.uS.value.set(1/src.width,1/src.height);this.draw(this.up,Ub[k]);src=Ub[k];}
    u.tDiffuse.value=A.texture;u.tDepth.value=A.depthTexture;u.tB.value=src.texture;u.uBl.value=1.26/N;u.uJ.value.set(jx,jy);u.uP.value.set(1/e[0],1/e[5]);u.uN.value=this.n%64;u.uGl.value=this.gl*this.gloss;{const w=cam.matrixWorld.elements;u.uUp.value.set(w[1],w[5],w[9]);}this.draw(this.grade,G);
    t.uM.value.copy(this.pv).multiply(cam.matrixWorld);t.uJ.value.set(jx,jy);t.uP.value.copy(u.uP.value);this.age=this.fresh?0:this.age+1;t.uNew.value=1/(1+this.age*.7);t.tH.value=H[this.hi].texture;this.hi^=1;this.draw(this.taa,H[this.hi]);this.fresh=false;this.pv.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);
    this.screen.uniforms.tH.value=H[this.hi].texture;this.draw(this.screen,null);}
}
