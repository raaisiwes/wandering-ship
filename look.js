// Внешний вид: материалы, пар, финальная обработка кадра.
import * as THREE from 'three';
// обычные материалы на краях блестящих шаров дают цвет чуть меньше нуля или слишком яркую точку: обрезаем сразу
THREE.ShaderChunk.opaque_fragment+='\n{vec3 q=gl_FragColor.rgb;gl_FragColor.rgb=vec3(q.r>0.?min(q.r,64.):0.,q.g>0.?min(q.g,64.):0.,q.b>0.?min(q.b,64.):0.);}\n';
export const U={uArA:{value:new THREE.Color(.30,.30,.36)},uArS:{value:new THREE.Color(1.1,1,.88)},uArD:{value:new THREE.Vector3(-.46,.60,.65).normalize()},uArT:{value:new THREE.Color(1,1,1)},uArG:{value:new THREE.Color(1,1,1)},uTime:{value:0},uShake:{value:0},uHs:{value:new THREE.Vector2(1,0)},uSun:{value:new THREE.Vector3(-.50,.64,.58).normalize()},uCyn:{value:(()=>{const t=new THREE.DataTexture(new Uint8Array([255,0,0,0]),1,1);t.needsUpdate=true;return t;})()},uA:{value:1},uB:{value:1},uLMB:{value:null},uAmb:{value:new THREE.Color(.34,.27,.24)},uJ:{value:1},uBeat:{value:0},uClub:{value:0},uFan:{value:0},uFan2:{value:0},uHL:{value:[0,1].map(()=>new THREE.Vector4(0,0,0,0))},uHD:{value:[0,1].map(()=>new THREE.Vector4(0,0,-1,0))}}; // uAr*: арена (рассеянный свет, солнце, откуда оно, оттенок света, цвет песка). uHL, uHD: лучи двух машин: место и сила, направление и дальний свет
// Защита от «не чисел»: одного такого пикселя хватает, чтобы свечение залило чёрным пол-экрана.
// На краях треугольников со сглаживанием величины чуть вылезают за 0..1, и pow от -0.0001 на многих видеокартах даёт NaN.
export const SAFE=`float pw(float a,float b){return a>0.?pow(a,b):0.;}vec3 pw(vec3 a,vec3 b){return vec3(pw(a.x,b.x),pw(a.y,b.y),pw(a.z,b.z));}
vec3 nz(vec3 v){return v*inversesqrt(max(dot(v,v),1e-12));}
float ok(float c){return c>0.?min(c,64.):0.;}vec3 ok(vec3 c){return vec3(ok(c.r),ok(c.g),ok(c.b));}
`;
const KIND={hull:1,metal:2,wood:3,leather:4,tread:5,plain:6,cable:7,grate:8,chain:9,decal:10,decal2:10,decal3:10,decal4:10,decal5:10,decal6:10,decal7:10,decal8:10,glass:11,plush:12,sand:13,paint:14};
const boxProj=THREE.ShaderChunk.envmap_physical_pars_fragment.replace('reflectVec = inverseTransformDirection( reflectVec, viewMatrix );','reflectVec = inverseTransformDirection( reflectVec, viewMatrix );\nreflectVec = boxFix( reflectVec );');
// чернильные штрихи: R редкие росчерки, G штриховка, B встречная штриховка. Рисуется один раз при запуске
export function inkTex(size=512){const c=document.createElement('canvas');c.width=c.height=size;const g=c.getContext('2d'),k=size/512;let sd=9;const R=()=>(sd=(sd*16807)%2147483647)/2147483647;const lay=(col,f)=>{g.globalCompositeOperation='lighter';g.fillStyle=col;f();};g.fillStyle='#000';g.fillRect(0,0,size,size);
  const st=(x,y,l,a,w,b=.06)=>{const cx=Math.cos(a),sx=Math.sin(a),A=[],B=[];for(let i=0;i<=8;i++){const t=i/8,h=w*Math.pow(Math.sin(Math.PI*Math.min(1,t*.96+.03)),.7)*(t<.3?1:1.25-t*.8),q=Math.sin(t*3)*b*l;A.push([x+cx*l*t-sx*(q+h),y+sx*l*t+cx*(q+h)]);B.unshift([x+cx*l*t-sx*(q-h),y+sx*l*t+cx*(q-h)]);}for(const ox of[-512,0,512])for(const oy of[-512,0,512]){g.beginPath();[...A,...B].forEach((p,i)=>g[i?'lineTo':'moveTo']((p[0]+ox)*k,(p[1]+oy)*k));g.fill();}};
  lay('#f00',()=>{for(let i=0;i<46;i++)st(R()*512,R()*512,20+R()*95,(R()<.7?.95:2.2)+(R()-.5)*.7,.7+R()*1.7);for(let i=0;i<9;i++){const x=R()*512,y=R()*512,a=.9+R()*.4;for(let j=0;j<4+R()*4;j++)st(x+j*7,y+(R()-.5)*8,18+R()*30,a+(R()-.5)*.1,1.3);}});
  lay('#0f0',()=>{for(let i=0;i<26;i++)for(let j=0;j<5;j++)st(i*20+(R()-.5)*6+j*102,j*102+(R()-.5)*30,104+R()*40,1.12+(R()-.5)*.06,1.5+R()*1.5,.02);});
  lay('#00f',()=>{for(let i=0;i<22;i++)for(let j=0;j<5;j++)st(i*23+(R()-.5)*7,j*102+(R()-.5)*40,80+R()*50,2.35+(R()-.5)*.08,1.3+R()*1.3,.02);});
  const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=4;return t;}
export function material(kind,X,o={}){
  const k=KIND[kind],p={vertexColors:kind!=='plush',envMapIntensity:1,roughness:1,metalness:1};
  if(k===1||k===2)Object.assign(p,{map:X.hull_rust,normalMap:X.hull_n});if(k===14)p.map=X.hull_rust;
  if(k===3)Object.assign(p,{map:X.wood,normalMap:X.wood_n});if(k===4||k===12)Object.assign(p,{map:X.leather,normalMap:X.leather_n});
  if(k===5)Object.assign(p,{map:X.tread,normalMap:X.tread_n,roughnessMap:X.tread_r});
  if(k===13)Object.assign(p,{map:X.hull_mask,normalMap:X.leather_n}); // пыль и камни планеты
  if(k===8||k===9)Object.assign(p,{map:k===8?X.grate:X.chain,side:THREE.DoubleSide});
  if(k===10)Object.assign(p,{map:kind==='decal'?X.decals:kind==='decal6'?X.photos:X['decals'+kind[5]],transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2});
  if(o.lm)Object.assign(p,{lightMap:o.lm});
  const m=new THREE.MeshStandardMaterial(p);if(k===8||k===9){m.alphaToCoverage=true;}
  if(p.normalMap)m.normalScale.setScalar(k===5?1.3:k===4||k===13?1.2:1);
  m.defines={...m.defines,KIND:k};if(o.dyn)m.defines.DYN=1;if(o.dl)m.defines.DLIGHT=1;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,U,{uMask:{value:X.hull_mask},uInk:{value:X.ink}},o.lmb?{uLMB:o.lmb}:{});
    s.vertexShader='varying vec3 vW;varying vec2 vM;varying vec3 vNW;uniform float uTime,uShake;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
      #if KIND==7
        float sw=color.a*(.035+.22*uShake);transformed+=vec3(sin(uTime*.9+position.z*.7),0.,cos(uTime*.75+position.x*.8))*sw;
      #endif
      #if KIND==11 && defined(USE_INSTANCING)
        transformed.xz+=vec2(sin(uTime*47.+instanceMatrix[3].z*31.),cos(uTime*53.+instanceMatrix[3].z*17.))*.035*uShake*position.y;
      #endif`).replace('#include <project_vertex>',`#include <project_vertex>
      vec4 w4=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        w4=instanceMatrix*w4;
      #endif
      vW=(modelMatrix*w4).xyz;vM=uv;vNW=normal;`);
    s.fragmentShader=SAFE+'varying vec3 vW;varying vec2 vM;varying vec3 vNW;uniform sampler2D uMask,uLMB,uInk,uCyn;vec4 gCy=vec4(1.,0.,0.,0.);uniform vec2 uHs;uniform vec4 uHL[2],uHD[2];\nvec3 beamL(vec3 n){vec3 o=vec3(0.);for(int i=0;i<2;i++){float k=uHL[i].w;if(k<=0.)continue;vec3 d=vW-uHL[i].xyz;float l=length(d);d/=max(l,.01);vec3 f=uHD[i].xyz,r=nz(cross(f,vec3(0.,1.,0.)));float z=dot(d,f);if(z<.2)continue;float x=dot(d,r)/z,y=(d.y-f.y*z)/z,hi=uHD[i].w;float c=exp(-x*x*(5.-2.*hi))*smoothstep(.05+.35*hi,-.02+.05*hi,y)*smoothstep(-.75,-.12,y)+hi*.9*exp(-(x*x+y*y)*26.);o+=vec3(1.,.86,.62)*k*c*(.25+.75*max(0.,dot(n,-d)))*2600./(95.+l*l);}return o;}\nuniform float uA,uB,uTime,uFan,uFan2,uClub;uniform vec3 uAmb,uArA,uArS,uArD,uArT,uArG;float gLm=1.;float fanS(vec2 c,float an){vec2 d=vW.xz-c;float l=length(d),r=l*.67/(7.72-vW.y),b=smoothstep(-.25,.8,cos(5.*(atan(d.y,d.x+step(l,1e-4))+an)));return 1.-.42*b*smoothstep(1.36,1.1,r)*smoothstep(.1,.24,r)/(1.+l*l*.035);}uniform vec3 uSun;float gR=.8,gMt=0.,gPk=1.;\nvec3 boxFix(vec3 d){if(abs(vW.x)>12.2||abs(vW.z)>8.1||vW.y<-.8)return d;d+=step(abs(d),vec3(1e-4))*2e-4;vec3 a=(vec3(12.,8.,8.)-vW)/d,b=(vec3(-12.,0.,-8.5)-vW)/d,m=max(a,b);return vW+d*min(m.x,min(m.y,m.z))-vec3(0.,3.,0.);}\n'+s.fragmentShader
    .replace('#include <envmap_physical_pars_fragment>',boxProj).replace('#include <alphatest_fragment>',(k===8||k===9?'if(uHs.x>.5&&diffuseColor.a<.04+.92*fract(52.9829189*fract(dot(gl_FragCoord.xy,vec2(.06711056,.00583715)))+uHs.y*.618034))discard;\n':'')+'#include <alphatest_fragment>') // сетка без сглаживания: прозрачность набирается за несколько кадров
    .replace('#include <color_fragment>','').replace('#include <map_fragment>',`
      #if defined(USE_COLOR_ALPHA)
        vec3 tint=pw(vColor.rgb,vec3(2.2));float ca=vColor.a;
      #elif defined(USE_COLOR)
        vec3 tint=vColor.rgb;float ca=.3;
      #else
        vec3 tint=diffuse;float ca=.6;
      #endif
      #if KIND==1
        ca*=ca>.94?1.:vW.x<-12.1?.13:vW.z>8.3?.42:.26;vec2 q=vMapUv;vec3 ms=texture2D(uMask,q).rgb,m2=texture2D(uMask,q*.21+.37).rgb;vec3 rust=texture2D(map,q).rgb;rust=mix(rust,vec3(dot(rust,vec3(.35,.5,.15))),.42)*1.15;
        float wr=clamp(ca+(m2.r-.5)*.17*step(ca,.95)*step(.02,ca),0.,1.02),e=ms.r-wr;float pk=smoothstep(-.025,.03,e);
        vec3 paint=tint*(.62+.58*ms.b)*(.86+.26*m2.b);paint=mix(paint,mix(tint,vec3(.62,.55,.45),.6)*.8,(1.-smoothstep(.0,.09,e))*.55);
        float dirt=smoothstep(.35,1.,m2.g)*.16;paint*=1.-dirt;
        diffuseColor.rgb=mix(rust,paint,pk);gR=mix(.92,.42+.32*ms.g,pk);gMt=mix(.25,.12,pk);
      #elif KIND==2
        vec3 ms=texture2D(uMask,vMapUv).rgb;float pk=smoothstep(ca*.62-.12,ca*.62+.12,ms.r);diffuseColor.rgb=mix(texture2D(map,vMapUv).rgb*.75,tint*(.65+.5*ms.b),pk);gR=mix(.85,.2+ca*.45+.18*ms.g,pk);gMt=mix(.2,.88,pk);
      #elif KIND==3
        diffuseColor.rgb=texture2D(map,vMapUv).rgb*tint*.9;gR=.72;gMt=0.;
      #elif KIND==4
        float l=texture2D(map,vMapUv).r;diffuseColor.rgb=tint*(.25+1.5*l)*1.05;gR=.46+.2*l;gMt=0.;
      #elif KIND==5
        diffuseColor.rgb=texture2D(map,vMapUv).rgb*tint;float w=texture2D(uMask,vMapUv*.17).r;diffuseColor.rgb=mix(diffuseColor.rgb*.72,diffuseColor.rgb*1.15,w);gMt=.55;gR=clamp(texture2D(roughnessMap,vMapUv).g*.85-.22*(1.-w),.22,1.);
      #elif KIND==6
        diffuseColor.rgb=tint;gR=.25+ca*.7;gMt=0.;
      #elif KIND==7
        diffuseColor.rgb=tint;gR=.62;gMt=0.;
      #elif KIND==8 || KIND==9
        vec4 tx=texture2D(map,vMapUv);vec2 fw=fwidth(vMapUv)*512.;float mp=max(fw.x,fw.y),a=tx.a;a=mix(clamp((a-.5)/max(fwidth(a),1e-4)+.5,0.,1.),a,smoothstep(1.2,5.,mp));diffuseColor.rgb=tint*tx.rgb*.55;
        diffuseColor.a=a;gR=.5;gMt=.6;
      #elif KIND==10
        vec4 tx=texture2D(map,vMapUv);float wn=texture2D(uMask,vMapUv*3.1).r;diffuseColor.rgb=tx.rgb*.82;diffuseColor.a=tx.a*(.25+.75*smoothstep(.0,.08,wn));gR=.7;gMt=0.;
      #elif KIND==14 // краска машин: яркая, гладкая, с редкими сколами
        vec3 ms=texture2D(uMask,vMapUv).rgb;float pk=smoothstep(-.02,.02,ms.r-ca*.235);tint=max(mix(vec3(dot(tint,vec3(.3,.59,.11))),tint,1.22),0.);diffuseColor.rgb=mix(vec3(.17,.15,.15)*(.6+.6*ms.b),tint*(.94+.14*ms.b),pk);gR=mix(.62,.30,pk);gMt=0.;gPk=pk;
      #elif KIND==11
        diffuseColor.rgb=tint*.12;gR=.08;gMt=0.;
      #elif KIND==12
        diffuseColor.rgb=tint;gR=.95;gMt=0.;
      #elif KIND==13
        vec3 ms=texture2D(map,vMapUv).rgb,m2=texture2D(map,vMapUv*.137+.31).rgb;float cr=smoothstep(.20,.34,ms.r);diffuseColor.rgb=tint*(.55+.62*ms.b)*(.70+.62*m2.b)*(.72+.28*cr);diffuseColor.rgb+=vec3(.10,.16,.30)*smoothstep(.80,.93,m2.g*.6+ms.g*.5)*.35;gR=.93;gMt=0.;if(vW.x>300.&&vW.z>75.)diffuseColor.rgb*=uArG;
      #endif`)
    .replace('#include <roughnessmap_fragment>','float roughnessFactor=gR;').replace('#include <metalnessmap_fragment>','float metalnessFactor=gMt;')
    .replace('#include <emissivemap_fragment>',`#if KIND==11
        float fr=1.-abs(dot(nz(vNormal),nz(vViewPosition)));float lq=smoothstep(.02,.0,vM.y-.62);totalEmissiveRadiance=tint*(.22+1.5*pw(fr,1.6)+.5*lq)*(.55+.45*uA);
      #endif
      if(vW.x>900.)gCy=texture2D(uCyn,(vW.xz-vec2(990.,-10.))/vec2(500.,480.));
      #if KIND==14 // лак: в нём отражаются лампы потолка, светлая полоса стен и тёмный пол; под открытым небом небо и солнце
        {vec3 v0=nz(vViewPosition),n0=nz(normal),R=nz((vec4(reflect(-v0,n0),0.)*viewMatrix).xyz);float f=1.-clamp(dot(n0,v0),0.,1.),fr=.055+.75*f*f*f*f,sky=smoothstep(-.06,.14,R.y);vec3 rf;
        if(vW.x>300.){float sn=dot(R,uSun);rf=mix(vec3(.16,.08,.05),mix(vec3(1.5,.82,.50),vec3(.42,.34,.72),smoothstep(.02,.55,R.y)),sky)+vec3(16.,12.,8.)*smoothstep(.985,.997,sn)+vec3(1.1,.7,.4)*smoothstep(.75,1.,sn);if(vW.x>900.)rf=rf*(.25+.75*gCy.r)+gCy.gba*gCy.gba*2.;}
        else{vec2 h=vW.xz+R.xz*(11.2-vW.y)/max(R.y,.06),g=abs(fract(h/vec2(9.,6.5))-.5)*vec2(9.,6.5);float lp=smoothstep(.55,.15,g.y)*smoothstep(2.1,1.5,g.x)*smoothstep(.10,.30,R.y);rf=mix(vec3(.05,.045,.05),mix(vec3(.55,.50,.52),vec3(.16,.14,.22),smoothstep(.05,.4,R.y)),sky)+vec3(8.,8.6,9.6)*lp;rf*=.35+.65*uA;}
        totalEmissiveRadiance+=rf*fr*gPk+tint*gPk*(.065+.10*f*f)*(.4+.6*uA);}
      #endif`)
    .replace('#include <lights_fragment_maps>',`
      #ifdef USE_LIGHTMAP
        float fs=1.;if(vW.y<6.7&&abs(vW.x)<12.2&&abs(vW.z)<8.2)fs=mix(1.,fanS(vec2(-5.2,-1.6),uFan)*fanS(vec2(3.4,-1.6),uFan2),clamp(vNW.y*.6+.4,.1,1.));
        vec3 lm=texture2D(lightMap,vLightMapUv).rgb*uA*fs+texture2D(uLMB,vLightMapUv).rgb*uB;if(uClub>0.&&vW.z>4.5&&vW.z<19.3&&abs(vW.x)<12.2)lm*=1.+.26*uClub*smoothstep(4.5,8.5,vW.z);
        vec3 toC=vW.x>300.?vW.z>75.?nz(vec3(500.,11.,120.)-vW):(abs(vW.x-421.)<8.4&&abs(vW.z)<4.75?nz(vec3(clamp(vW.x,416.,425.),3.3,clamp(vW.z,-2.,2.))-vW):vec3(.547,.526,-.652)):nz(vec3(clamp(vW.x,-7.,7.),3.4,clamp(vW.z,-4.,4.))-vW);float bump=dot(normal-nonPerturbedNormal,(viewMatrix*vec4(toC,0.)).xyz);
        lm*=clamp(1.+1.5*bump,.25,2.2);if(vW.x>300.&&vW.z>75.)lm*=uArT;if(vW.x<-12.2&&vW.y>3.55&&vW.z<-2.86&&vW.x>-20.)lm*=1.15/(1.+max(lm.r,max(lm.g,lm.b))*lightMapIntensity*.15);irradiance+=lm*lightMapIntensity;if(vW.z>18.6&&uHL[0].w+uHL[1].w>0.)irradiance+=beamL(nz((vec4(normal,0.)*viewMatrix).xyz));gLm=clamp(dot(lm,vec3(.3,.5,.2))*lightMapIntensity*.5+.05,0.,1.3);
      #else
        vec3 wd=nz((vec4(normal,0.)*viewMatrix).xyz);irradiance+=uA*PI*(uAmb*1.35*(.42+.58*wd.y)+vec3(.13,.09,.24)*max(0.,-wd.z)+vec3(.2,.1,.05)*max(0.,wd.x));gLm=.7*uA;if(vW.z>18.6&&uHL[0].w+uHL[1].w>0.)irradiance+=beamL(wd)/1.15;float zb=vW.z>12.9&&vW.x<-12.2&&vW.y<3.5?2.5:vW.x<-12.2&&vW.y<3.5?1.45:vW.x>8.7&&vW.y<2.4?1.6:1.15;if(abs(vW.x)<12.2&&vW.z<19.3){zb*=.72;irradiance*=vec3(.86,.82,1.42);}else if(vW.x<-12.2&&vW.y<3.5)irradiance*=vec3(.94,.88,1.22);if(vW.z>19.6)zb*=1.55;irradiance*=zb;gLm=min(1.3,gLm*zb);if(vW.z<-23.){vec3 wn=nz((vec4(normal,0.)*viewMatrix).xyz);irradiance=PI*(vec3(1.9,1.5,1.15)*max(0.,dot(wn,nz(vec3(-.55,.6,.6))))+vec3(.16,.07,.24));}
        if(vW.x>900.){irradiance=PI*(vec3(.34,.26,.44)*(.62+.38*wd.y)+vec3(.15,.07,.03)*max(0.,-wd.y)+vec3(1.45,1.02,.62)*gCy.r*max(0.,dot(wd,uSun))+gCy.gba*gCy.gba*3.*(.7+.3*wd.y))+beamL(wd)*.8;gLm=.25+.5*gCy.r;} // каньон: солнце, тень от скал и отсветы берём из снимка дороги сверху (canyonview.js)
        else if(vW.x>300.&&vW.z>75.){irradiance=PI*(uArA*(.65+.35*wd.y)+uArS*max(0.,dot(wd,uArD)));gLm=.6;}else if(vW.x>300.){bool in_=vW.x<429.5&&vW.x>412.7&&abs(vW.z)<4.8&&vW.y<4.15;irradiance=PI*(in_?vec3(.30,.20,.24)*(.6+.4*wd.y)+vec3(.20,.10,.05)*max(0.,wd.x)+vec3(.08,.05,.22)*max(0.,-wd.z):vec3(.07,.12,.26)*(.65+.35*wd.y)+vec3(.92,.86,.90)*max(0.,dot(wd,vec3(.547,.526,-.652))));gLm=.6;if(vW.y>30.)irradiance+=vec3(1.5,1.35,1.5)*(.6+.4*wd.y);} // планета, выше тридцати метров корабль на орбите
      #endif
      #ifdef USE_ENVMAP
        radiance+=getIBLRadiance(geometryViewDir,geometryNormal,material.roughness)*gLm;
      #endif`)
    .replace('#include <opaque_fragment>',`
      #if KIND!=11 && KIND!=10 && KIND!=8 && KIND!=9
        {vec2 iq=vM*${(1/({1:.4,14:.4,2:.7,3:.66,4:1.3,5:.8,13:.30}[k]||1)).toFixed(3)};vec3 ik=texture2D(uInk,iq*${k===13?'.34':k===1||k===5?'.62':'1.15'}).rgb;float zn=texture2D(uMask,iq*.083+.21).b,lu=dot(outgoingLight,vec3(.3,.55,.15));
        float s=ik.r*smoothstep(.36,.56,zn)*.85+ik.r*.22;s=max(s,ik.g*smoothstep(.30,.10,lu)*smoothstep(.0,.03,lu)*(.45+.4*zn));s=max(s,ik.b*smoothstep(.12,.04,lu)*.5);
        outgoingLight*=1.-clamp(s,0.,1.)*${k===14?'.30':k===4||k===6||k===12?'.62':'.8'};}
      #endif
      #if KIND!=11
        // мягкий потолок яркости: светлые стены под лампами не выгорают в белое, блики на металле остаются
        {float hi=max(outgoingLight.r,max(outgoingLight.g,outgoingLight.b)),a=mix(.46,.60,gMt),b=mix(.34,.80,gMt);if(hi>a)outgoingLight*=(a+b*(1.-exp(-(hi-a)/b)))/hi;}
      #endif
      #include <opaque_fragment>`);
  };
  m.customProgramCacheKey=()=>'bolt'+k+(o.dyn?'d':'')+(o.lm?'l':'');
  const sc={1:.4,14:.4,2:.7,3:.66,4:1.3,5:.8,8:1.6,9:1.6,13:.30}[k];m.userData.uvScale=sc||1;
  return m;
}
export function glow(mode){ // светящиеся детали: a = яркость
  return new THREE.ShaderMaterial({uniforms:U,vertexColors:true,side:THREE.DoubleSide,vertexShader:SAFE+`varying vec4 vC;varying vec3 vP;void main(){vC=color;vec4 p=vec4(position,1.);
    #ifdef USE_INSTANCING
      p=instanceMatrix*p;
    #endif
    vP=p.xyz;gl_Position=projectionMatrix*modelViewMatrix*p;}`,
  fragmentShader:SAFE+`varying vec4 vC;varying vec3 vP;uniform float uTime,uA,uB,uJ,uBeat,uClub;float h(float n){return fract(sin(n*91.7)*4375.5);}
    void main(){vec4 q=clamp(vC,0.,1.);vec3 c=pw(q.rgb,vec3(2.2));float k=q.a*q.a*9.; // у края тонкой лампы сглаживание даёт цвет за пределами 0..1: без обрезки там точка в тысячи раз ярче

    ${{A:'k*=vP.z>19.?.02+.98*uA*uA:.35+.65*uA;if(uClub>0.&&vP.z>5.&&vP.z<19.3&&abs(vP.x)<12.2)k*=.82+.62*uClub;',B:'k*=uB;',K:'float s=floor(vP.y*.8+vP.x*.5);k*=.08+.92*step(.45,fract(uTime*.8+h(s)*.5));',
      J:'k*=uJ*(.7+.3*sin(uTime*2.2+vP.y*5.))+.05;c=mix(c,c.gbr,.35+.35*sin(uTime*.6));',
      Q:'float i=floor((vP.x+.5)/.0446);float v=.3+.7*h(i+floor(uTime*7.+h(i)*3.));v=mix(v,1.,uBeat*.4);float y=(vP.y-.85)/.3;k*=uJ*step(y,v)+.04;'}[mode]}
    c*=max(k,0.);float hi=max(c.r,max(c.g,c.b));if(hi>1.2)c*=(1.2+1.9*(1.-exp(-(hi-1.2)/1.9)))/hi; // лампа светит своим цветом, а не белым пятном
    gl_FragColor=vec4(c,1.);}`});
}
// экраны: картинка со второго листа светится сама, по ней бегут строки
export function screenMat(map,lines=true){return new THREE.ShaderMaterial({uniforms:{...U,map:{value:map}},vertexShader:SAFE+'varying vec2 vU;varying vec3 vP;void main(){vU=uv;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+`uniform sampler2D map;uniform float uA,uTime;varying vec2 vU;varying vec3 vP;void main(){vec2 u=vU;vec4 t=texture2D(map,u);${lines?'float l=.82+.18*sin(vP.y*900.)*(1.-smoothstep(.9,2.6,fwidth(vP.y*900.)));float r=smoothstep(.06,.0,abs(fract(vP.y*1.3+uTime*.22)-.5));':'float l=.8,r=0.;if(t.a<.1)discard;'}gl_FragColor=vec4(pw(t.rgb,vec3(1.15))*(1.5*l+.5*r)*uA+.01,1.);}`});}
// «Только космос», три прохода по одному стеклу. markMat: помечает точки, где стекло ничем не заслонено. voidMat: в помеченных точках стирает
// всё, что нарисовано за окном (глубина на бесконечность), небо рисуется следом. shutMat: глубина возвращается на стекло
export const markMat=()=>new THREE.ShaderMaterial({colorWrite:false,depthWrite:false,stencilWrite:true,stencilRef:1,stencilZPass:THREE.ReplaceStencilOp,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});
export const voidMat=()=>new THREE.ShaderMaterial({depthFunc:THREE.AlwaysDepth,stencilWrite:true,stencilRef:1,stencilFunc:THREE.EqualStencilFunc,stencilZPass:THREE.ZeroStencilOp,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.,0.,0.,1.);gl_FragDepth=1.;}'});
export const shutMat=()=>new THREE.ShaderMaterial({transparent:true,colorWrite:false,depthWrite:true,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'void main(){gl_FragColor=vec4(0.);}'});
export function signMat(X){return new THREE.ShaderMaterial({uniforms:{...U,map:{value:X.decals}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:SAFE+'varying vec2 vU;void main(){vU=uv;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+`uniform sampler2D map;uniform float uA,uTime;varying vec2 vU;void main(){vec4 t=texture2D(map,vU);float x=vU.x;float f=1.;if(x>.555&&x<.615)f=.35+.65*step(.2,fract(sin(floor(uTime*9.))*437.5));gl_FragColor=vec4(t.rgb*t.a*(2.6*uA+.2)*f,1.);}`});}

// ───────────── пар и пыль ─────────────
export function steam(list,low){
  const per=low?9:16,n=list.length*per,g=new THREE.InstancedBufferGeometry();g.index=new THREE.BufferAttribute(new Uint16Array([0,1,2,0,2,3]),1);g.setAttribute('position',new THREE.BufferAttribute(new Float32Array([-1,-1,0,1,-1,0,1,1,0,-1,1,0]),3));
  const o=new Float32Array(n*3),d=new Float32Array(n*3),s=new Float32Array(n*3);let i=0;for(const[q,p]of list.entries())for(let k=0;k<per;k++,i++){o.set(p.p,i*3);d.set(p.d,i*3);s.set([k/per,p.k||1,q],i*3);}
  g.setAttribute('aO',new THREE.InstancedBufferAttribute(o,3));g.setAttribute('aD',new THREE.InstancedBufferAttribute(d,3));g.setAttribute('aS',new THREE.InstancedBufferAttribute(s,3));g.instanceCount=n;
  const m=new THREE.Mesh(g,new THREE.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,vertexShader:SAFE+`attribute vec3 aO,aD,aS;varying vec2 vU;varying float vA,vS;uniform float uTime,uShake;float h(float n){return fract(sin(n*78.2)*4375.8);}
    void main(){float c=uTime*.42+aS.x+aS.z*.31,l=fract(c),id=floor(c)+aS.x*50.+aS.z*9.;float on=smoothstep(.15,.6,sin(uTime*.23+aS.z*2.1)+.45+uShake*2.);vec3 j=vec3(h(id),h(id+1.),h(id+2.))-.5;
    vec3 p=aO+(aD*(1.-exp(-l*3.))*1.5+vec3(0.,.55*l*l,0.)+j*(.12+l*.75))*aS.y;float sz=(.07+l*.62)*aS.y;float a=h(id+4.)*6.3+l*1.2;vec2 q=mat2(cos(a),sin(a),-sin(a),cos(a))*position.xy;vec4 v=viewMatrix*vec4(p,1.);v.xy+=q*sz;vU=position.xy;vS=h(id+6.);vA=smoothstep(0.,.08,l)*pw(1.-l,1.6)*.30*on*smoothstep(.25,1.2,-v.z);gl_Position=projectionMatrix*v;}`,
    fragmentShader:SAFE+`varying vec2 vU;varying float vA,vS;uniform float uA;float h(vec2 p){return fract(sin(dot(p,vec2(12.98,78.2)))*43758.5);}float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1,0)),f.x),mix(h(i+vec2(0,1)),h(i+vec2(1,1)),f.x),f.y);}
    void main(){float r=length(vU);float a=smoothstep(1.,.1,r)*(.35+.9*n(vU*2.3+vS*20.))*vA;gl_FragColor=vec4(vec3(.62,.55,.52)*(.3+.6*uA),a);}`}));m.frustumCulled=false;m.renderOrder=20;return m;}
export function dust(n){const g=new THREE.BufferGeometry(),p=new Float32Array(n*3),s=new Float32Array(n);for(let i=0;i<n;i++){p.set([Math.random()*23-11.5,Math.random()*7.4+.2,Math.random()*15-7.5],i*3);s[i]=Math.random();}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('aR',new THREE.BufferAttribute(s,1));
  const m=new THREE.Points(g,new THREE.ShaderMaterial({uniforms:{...U,uFall:{value:0}},transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,vertexShader:SAFE+`attribute float aR;varying float vA;uniform float uTime,uFall;void main(){vec3 p=position;p.y=mod(p.y-uTime*(.02+.03*aR)-uFall*(.5+aR),7.6)+.1;p.x+=sin(uTime*.2+aR*60.)*.4;p.z+=cos(uTime*.17+aR*40.)*.4;vec4 v=viewMatrix*vec4(p,1.);gl_Position=projectionMatrix*v;gl_PointSize=clamp((6.+8.*aR)/-v.z,1.,5.);vA=(.15+.5*aR)*smoothstep(12.,3.,-v.z);}`,fragmentShader:SAFE+'varying float vA;uniform float uA;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(vec3(1.,.8,.58)*uA,smoothstep(.5,.1,r)*vA*.5);}'}));m.frustumCulled=false;m.renderOrder=21;return m;}
export function cone(r0,r1,h,c,k){const g=new THREE.CylinderGeometry(r0,r1,h,28,1,true);g.translate(0,-h/2,0);return[g,new THREE.ShaderMaterial({uniforms:{...U,uC:{value:new THREE.Color(c).multiplyScalar(k)}},transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,vertexShader:SAFE+`varying vec2 vU;varying vec3 vN,vV;void main(){vU=uv;mat4 m=modelMatrix;
  #ifdef USE_INSTANCING
    m=modelMatrix*instanceMatrix;
  #endif
  vec4 w=m*vec4(position,1.);vN=nz(mat3(m)*normal);vV=nz(cameraPosition-w.xyz);gl_Position=projectionMatrix*viewMatrix*w;}`,fragmentShader:SAFE+'varying vec2 vU;varying vec3 vN,vV;uniform vec3 uC;uniform float uA;void main(){float f=pw(abs(dot(nz(vN),nz(vV))),2.2);gl_FragColor=vec4(uC*f*pw(vU.y,1.7)*uA,1.);}'})];}

// Цвет кадра: контуры тушью, тени в углах, свечение, настроение корабля. Итог уже в цветах экрана, в прозрачности лежит 1/расстояние
export const GRADE={uniforms:{uDim:{value:1},tDiffuse:{value:null},tDepth:{value:null},tB:{value:null},uBl:{value:.2},uAO:{value:0},uGl:{value:0},uSt:{value:0},uUp:{value:new THREE.Vector3(0,1,0)},uN:{value:0},uJ:{value:new THREE.Vector2()},uP:{value:new THREE.Vector2(1,1)},uEdge:{value:1},uF:{value:800},uFx:{value:new THREE.Vector4()},uWarm:{value:new THREE.Vector4()},uTip:{value:new THREE.Vector4()},uT:{value:0},uRes:{value:new THREE.Vector2(1,1)},uFade:{value:1},uZ:{value:1},uFog:{value:new THREE.Vector4(0,0,0,0)}},
  fragmentShader:`uniform sampler2D tDiffuse,tDepth,tB;uniform float uDim,uEdge,uF,uZ,uBl,uAO,uN,uT,uGl,uSt;uniform vec3 uUp;uniform vec4 uFx,uWarm,uFog,uTip;uniform vec2 uRes,uP;varying vec2 vU;
  vec3 aces(vec3 c){mat3 a=mat3(.59719,.076,.0284,.35458,.90834,.13383,.04823,.01566,.83777),b=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);c=a*c;c=(c*(c+.0245786)-.000090537)/(c*(.983729*c+.4329510)+.238081);return clamp(b*c,0.,1.);}
  float iz(vec2 u){return (1.0000545-texture2D(tDepth,u).r)*16.6667;}
  vec3 at(vec2 u,float q){return vec3((u*2.-1.)*uP,-1.)/max(q,1e-4);}
  void main(){vec2 v=vU;vec4 t0=texture2D(tDiffuse,v);float raw=smoothstep(-2.,-6.,t0.a),dk=uTip.x,hk=uTip.y,tt=uTip.z;vec2 d=v-.5;float r=dot(d,d);vec3 c=ok(t0.rgb);if(c.r+c.g+c.b==0.)c=ok(texture2D(tDiffuse,v+2./uRes).rgb);
    vec3 c0=c;
    // контуры: на плоскости 1/z линейна по экрану, поэтому вторая разность не ноль только на сгибах и силуэтах
    float w=max(1.,uRes.y/820.);vec2 p=w/uRes;float q=iz(v),ql=iz(v-vec2(p.x,0.)),qr=iz(v+vec2(p.x,0.)),qt=iz(v+vec2(0.,p.y)),qb=iz(v-vec2(0.,p.y)),m=max(q,max(max(ql,qr),max(qt,qb)));
    float hi=max(c.r,max(c.g,c.b));
    float fr=fract(52.9829189*fract(dot(gl_FragCoord.xy+5.588238*uN,vec2(.06711056,.00583715))));vec3 P=at(v,q),X=abs(qr-q)<abs(ql-q)?at(v+vec2(p.x,0.),qr)-P:P-at(v-vec2(p.x,0.),ql),Y=abs(qt-q)<abs(qb-q)?at(v+vec2(0.,p.y),qt)-P:P-at(v-vec2(0.,p.y),qb),n=nz(cross(X,Y));
    if(uAO>.5&&q>.06&&hi<1.5){ // тени в углах и под ногами: пробы вокруг точки, каждый кадр повёрнуты иначе
      float R=.42*uZ,px=min(R*uF*q,uRes.y*.16),f=fr,o=0.;
      if(px>2.){for(float i=0.;i<12.;i++){if(i>=uAO)break;float k=(i+f)/uAO,a=6.2832*(i*.618034*1.+f+k*2.);vec2 u=v+vec2(cos(a),sin(a))*px*(.08+.92*k)/uRes;vec3 e=at(u,iz(u))-P;float l=dot(e,e);o+=max(0.,dot(e,n)-.012-.004/q)/(l+.004)*smoothstep(R*R,0.,l);}
        o=min(1.,o*R*2.1/uAO);c*=1.-o*.62*smoothstep(.06,.12,q)*(1.-smoothstep(.7,1.5,hi))*(1.-raw);}}
    if(uGl>0.&&q>.045&&q<2.5){float fl=smoothstep(.955,.985,dot(n,uUp))*(1.-raw); // натёртый пол: в нём видно неон, людей и мебель
      if(fl>0.){vec3 V0=normalize(P);float cs=max(0.,-dot(V0,uUp));float a=6.2832*fract(fr*7.31+.37),e=fr*fr*.030;vec3 N=normalize(uUp+vec3(cos(a),0.,sin(a))*e),R=reflect(V0,N),s=vec3(0.);float L=mix(3.,11.,smoothstep(.8,.1,cs)),hit=0.,t0r=0.;
        for(float i=0.;i<24.;i++){if(i>=uSt)break;float t=.05+L*pow((i+fr)/uSt,1.7);vec3 Q=P+R*t;if(Q.z>-.05)break;vec2 u=Q.xy/(-Q.z*uP)*.5+.5;if(u.x<0.||u.x>1.||u.y<0.||u.y>1.)break;float zs=1./max(iz(u),1e-4),dz=-Q.z-zs;
          if(dz>0.&&dz<.10+(t-t0r)*1.15){float lo=t0r,hh=t;for(int j=0;j<4;j++){float mm=(lo+hh)*.5;vec3 W=P+R*mm;vec2 y=W.xy/(-W.z*uP)*.5+.5;if(-W.z>1./max(iz(y),1e-4))hh=mm;else lo=mm;}Q=P+R*hh;u=Q.xy/(-Q.z*uP)*.5+.5;vec2 g=smoothstep(vec2(0.),vec2(.10),u)*smoothstep(vec2(0.),vec2(.10),1.-u);s=min(ok(texture2D(tDiffuse,u).rgb),vec3(6.));hit=g.x*g.y*smoothstep(L*1.05,L*.55,t);break;}t0r=t;}
        float F=.07+.62*pow(1.-cs,3.);c=c*(1.-F*.45*fl*uGl*hit)+s*hit*F*fl*uGl;}}
    c+=ok(texture2D(tB,v).rgb)*uBl;
    if(uEdge>0.&&m>=.012*uZ){float e=(abs(ql+qr-2.*q)+abs(qt+qb-2.*q))/m*uF/w,z=uZ/m,n=.82+.18*sin(v.x*17.+sin(v.y*13.)*2.);
      c*=1.-max(smoothstep(.55,1.9,e)*smoothstep(13.,3.5,z)*n*.72,smoothstep(14.,60.,e)*smoothstep(44.,12.,z)*(.55+.45*n))*uEdge*.88*(1.-smoothstep(1.2,3.5,max(c.r,max(c.g,c.b))));}
    if(uFog.w>0.&&q>.0012){float a=1.-exp(-uFog.w/q);c=mix(c,uFog.rgb,a*a);} // дымка планеты: чем дальше, тем синее; небо её не получает
    if(uFx.y>0.){float a=uFx.y*sin(uT*.8)*1.2;vec3 k=vec3(.57735);c=ok(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)));}
    if(hk>.004){float a=.42*hk*sin(tt*.37)+.5*hk*(r*1.6)*sin(tt*.6+r*14.);vec3 k=vec3(.57735);c=ok(c*cos(a)+cross(k,c)*sin(a)+k*dot(k,c)*(1.-cos(a)));float l=dot(c,vec3(.3,.59,.11));c=max(vec3(0.),mix(vec3(l),c,1.+.35*hk));
      float y=sin(v.x*5.+tt*.3+sin(v.y*6.-tt*.25)*1.6)*.5+.5;c+=vec3(.075,.060,.110)*hk*y*smoothstep(.02,.30,r);} // накурено: переливы и дымка по краям
    c+=c*uFx.w;if(dk>.004)c*=1.-.55*dk*smoothstep(.10,.50,r);c=mix(c,uWarm.rgb*(dot(c,vec3(.4))+.03),uWarm.a*smoothstep(.04,.42,r));c*=1.-r*.75;{float m=max(c.r,max(c.g,c.b)),l=dot(c,vec3(.3,.59,.11));c=mix(vec3(l),c,mix(.76,1.06,smoothstep(.5,2.,m))*mix(.84,1.,uDim));}{float m=max(c.r,max(c.g,c.b));c*=mix(.80-.24*smoothstep(.05,.45,m)*(1.-.7*smoothstep(1.1,2.4,m)),1.,uDim);}c=aces(c*1.12); // на борту полумрак: светлые стены и мебель гаснут сильнее, неон почти не трогаем
    c=c*c*(3.-2.*c)*.16+c*.84;c=pw(c,vec3(1./2.2));// холст мастерской в режиме рисования идёт на экран своим цветом, без настроения корабля
    if(raw>0.)c=mix(c,pw(clamp(c0,0.,1.),vec3(1./2.2)),raw);gl_FragColor=vec4(c,m);}`};
// Последний шаг, уже в точках экрана: резкость, хмель и дым (всё, что двигает картинку), едва заметное зерно, затемнение.
// uFx: x качание, y сдвиг цвета, z сила линзы, w вспышка; uTip: хмель, дым, время
export const SCREEN={fragmentShader:`uniform sampler2D tH;uniform vec2 uO;uniform float uSh,uT,uFade;uniform vec4 uFx,uTip;varying vec2 vU;
  float h(vec2 p){vec3 q=fract(vec3(p.xyx)*.1031);q+=dot(q,q.yzx+33.33);return fract((q.x+q.y)*q.z);}
  void main(){vec2 v=vU;float dk=uTip.x,hk=uTip.y,tt=uTip.z;if(uFx.x>0.)v+=vec2(sin(uT*1.7+v.y*5.),cos(uT*1.3+v.x*4.))*.011*uFx.x;
    if(dk+hk>.004){v+=vec2(sin(tt*.9+v.y*4.2)+.5*sin(tt*1.7+v.y*9.),cos(tt*.7+v.x*3.6)+.5*sin(tt*1.3+v.x*8.))*(.0062*dk+.0045*hk);vec2 q=v-.5;v=.5+q*(1.-.030*dk-.035*hk*(1.+.6*sin(tt*.5)));}
    vec2 d=v-.5,p=1./uO;float r=dot(d,d);if(uFx.z>0.){v-=d*uFx.z*.35*(1.-smoothstep(0.,.35,r));d=v-.5;}vec2 o=d*(r*.0035+uFx.y*.012);vec3 c=texture2D(tH,v).rgb;c.r=texture2D(tH,v+o).r;c.b=texture2D(tH,v-o).b;
    vec3 a=texture2D(tH,v+vec2(p.x,0.)).rgb,b=texture2D(tH,v-vec2(p.x,0.)).rgb,e=texture2D(tH,v+vec2(0.,p.y)).rgb,f=texture2D(tH,v-vec2(0.,p.y)).rgb,lo=min(c,min(min(a,b),min(e,f))),hi=max(c,max(max(a,b),max(e,f)));c=clamp(c+(c*4.-a-b-e-f)*uSh*.5,lo,hi);
    if(dk>.004){vec2 o2=vec2(cos(tt*.6),.45*sin(tt*.9))*(.004+.020*dk)*(.6+.4*sin(tt*.43));c=mix(c,texture2D(tH,v+o2).rgb*.62+texture2D(tH,v-o2*.6).rgb*.38,min(.62,.25+.45*dk)*min(1.,dk*4.));} // в глазах двоится
    if(hk>.004){vec3 s=vec3(0.);for(int i=0;i<8;i++){float a=float(i)*.785+tt*.15;s+=texture2D(tH,v+vec2(cos(a),sin(a)*1.6)*(.006+.012*hk)*(1.+float(i-(i/2)*2)*1.4)).rgb;}s*=.125;c=mix(c,s,.34*hk)+s*s*.30*hk;} // мягкий ореол
    c+=(h(gl_FragCoord.xy+fract(uT)*617.)-.5)*.009;gl_FragColor=vec4(c*uFade,1.);}`};
