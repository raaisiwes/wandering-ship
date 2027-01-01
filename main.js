import {Tipsy} from './tipsy.js';import {Post} from './post.js';import * as THREE from 'three';
import {build} from './ship.js';
import LAY from './layout.js';
import {Studio} from './atelier.js';
import {U,inkTex,material,glow,signMat,screenMat,steam,dust,cone,SAFE,voidMat,markMat,shutMat} from './look.js';
import {space,paneMat,FLY} from './space.js';import {Helm} from './helm.js';import {Jobs} from './jobs.js';import {Menu} from './menu.js';import {Cafe} from './cafe.js';import {Fang,FANGSEAT} from './fang.js';import {Top,HOOKAH} from './top.js';import {Eclipse,ECLSEAT} from './eclipse.js';import {StageShow} from './stageshow.js';import {Walker,EYE} from './walk.js';
import {Combat} from './combat.js';
import {friend,FINE,SUITS,HERO,GUY,body,setFloor} from './friend.js';import {loadHero,heroReady,loadMoves,setLights} from './hero.js';import {Feel} from './feel.js';import {prop,SMOKE} from './props.js';
import * as Snd from './sound.js';import {Store} from './store.js';
import {P,setup,merge,wire,at,nameOf,enter as play,leave,el,btn,earn} from './play.js';import {Pool} from './pool.js';import {Range} from './range.js';import {Cards} from './cards.js';
import {Show} from './show.js';import {Crowd} from './crowd.js';import {Extras,AVOID,names as passers} from './extras.js';import {Pair} from './pair.js';import {Casino} from './casino.js';import {Bar,Croupier,DRINKS,drinkProp} from './bar.js';import {Arcade,demo} from './arcade.js';import {Voice} from './voice.js';import {Dub} from './dub.js';import {WEAR,wearOk} from './wear.js';import {Box} from './box.js';import {Shops,HOME,SELLERS} from './shops.js';import {Easel} from './easel.js';import {loadCat} from './catrig.js';import {Cat} from './cat.js';import {LINES,WHO} from './lines.js';
import {Vessel} from './vessel.js';import {Net,netRoom,netWeb,newCode} from './net.js';import {ZN,ALL,BOUND,zoneOf,cellOf,seen,samples} from './zones.js';import {Doors} from './doors.js';import {Fountain} from './fountain.js';import {Teleport} from './teleport.js';import {Choose} from './choose.js';import './sinka.js';import {Drive} from './drive.js';

const $=i=>document.getElementById(i),Q=new URLSearchParams(location.search),DEV=Q.has('dev'),TOUCH=matchMedia('(pointer:coarse)').matches,LIGHTMAP=6,GAIN=5;
const LS={get(k,d){try{const v=localStorage.getItem('bolt.'+k);return v===null?d:JSON.parse(v);}catch(e){return d;}},set(k,v){try{localStorage.setItem('bolt.'+k,JSON.stringify(v));}catch(e){}}};
const calm=matchMedia('(prefers-reduced-motion: reduce)').matches;
// 0 авто, 1 легче, 2 средне, 3 красиво. Лёгкие детали выбираются при загрузке, остальное меняется сразу
let gfx=LS.get('gfx',0)|0;const low=Q.has('low')||gfx===1||gfx===0&&TOUCH;

// ───────────── загрузка ─────────────
let done=0,total=1;const bar=()=>{$('load').style.setProperty('--p',Math.min(1,done/total));};
const nap=()=>new Promise(r=>setTimeout(r,0));
const canvas=$('c');let renderer;
try{renderer=new THREE.WebGLRenderer({canvas,antialias:false,powerPreference:'high-performance',stencil:false});}catch(e){$('load').hidden=true;$('nogl').hidden=false;throw e;}
// чем рисует браузер: без ускорения игра идёт на процессоре и тормозит на любом компьютере
const GPU=(()=>{try{const g=renderer.getContext(),x=g.getExtension('WEBGL_debug_renderer_info');return String(g.getParameter(x?x.UNMASKED_RENDERER_WEBGL:g.RENDERER)).replace(/^ANGLE \((.*)\)$/,'$1').slice(0,90);}catch(e){return'';}})(),SOFT=/swiftshader|llvmpipe|softpipe|basic render|software/i.test(GPU);
renderer.outputColorSpace=THREE.LinearSRGBColorSpace;renderer.toneMapping=THREE.NoToneMapping;renderer.info.autoReset=false;
// ближние стены рисуются первыми, и всё, что за ними, видеокарта уже не считает. Внутри двух метров порядок по материалу, чтобы реже их переключать
const depth=q=>{const u=q.object.userData;return(u.zone?u.d:.12/Math.max(1e-5,1-q.z))/2|0;};
renderer.setOpaqueSort((a,b)=>a.groupOrder-b.groupOrder||a.renderOrder-b.renderOrder||depth(a)-depth(b)||a.material.id-b.material.id||a.z-b.z||a.id-b.id);
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(70,1,.06,1100);cam.rotation.order='YXZ';scene.add(cam);
const X={},ver=f=>f+(window.TEXV&&TEXV[f]?'?v='+TEXV[f]:''); // на сайте у файлов есть метка версии (tools/site.mjs)
const again=async f=>{for(let k=0;;k++)try{return await f();}catch(er){if(k>2)throw er;await new Promise(r=>setTimeout(r,700*(k+1)));}};
const json=n=>again(async()=>{const r=await fetch(ver(`tex/${n}.json`));if(!r.ok)throw Error(n+' '+r.status);return r.json();});
// жители бара догружаются, когда уже можно ходить
const SM=gfx===3?'':low?'_s':'_m'; // раскраска жителей: на телефоне вчетверо легче, на компьютере вдвое, полная только в «Красиво»
async function npcs(){try{await loadCat(()=>json('cat'));cat=ctx.cat=new Cat(ctx,K,crowd);}catch(e){console.warn('кошка не загрузилась',e);}const ex=passers(low),own=['gear','beard','rita','smoke','gek','mira','klyk','shtop','stil','cherry','umbra','polov','rulet','nova','vega','lira','kometa','elektra',...(low?[]:['adara','maya']),'bosun','punk','alien','baron','vera',...(low?[]:['gus','doc','pilot'])],all=own.slice(0,6);own.slice(6).forEach((n,i)=>{all.push(n);if(ex[i])all.push(ex[i]);});if(!low)all.push(...SELLERS);for(const n of all){await ctx.model(n,ex.includes(n));if(ex.includes(n)&&heroReady(n))extras.add(n);await new Promise(r=>setTimeout(r,90));}}
// один человек: по очереди из npcs или сразу, когда его пора показать (бармен, продавец)
const inw=new Map();
function model(n,mid){let p=inw.get(n);if(!p){p=(async()=>{try{const[t,j]=await Promise.all([again(()=>new THREE.TextureLoader().loadAsync(ver(`tex/${n}${SM||(mid?'_m':'')}.webp`))),json(n)]);t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=low?2:4;if(front)renderer.initTexture(t);await loadHero(async()=>j,t,n);}catch(e){inw.delete(n);console.warn('не загрузился',n,e);}})();inw.set(n,p);}return p;}
async function textures(){X.ink=inkTex(low?256:512);
  const L=new THREE.TextureLoader(),an=Math.min(low?4:8,renderer.capabilities.getMaxAnisotropy());
  const list=[['hull_rust','jpg',1],['hull_mask','jpg'],['hull_n','jpg'],['wood','jpg',1],['wood_n','jpg'],['leather','jpg',1],['leather_n','jpg'],['tread','jpg',1],['tread_n','jpg'],['tread_r','jpg'],['grate','png',1],['chain','png',1],['decals','webp',1],['decals2','webp',1],['decals3','webp',1],['decals4','webp',1],['decals5','webp',1],['photos','webp',1],['decals7','webp',1],['planet','webp'],['moon','webp'],['light','webp',1],['light_b','webp',1],['hull_out','webp',1],['hull_out_b','webp',1],['inside','webp'],['hero','webp',1],['guy','webp',1]];
  total=list.length+6;
  await Promise.all(list.map(async([n,e,s])=>{let t;for(let k=0;;k++)try{t=await L.loadAsync(ver(`tex/${n}.${e}`));break;}catch(er){if(k>2)throw er;await new Promise(r=>setTimeout(r,700*(k+1)));}
    if(s)t.colorSpace=THREE.SRGBColorSpace;const lm=n.startsWith('light')||n.startsWith('hull_out');if(!lm&&n!=='inside'&&!n.startsWith('decals')&&n!=='photos')t.wrapS=t.wrapT=THREE.RepeatWrapping;t.anisotropy=lm?1:an;if(lm){t.channel=1;t.generateMipmaps=false;t.minFilter=THREE.LinearFilter;}X[n]=t;done++;bar();}));
  await loadMoves(()=>json('moves'));await Promise.all(['hero','guy'].map(async n=>{await loadHero(()=>json(n),X[n],n);done++;bar();}));
}

// ───────────── сборка корабля ─────────────
let K;const world=new THREE.Group(),world2=new THREE.Group(),world3=new THREE.Group(),world4=new THREE.Group(),folk=new THREE.Group(),lod=[],plain=[],zones=[],dyn={},mats={};scene.add(world,world2,world3,world4,folk);world2.visible=world3.visible=world4.visible=false;let W=world; // world: корабль, world2: планета, world3: арена, world4: каньон (трасса под открытым небом), folk: игроки

const isGlow=m=>/^glow/.test(m);
function geom(b,scale,lm,L=LAY){const g=new THREE.BufferGeometry(),n=b.p.length/3;g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(b.p),3));
  const nn=new Int8Array(n*4);for(let i=0;i<n;i++)for(let k=0;k<3;k++)nn[i*4+k]=Math.max(-127,Math.min(127,Math.round(b.n[i*3+k]*127)));const nb=new THREE.InterleavedBuffer(nn,4);g.setAttribute('normal',new THREE.InterleavedBufferAttribute(nb,3,0,true));
  const uv=new Float32Array(n*2);for(let i=0;i<n*2;i++)uv[i]=b.uv[i]*scale;g.setAttribute('uv',new THREE.BufferAttribute(uv,2));
  const c=new Uint8Array(n*4);for(let i=0;i<n*4;i++)c[i]=Math.max(0,Math.min(255,Math.round(b.c[i]*255)));g.setAttribute('color',new THREE.BufferAttribute(c,4,true));
  if(lm){const l=new Uint16Array(n*2),{s,r}=L;for(let i=0;i<n;i++){const k=b.ch[i];if(k<0)continue;l[i*2]=Math.round((r[k*4]+.5+b.st[i*2]*(r[k*4+2]-1))/s*65535);l[i*2+1]=Math.round((r[k*4+1]+.5+b.st[i*2+1]*(r[k*4+3]-1))/s*65535);}g.setAttribute('uv1',new THREE.BufferAttribute(l,2,true));}
  return g;}
// режет сетку на куски, чтобы невидимое не рисовалось, а мелкие детали исчезали вдали
function split(g,idx,size,mat,small,kk,fi,fk){
  const p=g.attributes.position.array,cells=new Map(),key=(x,z,y)=>cellOf(x,y,z,size);
  // стекло висит в толще стены, ближе к чужому помещению: комнату ему выбираем по лицевой стороне
  const N=/^pane/.test(mat.name)?g.attributes.normal:null,own=a=>N?key(p[a]+N.getX(a/3)*.6,p[a+2]+N.getZ(a/3)*.6,p[a+1]+N.getY(a/3)*.6):key(p[a],p[a+2],p[a+1]);
  const solid=!/^(decal|pane|sign|glow[STUV])/.test(mat.name),add=(C,k,i,I)=>{let q=C.get(k);if(!q)C.set(k,q=[]);q.push(I[i],I[i+1],I[i+2]);};
  // треугольник на границе двух помещений кладётся в оба: иначе у закрытой двери пропадает кусок рамы и виден космос
  const put=(I,V,C)=>{for(let i=0;i<I.length;i+=3){const a=(V?V[i/3]:I[i])*3,k=own(a);add(C,k,i,I);if(solid){const z=k.split('|')[0],Z=[z];samples(p,I[i],I[i+1],I[i+2],(x,y,q)=>{const o=zoneOf(x,y,q);if(!Z.includes(o)){Z.push(o);add(C,key(x,q,y),i,I);}});}}return C;};put(idx,kk,cells);const farC=fi&&put(fi,fk,new Map());
  for(const[zk,q]of cells){const s=new THREE.BufferGeometry();for(const n in g.attributes)s.setAttribute(n,g.attributes[n]);s.setIndex(new THREE.BufferAttribute(new Uint32Array(q),1));
    const bx=new THREE.Box3(),v=new THREE.Vector3();for(const i of q)bx.expandByPoint(v.fromArray(p,i*3));s.boundingBox=bx;s.boundingSphere=bx.getBoundingSphere(new THREE.Sphere());const m=new THREE.Mesh(s,mat);m.matrixAutoUpdate=false;if(/^decal/.test(mat.name))m.renderOrder=13;else if(mat.name==='paneV')m.renderOrder=4;else if(/^pane/.test(mat.name))m.renderOrder=12;W.add(m);m.userData.zone=zk.split('|')[0];zones.push(m);if(mat.name==='paneV')for(const[q,f,o]of[['mark',markMat,3],['shut',shutMat,9]]){const c=new THREE.Mesh(s,mats[q]||(mats[q]=f()));c.matrixAutoUpdate=false;c.renderOrder=o;c.userData.zone=m.userData.zone;W.add(c);zones.push(c);}if(small)lod.push(m);
    const q2=farC&&farC.get(zk);if(q2&&q2.length<q.length*.85){const f=new THREE.BufferGeometry();for(const n in s.attributes)f.setAttribute(n,s.attributes[n]);f.setIndex(new THREE.BufferAttribute(new Uint32Array(q2),1));f.boundingBox=bx;f.boundingSphere=s.boundingSphere;plain.push([m,s,f]);}}
}
const REF={value:null};
const SC={glowS:'decals2',glowT:'decals3',glowU:'decals4',glowV:'decals5',glowW:'decals7'},GL={glow:'A',glowB:'B',glowK:'K',glowJ:'J',glowQ:'Q'};
function matFor(k,o){const id=k+(o.lm?'+'+(o.sfx||''):'')+(o.dyn?'d':'');if(mats[id])return mats[id];const m=mats[id]=(GL[k]?glow(GL[k]):k==='paneV'?voidMat():k==='sign'?signMat(X):SC[k]?screenMat(X[SC[k]],k==='glowS'):/^pane/.test(k)?paneMat(X,REF,K.marks.lamps.filter(l=>l.x>-12).map(l=>new THREE.Vector3(l.x,l.y-.05,l.z)),{paneR:{r:.41},paneO:{r:1.24},paneW:{w:1.68,h:1.54},paneX:{w:1.52,h:1.75}}[k]):material(k,o.X||X,{...o,a2c:true}));m.name=k;return m;}
function make(K,o={}){const L=o.L||LAY,lm=o.lm||X.light,n0=zones.length;
  for(const[k,b]of Object.entries(K.batches)){const gl=/^(glow|sign|pane)/.test(k),mt=matFor(k,gl?{}:{...o,lm}),g=geom(b,mt.userData.uvScale||1,!gl,L);if(!gl)mt.lightMapIntensity=Math.PI*LIGHTMAP*GAIN;
    if(b.i.length)split(g,b.i,k==='hull'||k==='metal'?8:/^(leather|plain|wood)$/.test(k)?12:24,mt,false,b.k,b.f,b.fk);if(b.j.length)split(g,b.j,4,mt,true);}
  occluders(zones.slice(n0));
  for(const[n,bs]of Object.entries(K.groups)){dyn[n]=Object.entries(bs).map(([k,b])=>{const mt=matFor(k,{dyn:1}),g=geom(b,mt.userData.uvScale||1,false);g.setIndex(new THREE.BufferAttribute(new Uint32Array([...b.i,...b.j]),1));return[g,mt];});}
}
// каркас глубины: большие треугольники стен, полов и мебели одним куском на помещение. Рисуется первым и без цвета, поэтому за стенами видеокарта ничего не красит
function occluders(list){const Z={},far=new Map(plain.map(q=>[q[0],q[2]]));for(const m of list){if(!/^(hull|metal|wood|leather|tread|plain)$/.test(m.material.name)||lod.includes(m))continue;const p=m.geometry.attributes.position.array,I=m.geometry.index.array,F=far.get(m),both=F&&new Set(),key=(q,i)=>q[i]*4194304+q[i+1]-q[i]+2097152+(q[i+2]-q[i]&1023)/1024;if(F){const J=F.index.array;for(let i=0;i<J.length;i+=3)both.add(key(J,i));}
    const o=Z[m.userData.zone]||(Z[m.userData.zone]=[]);for(let i=0;i<I.length;i+=3){const a=I[i]*3,b=I[i+1]*3,c=I[i+2]*3;if(both&&!both.has(key(I,i)))continue;const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2],u=p[c]-p[a],v=p[c+1]-p[a+1],w=p[c+2]-p[a+2];if(Math.hypot(y*w-z*v,z*u-x*w,x*v-y*u)>.09)o.push(p[a],p[a+1],p[a+2],p[b],p[b+1],p[b+2],p[c],p[c+1],p[c+2]);}}
  const mt=new THREE.MeshBasicMaterial({colorWrite:false,polygonOffset:true,polygonOffsetFactor:1.5,polygonOffsetUnits:6});mt.name='occ';let n=0;for(const k in Z){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(Z[k]),3));g.computeBoundingBox();g.computeBoundingSphere();const m=new THREE.Mesh(g,mt);m.matrixAutoUpdate=false;m.renderOrder=-10;m.userData.zone=k;W.add(m);zones.push(m);n+=Z[k].length/9;}dev.occ=n;}
const grp=n=>{const g=new THREE.Group();for(const[a,b]of dyn[n])g.add(new THREE.Mesh(a,b));return g;};
const inst=(n,c,w=world)=>dyn[n].map(([g,m])=>{const q=new THREE.InstancedMesh(g,m,c);q.frustumCulled=false;w.add(q);return q;});

let disco,fans=[],lamps=[],cords,cones,beacons=[],flyby,sky,neb,dst,M4=new THREE.Matrix4(),pane;
const SHAPES=[[[0,0],[.036,0],[.04,.012],[.04,.15],[.034,.18],[.014,.215],[.013,.265],[.017,.267],[.017,.285],[0,.285]],[[0,0],[.045,0],[.05,.02],[.05,.09],[.03,.13],[.016,.15],[.015,.2],[.02,.202],[.02,.22],[0,.22]],[[0,0],[.028,0],[.031,.01],[.031,.2],[.013,.25],[.012,.32],[.016,.322],[.016,.336],[0,.336]],[[0,0],[.03,0],[.058,.035],[.06,.06],[.045,.1],[.016,.13],[.015,.2],[.022,.204],[.022,.222],[0,.222]],[[0,0],[.042,0],[.044,.01],[.03,.09],[.044,.17],[.042,.185],[.016,.21],[.016,.25],[.02,.252],[.02,.268],[0,.268]]];
function flasks(K){const lerpC=new THREE.Color();
  for(let k=0;k<5;k++){const l=K.bottles.filter(b=>b.k%5===k);if(!l.length)continue;const pr=SHAPES[k],h=pr[pr.length-1][1],g=new THREE.LatheGeometry(pr.map(p=>new THREE.Vector2(...p)),gfx===3?12:8);const u=g.attributes.uv,ps=g.attributes.position;for(let i=0;i<u.count;i++)u.setY(i,ps.getY(i)/h);
    const m=mats.glass||(mats.glass=material('glass',X,{dyn:1}));m.vertexColors=false;const q=new THREE.InstancedMesh(g,m,l.length);l.forEach((b,i)=>{const e=b.m;M4.set(e[0],e[1],e[2],e[3],e[4],e[5],e[6],e[7],e[8],e[9],e[10],e[11],0,0,0,1);q.setMatrixAt(i,M4);lerpC.setRGB(...b.c,THREE.SRGBColorSpace).multiplyScalar(b.g*1.5);q.setColorAt(i,lerpC);});q.frustumCulled=false;W.add(q);}}
function dress(){
  flasks(K);
  {const g=grp('pane');g.traverse(o=>{o.renderOrder=12;});world.add(g);disco=grp('disco');disco.position.set(...K.marks.disco);world.add(disco);}
  fans=K.marks.fans.map(p=>{const g=grp('fan');g.position.set(...p);world.add(g);return g;});
  const n=K.marks.lamps.length;lamps=inst('lamp',n);cords=new THREE.InstancedMesh(new THREE.CylinderGeometry(.011,.011,1,5).translate(0,-.5,0),new THREE.MeshBasicMaterial({color:0x0b0a09}),n);cords.frustumCulled=false;world.add(cords);
  const[cg,cm]=cone(.2,1.35,1.9,'#ffb562',.05);cones=new THREE.InstancedMesh(cg,cm,n);cones.frustumCulled=false;cones.renderOrder=19;world.add(cones);
  beacons=K.marks.beacons.map((p,i)=>{const g=grp('beacon');g.position.set(...p);world.add(g);const a=new THREE.Group();const[bg,bm]=cone(.05,.75,3.2,'#ff8a1e',.35);for(const s of[-1,1]){const c=new THREE.Mesh(bg,bm);c.rotation.z=s*Math.PI/2;c.position.y=.12;c.renderOrder=19;a.add(c);}g.add(a);g.userData={a,i};return g;});
  sky=space(X,low);scene.add(sky);flyby=grp('ship');flyby.traverse(o=>{o.renderOrder=8;});flyby.visible=false;scene.add(flyby);
  neb=sky.userData.nebula;pane=null;
  world.add(steam(K.steam,low));dst=dust(low?260:700);scene.add(dst);
}
// отражения: снимок зала изнутри простым материалом, потом размытие по шероховатости
function reflections(W,lm,pos,sky){
  const flat=new THREE.ShaderMaterial({uniforms:{lm:{value:lm}},vertexColors:true,vertexShader:'attribute vec2 uv1;varying vec2 vL;varying vec4 vC;void main(){vL=uv1;vC=color;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:SAFE+`uniform sampler2D lm;varying vec2 vL;varying vec4 vC;void main(){gl_FragColor=vec4(texture2D(lm,vL).rgb*${(LIGHTMAP*GAIN).toFixed(1)}*pw(vC.rgb,vec3(2.2))*.7,1.);}`});
  const back=[];W.children.forEach(m=>{if(m.isMesh&&!m.isInstancedMesh&&m.geometry.attributes.uv1){back.push([m,m.material]);m.material=flat;}else if(m.isInstancedMesh||m.isGroup){if(m.visible){back.push([m]);m.visible=false;}}});
  const rt=new THREE.WebGLCubeRenderTarget(low?256:512,{stencilBuffer:true,type:THREE.HalfFloatType,generateMipmaps:true,minFilter:THREE.LinearMipmapLinearFilter}),cc=new THREE.CubeCamera(.2,1000,rt);cc.position.set(...pos);sky.position.copy(cc.position);cc.update(renderer,scene);
  const pm=new THREE.PMREMGenerator(renderer);const env=pm.fromCubemap(rt.texture).texture;pm.dispose();for(const[m,t]of back)t?m.material=t:m.visible=true;flat.dispose();return[env,rt.texture];
}

// ───────────── кадр ─────────────
let comp,fin,front=null,PR=1,frames=0,slow=0,tq=0,tried=null;
// качество: [точек сцены, млн; сглаживание; точек на экране, млн; проб для теней в углах; начало свечения; шагов для отражений в полу]. Начинаем со среднего и подстраиваемся под видеокарту
const LEVELS=[[3.6,4,6,12,2,22],[2.3,4,5,10,2,18],[1.7,4,4.1,8,2,14],[1.35,4,3.4,7,4,11],[1.1,0,2.8,6,4,8],[.78,0,2.1,0,4,0],[.5,0,1.4,0,4,0]];const LV0=()=>Q.has('lv')?+Q.get('lv'):gfx?[0,4,2,0][gfx]:Math.max(low?3:1,Math.min(4,LS.get('lvl',0)|0));let lvl=LV0(),hold=0,calmT=0,upAt=12;
function pipeline(){comp=new Post(renderer,scene,cam);fin=comp;size();}
function size(){const w=innerWidth,h=innerHeight,L=LEVELS[lvl],dp=devicePixelRatio||1,fit=mp=>Math.min(dp,Math.sqrt(mp*1e6/Math.max(1,w*h)));PR=fit(L[0]);const po=Math.max(PR,fit(low?Math.min(L[2],2.4):L[2])),sw=Math.round(w*PR),sh=Math.round(h*PR);renderer.setPixelRatio(po);renderer.setSize(w,h,false);comp.size(sw,sh,canvas.width,canvas.height,{ms:low&&lvl>2?0:L[1],ao:low&&lvl>2?0:L[3],st:low?0:L[5],bd:L[4]});cam.aspect=w/h;const v=w>h?68:Math.min(88,2*Math.atan(Math.tan(33*Math.PI/180)/Math.min(1,cam.aspect*1.15))*180/Math.PI);baseFov=v;cam.fov=0;lens(v);}
let baseFov=68;const lens=v=>{if(Math.abs(cam.fov-v)<.02)return;cam.fov=v;cam.updateProjectionMatrix();fin.uniforms.uF.value=innerHeight*PR*.5*cam.projectionMatrix.elements[5];};
// раз в 0,7 с смотрим обычную длину кадра (середину, а не среднее: одиночная заминка не в счёт)
const FT=[];let fps=60,rest=40;
function pace(dt){if(document.hidden||dt>.5){FT.length=0;return;}FT.push(dt);tq+=dt;if(tq<.7||FT.length<6)return;FT.sort((a,b)=>a-b);const f=FT[FT.length>>1],lim=1/(lvl>2?42:50);FT.length=0;tq=0;fps=1/f;if(DEV&&!dev.auto||gfx)return;if(hold>0){hold--;return;}
  const set=n=>{lvl=n;size();hold=1;calmT=0;if(!TOUCH||n>1)LS.set('lvl',n);};
  if(tried){const t=tried;tried=null;if(t.up){if(f>lim){upAt*=3;set(t.from);return;}} // выше не тянет: назад и пробуем нескоро
    else if(f>t.f*.94&&++t.miss>1){set(t.from);hold=rest;rest=Math.min(2000,rest*5);return;} // меньше пикселей, а не быстрее: дело не в картинке
    else if(f>lim&&lvl<LEVELS.length-1){tried={from:f>t.f*.94?t.from:lvl,f,miss:f>t.f*.94?t.miss:0};set(lvl+1);return;}}
  if(f>lim){calmT=0;if(++slow>1&&lvl<LEVELS.length-1){slow=0;tried={from:lvl,f,miss:0};set(lvl+1);}return;}slow=0;
  if(f<1/57&&lvl>(low?2:0)&&++calmT*.7>upAt){tried={from:lvl,f,up:1};set(lvl-1);}}

// ───────────── управление ─────────────
const keys={},me={yaw:Math.PI*1.5,pitch:0,w:null,sit:null,t:0,on:false,wave:0,bob:0,eye:EYE,shake:LS.get('shake',1),sens:LS.get('sens',1),run:false,gr:false,third:false,drink:null,sip:0};
let joy=null,look=null,jumpQ=false,near=[],lead=null,hold2=0;
const editing=()=>/INPUT/.test(document.activeElement?.tagName||''),byKey=()=>{const a=document.activeElement;return a&&a.tagName==='BUTTON'&&a.matches(':focus-visible');};
addEventListener('keydown',e=>{if(editing())return;const c=e.code;if(!me.on||e.ctrlKey||e.metaKey||e.altKey)return;if((c==='Space'||c==='Enter')&&byKey())return;if(/^(Arrow|Space|Enter)/.test(c))e.preventDefault();
  if(!e.repeat){if(c==='KeyM')setMute(!mute);if(c==='KeyB'){voice.toggle();return;}}
  if(dub&&dub.up){if(c==='Escape')dub.hide();return;}if(c==='Tab'&&!byKey())e.preventDefault();if(menu&&menu.up){if(c==='Escape'){if(!e.repeat&&e.timeStamp-escT>300)menu.hide();}else if(!e.repeat)menu.key(c,true);return;}if(P.mode){if(c==='Escape'){leave();return;}if(!e.repeat&&P.mode.key)P.mode.key(c,true);return;}
  if(!e.repeat&&studio&&studio.gal.key(c))return;if(c==='Escape'||c==='Tab'){if(!e.repeat&&!front&&!(c==='Tab'&&byKey()))menu.show();return;}keys[c]=true;if(e.repeat)return;if(regrab&&!locked()){regrab=false;grab();}if(combat.on&&combat.key(c))return;if(c==='Space')jumpQ=true;if(c==='KeyE'||c==='Enter')act(0);if(c==='KeyR')act(1);if(c==='KeyF')sip();if(c==='KeyX'&&me.drink){me.drink=null;grip();}if(c==='KeyV')third();if(c==='KeyN')menu.show('map');if(c==='KeyJ')enter2(jobs);if(c==='KeyQ')me.wave=1.6;});
addEventListener('keyup',e=>{keys[e.code]=false;if(P.mode&&P.mode.key)P.mode.key(e.code,false);});addEventListener('blur',()=>{for(const k in keys)keys[k]=false;if(P.mode&&P.mode.calm)P.mode.calm();if(combat)combat.hold=combat.zoom=false;joy=look=null;stick();});
const orbiting=()=>pair&&(pair.st||pair.slot!==null&&me.third);
const turn=(dx,dy,k)=>{if(P.mode){P.mode.look&&P.mode.look(dx,dy,k);return;}if(orbiting()){pair.orb[0]-=dx*k;pair.orb[1]=Math.max(-.25,Math.min(1.25,pair.orb[1]+dy*k));return;}k*=me.sens;if(combat&&combat.on)k*=combat.sens();me.yaw-=dx*k;me.pitch=Math.max(-1.45,Math.min(1.45,me.pitch-dy*k));};
const third=()=>{me.third=!me.third;me.cut=true;toast(me.third?'Вид со стороны':'Вид из глаз');};
const locked=()=>document.pointerLockElement===canvas;
document.addEventListener('mousemove',e=>{if(me.on&&locked()&&Math.abs(e.movementX)<400)turn(e.movementX,e.movementY,.0021);});
let ours=0,escT=0,regrab=false;{const x=document.exitPointerLock;if(x)document.exitPointerLock=function(){ours=performance.now();return x.call(document);};}
document.addEventListener('pointerlockchange',e=>{const on=locked();document.body.classList.toggle('locked',on);if(on){regrab=false;return;}const mine=performance.now()-ours<700;ours=0;if(mine||TOUCH||!me.on||front)return;if(combat&&combat.on){if(!combat.busy){escT=e.timeStamp;combat.hud.pause(true);}return;}
  setTimeout(()=>{if(!document.hasFocus()||document.hidden||locked()||P.mode||dub&&dub.up||menu.up||studio&&studio.gal.carry)return;escT=e.timeStamp;menu.show();},50);});
// в полном экране Escape сначала достаётся игре, а не браузеру
document.addEventListener('fullscreenchange',()=>{const k=navigator.keyboard;if(k&&k.lock)try{document.fullscreenElement?k.lock(['Escape']).catch(()=>{}):k.unlock();}catch(e){}});
const grab=()=>{if(TOUCH||!canvas.requestPointerLock)return;try{const r=canvas.requestPointerLock();r&&r.catch&&r.catch(()=>{});}catch(e){}};
canvas.addEventListener('pointerdown',e=>{if(!me.on)return;if(document.activeElement&&document.activeElement!==document.body)document.activeElement.blur();const m=P.mode;
  if(m){if(m.ptr){m.ptr('down',e);return;}if(!m.look)return;if(e.pointerType==='mouse'){locked()?!m.mouse&&m.fire&&m.fire():grab();return;}if(m.joy&&e.clientX<innerWidth*.45&&!joy){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};stick();}else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY,m:9};try{canvas.setPointerCapture(e.pointerId);}catch(er){}return;}
  if(e.pointerType==='mouse'){if(locked()){if(!combat.on)act(0);return;}if(combat.on){grab();return;}look={id:e.pointerId,x:e.clientX,y:e.clientY,m:0};canvas.setPointerCapture(e.pointerId);return;}
  if(e.clientX<innerWidth*.45&&!joy&&!orbiting()){joy={id:e.pointerId,x:e.clientX,y:e.clientY,dx:0,dy:0};stick();}else if(!look)look={id:e.pointerId,x:e.clientX,y:e.clientY,m:0,t:performance.now()};
  try{canvas.setPointerCapture(e.pointerId);}catch(er){}});
canvas.addEventListener('pointermove',e=>{if(P.mode&&P.mode.ptr){P.mode.ptr('move',e);return;}if(joy&&e.pointerId===joy.id){let dx=e.clientX-joy.x,dy=e.clientY-joy.y;const l=Math.hypot(dx,dy),R=52;if(l>R){joy.x+=dx*(1-R/l);joy.y+=dy*(1-R/l);dx*=R/l;dy*=R/l;}joy.dx=dx/R;joy.dy=dy/R;stick();}
  else if(look&&e.pointerId===look.id){const dx=e.clientX-look.x,dy=e.clientY-look.y;look.x=e.clientX;look.y=e.clientY;look.m+=Math.abs(dx)+Math.abs(dy);turn(dx,dy,e.pointerType==='mouse'?.004:.0052);}});
const lift=e=>{if(P.mode&&P.mode.ptr){P.mode.ptr(e.type==='pointerup'?'up':'cancel',e);return;}if(joy&&e.pointerId===joy.id){joy=null;stick();}if(look&&e.pointerId===look.id){if(e.type==='pointerup'&&look.m<6&&!P.mode){if(e.pointerType==='mouse')grab();else if(near[0]&&!combat.on)act(0);}look=null;}};
for(const[n,d]of[['mousedown',true],['mouseup',false]])addEventListener(n,e=>{const m=P.mode||combat&&combat.on&&combat;if(me.on&&m&&m.mouse&&(!d||locked()))m.mouse(e.button,d);});
canvas.addEventListener('pointerup',lift);canvas.addEventListener('pointercancel',lift);canvas.addEventListener('contextmenu',e=>e.preventDefault());canvas.addEventListener('wheel',e=>{if(combat&&combat.on){e.preventDefault();if(performance.now()-(combat.wT||0)>90){combat.wT=performance.now();combat.wheel(e.deltaY>0?1:-1);}return;}if(P.mode&&P.mode.S&&P.mode.S.ui){e.preventDefault();P.mode.S.ui.wheel(e);}},{passive:false});
function stick(){const s=$('stick');s.hidden=!joy;if(joy){s.style.transform=`translate(${joy.x}px,${joy.y}px)`;s.firstElementChild.style.transform=`translate(${joy.dx*40}px,${joy.dy*40}px)`;}}
$('bAct').onclick=()=>act(0);$('bAct2').onclick=()=>act(1);$('bSip').onclick=()=>sip();$('bJump').onclick=()=>{jumpQ=true;};$('bWave').onclick=()=>{me.wave=1.6;};$('bView').onclick=()=>third();$('bMap').onclick=()=>menu.toggle('map');$('bVoice').onclick=()=>voice.toggle();

// ───────────── игры, жители, пара ─────────────
const talkers=[];let cat=null,dub,doors,ctx,show,crowd,extras,pair,casino,bar4,croup,voice={toggle(){},recv(){},talk:()=>0},modes=[],pois=[],pool=[],range,cards,arcs=[],fount,studio,helm,menu=null,jobs=null,combat=null,cafe,fang,high,ecl,stg;
function games(){
  const M=K.marks,pr=new Walker(K,[0,0,0]);setLights(K.lights);home0=pr;setFloor((x,z,y,h)=>{const a=x-Math.sin(h)*.55,b=z-Math.cos(h)*.55;return pr.floor(a,b,Math.max(pr.base(a,b)-.19,y-.68));});ctx={world,scene,cam,canvas,renderer,zones,zoneOf,low,TOUCH,LS,Snd,toast,myId,prof,Net,K,X,me,grab,grp,inst,friends,folk,leave,enter2,rec:k=>boards[k],now:0,peers:()=>peersNow,down:k=>!!keys[k],onMode(){me.cut=true;P.fresh=true;for(const k in keys)keys[k]=false;joy=look=null;stick();if(!P.mode&&me.on){if(me.game)stand();me.game=false;regrab=true;grab();}},
    coupons:()=>LS.get('coup',0)|0,coupon(n){LS.set('coup',Math.max(0,(LS.get('coup',0)|0)+n));},give,flash:v=>{fxs.flash=Math.max(fxs.flash,calm?v*.3:v);},
    board(k,v){const b=boards[k];if(v>0&&(!b||v>b[1])){boards[k]=[prof.name||'Гость',v];LS.set('boards',boards);P.S.k={n:(P.S.k?P.S.k.n:0)+1,id:myId,d:boards};}},top:k=>boards[k]?'Лучший: '+boards[k][0]+' '+boards[k][1]:''};
  ctx.did=(k,v,x)=>{if(jobs)jobs.did(k,v,x);};ctx.empty=()=>{me.drink=null;grip();};ctx.tell=tell;ctx.model=model;ctx.voiceOf=(id,s)=>dub.tell(id,s);ctx.dev=dev;ctx.self=()=>self;ctx.baseFov=()=>baseFov;ctx.feel=feel;ctx.sitting=i=>me.sit===i||peersNow.some(p=>p.s===i+1);ctx.capt=()=>cards&&cards.hold();ctx.capThr=()=>cards.thr('b1');ctx.greet=l=>{if(me.on&&!P.mode&&!(talk&&ctx.now<talk.till+6))chat(l);};ctx.talkers=talkers;setup(ctx);voice=new Voice(ctx);dub=new Dub(ctx);if(Object.keys(boards).length)P.S.k={n:1,id:myId,d:boards};
  P.hooks.k=d=>{if(!d||typeof d!=='object')return false;let more=false;for(const k of['hr','hk','hc','a0','a1','a2']){const q=d[k],b=boards[k],ok=Array.isArray(q)&&typeof q[0]==='string'&&Number.isFinite(q[1])&&q[1]>0&&q[1]<1e7;if(ok&&(!b||q[1]>b[1]))boards[k]=[q[0].slice(0,14),Math.round(q[1])];else if(b&&(!ok||b[1]>q[1]))more=true;}LS.set('boards',boards);if(more)setTimeout(()=>{P.S.k={n:P.S.k.n+1,id:myId,d:boards};},50);return true;};
  pool=M.pool.map((T,i)=>new Pool(ctx,i,T,i?'#4c1a3a':'#0d4638'));range=new Range(ctx,M.range);cards=new Cards(ctx,M.cards);fount=new Fountain(ctx,M.fount);arcs=M.arcades.map((q,i)=>{const a=new Arcade(ctx,q,i);a.zone=zoneOf(...a.c0);return a;});ctx.using=p=>[...arcs,...(casino?casino.m:[])].some(m=>{const c=m.c0,x=c.x===undefined?c[0]:c.x,z=c.z===undefined?c[2]:c.z;return Math.hypot(x-p[0],z-p[2])<1.05&&(P.mode===m||at(m.k).length>0);});
  doors=new Doors(ctx,K);show=new Show(ctx,K);crowd=new Crowd(ctx,K,X);crowd.nav.avoid=AVOID;extras=new Extras(ctx,K,crowd);pair=new Pair(ctx,M.bed);casino=new Casino(ctx,K);bar4=new Bar(ctx);cafe=new Cafe(ctx);fang=new Fang(ctx);high=new Top(ctx);ecl=new Eclipse(ctx);stg=new StageShow(ctx,K);croup=casino.croup=new Croupier(ctx,M.roul,casino.roul);ctx.stick=()=>joy;ctx.calm=calm;ctx.sayAt=(k,s,pos)=>{const l={p:[0,0,0],get at(){return pos();},h:-.35};const p=pos();if(!p)return;const d=dub.play(k,p);talk={l,s,till:ctx.now+Math.max(2.4+s.length*.05,d?d.len+.7:0)};if(!d)Snd.fx('hop',p,.4);};ctx.box=new Box(ctx,crowd,X);ctx.talkOf=()=>talk;ctx.speak=l=>chat(l);ctx.crowdPuff=(l,t)=>{const v=new THREE.Vector3();if(t>(l.smT||0)){l.smT=t+.36;l.f.held.userData.tip.getWorldPosition(v);crowd.puff([v.x,v.y,v.z],.02,1,3.6,.05);}};ctx.hearts=n=>pair.hearts(n);ctx.ZN=ZN;ctx.canvas=canvas;ctx.easel=new Easel(ctx,HOME.find(h=>h.id==='easel').at);ctx.shops=new Shops(ctx);ctx.drive=new Drive(ctx,K);studio=ctx.studio=new Studio(ctx,M.easels);ctx.travel=travel;ctx.enter=m=>enter2(m);helm=ctx.helm=new Helm(ctx);jobs=ctx.jobs=new Jobs(ctx);ctx.pitBuild=pitBuild;ctx.pitLand=pitLand;ctx.ferry=ferry;ctx.turn=turn;ctx.jump=()=>{jumpQ=true;};ctx.bolts=()=>P.bolts;ctx.spend=c=>earn(-c,'');Object.defineProperty(ctx,"fin",{get:()=>fin.uniforms});ctx.arenaFog=()=>{if(arena&&here===arena)arena.enter(true,fin.uniforms);};ctx.crown=s=>{crownT=ctx.now+s;};combat=ctx.combat=new Combat(ctx);modes=[helm,helm.chart,jobs,...studio.B,...pool,range,cards,...arcs,ctx.box,ctx.shops,ctx.easel,ctx.drive];
  const box=(x,z,hx,hz)=>w=>Math.hypot(Math.max(0,Math.abs(w.x-x)-hx),Math.max(0,Math.abs(w.z-z)-hz)),who=k=>at(k).length,P2=P2p=(m,l,o)=>pois.push({l:()=>l(who(m.k)),f:()=>enter2(m),...o});
  pool.forEach((p,i)=>{const T=M.pool[i];P2(p,n=>n?'Сыграть вместе в бильярд':'Сыграть в бильярд',{x:T.x,y:0,z:T.z,d:box(T.x,T.z,.68,1.25),r:.95,dot:.2});});
  P2(cards,n=>n?'Сесть к игрокам':'Сыграть в карты',{x:M.cards.x,y:0,z:M.cards.z,r:1.75,dot:.35});P2(range,()=>'Пострелять в тире',{x:M.range.cx,y:0,z:M.range.z,d:box(M.range.cx,M.range.z-.4,1.6,.1),r:.95,dot:.3});
  arcs.forEach(a=>P2(a,n=>n?a.title+': вместе':'Играть: '+a.title,{x:a.c0[0]+a.nn[0]*.12,y:0,z:a.c0[2]+a.nn[2]*.12,r:1.15,dot:.55}));casino.m.forEach(m=>P2(m,()=>'Играть: '+m.title,{x:m.q.x,y:0,z:m.q.z+.15,r:1.35,dot:.55}));
  {const R=M.ring,go=b=>()=>{ctx.box.enter(b);enter2(ctx.box);};pois.push({x:R.x,y:0,z:R.z,d:box(R.x,R.z,R.r+.42,R.r+.42),r:1.2,dot:.3,l:()=>ctx.box.mate()?'Выйти на ринг ко второму игроку':'Выйти на ринг',f:go(-1)});M.bags.forEach((p,i)=>pois.push({x:p[0],y:0,z:p[2],r:1.35,dot:.4,l:()=>'Побить грушу',f:go(i)}));}
  M.shops.forEach((q,i)=>pois.push({x:q.b[0],y:0,z:q.b[2],r:1.95,dot:.35,l:()=>'Посмотреть товары: '+q.n,f:()=>enter2(ctx.shops.at(i))}));pois.push({x:-13.2,y:3.8,z:-3.4,r:1.3,dot:.55,l:()=>'Открыть шкаф',f:()=>enter2(ctx.shops.at(-1))});pois.push({x:-13.02,y:3.8,z:-7.1,r:1.35,dot:.4,get off(){return!ctx.home.own.has('easel');},l:()=>who('e')?'Рисовать вместе':'Рисовать',f:()=>enter2(ctx.easel)},{x:-18.4,y:3.8,z:-3.4,r:1.3,dot:.5,get off(){return!ctx.home.own.has('globe');},l:()=>'Потрясти снежный шар',f:()=>ctx.home.shake()});
  P2(casino.roul,n=>n?'К рулетке, вдвоём':'К рулетке',{x:M.roul.x,y:0,z:M.roul.z,d:box(M.roul.x,M.roul.z,1.5,.68),r:.85,dot:.25});P2(bar4,()=>'Заказать выпить',{x:8.1,y:0,z:0,d:w=>bar4.near(w)?.55:9,r:1,dot:-1});P2(cafe,()=>'Заказать еду',{x:-16.6,y:3.8,z:-1.4,d:w=>cafe.near(w)?.55:9,r:1,dot:-1});P2(fang,()=>'Заказать в баре «Пасть»',{x:-7.2,y:-1,z:15.9,d:w=>fang.near(w)?.55:9,r:1,dot:-1});P2(high,()=>'Заказать в баре «Выше некуда»',{x:8,y:3.8,z:-5.2,d:w=>high.near(w)?.55:9,r:1,dot:-1});P2(ecl,()=>'Заказать в баре «Затмение»',{x:7.95,y:-1,z:15.9,d:w=>ecl.near(w)?.55:9,r:1,dot:-1});
  studio.B.forEach(b=>P2(b,n=>n?'Рисовать вместе':'Рисовать на холсте',{x:b.x,y:b.y,z:b.z,r:1.75,dot:.35}));
  P2(helm,n=>n?'За штурвалом '+(nameOf(at('h')[0].id)||'второй игрок'):'Встать к штурвалу',{x:M.wheel.p[0],y:4.7,z:M.wheel.p[2],r:1.5,dot:.35,f:()=>at('h').length?toast('Штурвал занят. Помогите у стола с голограммой'):enter2(helm)});P2(helm.chart,n=>n?'К голограмме, вдвоём':'К столу штурмана',{x:M.holo.x,y:3.5,z:M.holo.z,r:2.35,dot:.3});pois.push({x:21.55,y:4.7,z:-18.35,r:1.35,dot:.6,l:()=>'Ударить в рынду',f:()=>helm.bell()},{x:14.8,y:3.8,z:-3.1,r:1.5,dot:.45,l:()=>'Карта корабля',f:()=>menu.show('map')},{x:16.1,y:0,z:5.0,r:1.6,dot:.35,l:()=>'Карта корабля',f:()=>menu.show('map')});
  Object.assign(ctx,{rename,pick,tipsy,drinkName:i=>DRINKS[i].n,invite:()=>$('copy').click()});menu=ctx.menu=new Menu(ctx);modes.push(menu);choose=new Choose(ctx);modes.push(choose);const ship={l:()=>combat.invite()?'В бой, вас ждут':'Портал: планета или арена',f:()=>combat.invite()?jobs.fight():enter2(choose),l2:()=>'Выбрать, куда лететь',get f2(){return combat.invite()?()=>enter2(choose):null;}};
  tele=ctx.tele=new Teleport(ctx,{pad:M.tele0,con:M.tele0c,world,world2,land,settle,ferry,ship,menu:choose,poi:q=>pois.push(q),away:()=>!!here&&here===planet,free:()=>me.on&&me.sit===null&&!P.mode&&pair.slot===null&&!pair.st});ctx.canBuild=()=>canBuild();ctx.drive.pois(pois);{const p=M.cabdoor;pois.push({x:p[0],y:p[1],z:p[2],r:1.5,dot:.35,l:()=>doors.by.cab.to?'Закрыть дверь':'Открыть дверь',f:()=>doors.toggle()});}
  const j=M.juke;pois.push({x:j[0],y:j[1]-1.1,z:j[2],r:1.7,dot:.4,l:()=>juke.on?(juke.k<2?'Другая песня':juke.k<3?'Клубный микс на весь корабль':juke.k<4&&Snd.hasOwn()?'Ваша музыка':'Выключить музыку'):'Включить музыку',f:nextSong},{x:-17.64,y:3.8,z:-6.48,r:1.75,dot:.45,l:()=>show.ch<0?'Включить телевизор':'Другой канал',f:()=>show.next()},{x:M.bed.x,y:3.8,z:M.bed.z,d:box(M.bed.x,M.bed.z,.9,1.0),r:.8,dot:.1,l:()=>peersNow.some(m=>m.l)?'Лечь рядом':'Прилечь',f:lieDown});
}
const tipsy=new Tipsy(s=>toast(s));const boards=LS.get('boards',{})||{},fxs={warm:0,neb:0,float:0,nova:0,hole:0,beer:0,cocoa:0,flash:0};
function enter2(m){if(combat.on||combat.busy)return;if(m===cards){const opp={39:41,40:42,41:39,42:40},vs=[39,40,41,42].filter(i=>peersNow.some(p=>p.s===i+1)).map(i=>opp[i]).find(i=>!ctx.sitting(i)),s=vs!==undefined?vs:[42,41,39].find(i=>!taken(i));if(s===undefined){toast('За столом нет места');return;}if(me.sit!==null)stand();sitOn(s);me.w.x=K.seats[s][0];me.w.z=K.seats[s][2];me.game=true;}
  else if(!m.bar&&!m.keep){if(me.sit!==null)stand();$('toast').classList.remove('on');const s=m.stand&&m.stand();if(s){me.w.x=s[0];me.w.y=s[1];me.w.z=s[2];me.yaw=s[3];me.pitch=0;me.w.vx=me.w.vz=me.w.vy=0;}}play(m);}
// перенестись по карте: экран темнеет, шипит шлюз, и вы на месте
function travel(p){const f=$('fade');if(me.sit!==null)stand();if(pair.slot!==null)getUp();if(pair.st)pair.stop();f.classList.add('on');Snd.fx('air',null,1);setTimeout(()=>{Object.assign(me.w,{x:p[0],y:p[1],z:p[2],vx:0,vz:0,vy:0,ground:true,climb:false});me.yaw=p[3];me.pitch=0;me.cut=true;me.third=false;setTimeout(()=>f.classList.remove('on'),90);},240);}
const dSeat=i=>Math.hypot(K.seats[i][0]-me.w.x,K.seats[i][2]-me.w.z);
function lieDown(){if(me.sit!==null)stand();pair.lie();me.yaw=0;me.pitch=-.04;me.third=false;me.cut=true;me.drink=null;grip();toast(TOUCH?'Кнопка со человечком: вид со стороны':'V: вид со стороны, R: телевизор');}
// напитки: стакан в руке, глотки, действие
let mug=null,mugK='';const grip=()=>{const d=me.drink,k=d?''+d.i:'';if(k===mugK)return;mugK=k;if(mug){cam.remove(mug);mug.traverse(o=>{if(o.geometry)o.geometry.dispose();});mug=null;}if(d){const q=DRINKS[d.i];mug=prop(q.k,q.c||undefined);mug.scale.setScalar(.62);mug.traverse(o=>{o.frustumCulled=false;});cam.add(mug);}};
function give(i){me.drink={i,s:5};me.sip=0;grip();const fx=DRINKS[i].fx;toast(DRINKS[i].n+(TOUCH?'':fx==='eat'?'. F: откусить':fx==='hug'?'. F: обнять, X: убрать':fx==='smell'?'. F: понюхать, X: убрать':fx==='smoke'?'. F: затянуться, X: убрать':'. F: отпить'));}
function sip(){const d=me.drink;if(d&&me.mask){toast('В маске не выпить. Сначала снимите');return;}if(!d||me.sip>0||P.mode&&!P.mode.bar||pair.st||pair.slot!==null)return;me.sip=d.i===HOOKAH?2.7:1.5;me.gulp=false;}
// дым от сигареты и сигары, выдох, шланг кальяна: одинаково у своего тела и у второго игрока
const smV=new THREE.Vector3();
function smokeOf(f,d,t,fp){const q=d&&DRINKS[d[0]];if(!q||q.fx!=='smoke'||!f.held||!f.root.visible||!crowd){f.smk=0;return;}const tip=f.held.userData.tip;if(q.k==='hook')crowd.hose(f,t);else if(tip&&t>(f.smT||0)){f.smT=t+.34;tip.getWorldPosition(smV);crowd.puff([smV.x,smV.y,smV.z],.02,1,3.6,.05);}
  if(d[1]){if(q.k==='hook'){crowd.drag(t);if(!f.smk)Snd.fx('bubble',fp?null:K.marks.hookah,fp?1:.7);}f.smk=1;}else if(f.smk){f.smk=0;const a=fp?me.yaw:f.S.yaw,s=Math.sin(a),c=Math.cos(a);if(fp)smV.copy(cam.position).add(q.k==='hook'?V3.set(-s*.20,-.10,-c*.20):V3.set(-s*.42,-.13,-c*.42));else if(f.hero){f.hero.head.getWorldPosition(smV);smV.x-=s*.16;smV.z-=c*.16;}else return;if(q.k==='hook'){const p=me.pitch,e=Math.cos(p);if(fp)V3.set(-s*e,Math.sin(p)+.06,-c*e);else crowd.lips(f.hero,smV,V3);crowd.blow(smV.toArray(),V3.toArray(),84,1.6,7.5,2.1,fp?1.9:2.5);Snd.fx('blow',fp?null:[smV.x,smV.y,smV.z],fp?1:.7);}else crowd.puff([smV.x,smV.y,smV.z],-.5*s,6,5,.7);}}
function drinkFx(dt,t){
  if(me.sip>0){me.sip-=dt;const d=me.drink;if(d&&!me.gulp&&me.sip<.9){me.gulp=true;const q=DRINKS[d.i],k=q.fx;tipsy.sip(q);if(d.i===HOOKAH)ctx.did('hook');const toy=k==='hug'||k==='smell';if(!toy&&k!=='smoke'&&combat)combat.tonic(q);if(!toy&&d.i!==HOOKAH)d.s--;if(k!=='smoke')Snd.fx(k==='eat'?'crunch':toy?'hop':'gulp',null,k==='eat'?1.3:.8);if(k==='eat'&&mug)mug.children.forEach((c,i)=>{if(i>mug.children.length*d.s/5)c.visible=false;});if(toy||k==='eat'||k==='can'){if(toy||d.s===0)pair.hearts(toy?4:3);if(d.s<=0)toast(k==='can'?'Пузырьки кончились':'Вкусно! Ещё?');}else if(k==='smoke'){Snd.fx('puff',null,.6);if(d.s<=0)toast('Докурено');}else if(k==='cocoa'){for(const n in fxs)if(n!=='flash')fxs[n]=Math.min(fxs[n],1.2);pair.hearts(5);}else{fxs[k]=Math.min(75,fxs[k]+16);if(k==='nova')ctx.flash(1.3);}}if(me.sip<=0&&d&&d.s<=0){me.drink=null;grip();const q=DRINKS[d.i];if(!q.shopOnly)Snd.fx('clinkG',null,.6);if(!q.shopOnly&&Math.random()<.5)toast('Стакан пуст. Бармен нальёт ещё');}}
  tipsy.soft=calm||combat&&combat.on;tipsy.update(dt,tipsy.soft);tipsy.shader(fin.uniforms.uTip.value);if(Snd.haze)Snd.haze(tipsy.soft?0:tipsy.h*.8+tipsy.d*.25);
  const u=fin.uniforms,g=k=>{fxs[k]=Math.max(0,fxs[k]-dt);return Math.min(1,fxs[k]/8);},c=calm?.35:1,w=g('warm'),n=g('neb'),f=g('float'),v=g('nova'),h=g('hole'),b=g('beer');fxs.flash=Math.max(0,fxs.flash-dt*1.6);u.uFx.value.set((b*.45+f*.3+h*.5)*c,n*.55*c,h*1.15*c,fxs.flash);u.uWarm.value.set(w>b*.5?1:1,w>b*.5?.42:.72,w>b*.5?.18:.35,Math.max(w*.6,b*.25));if(me.w){me.w.light=f>.05||away&&zoneOf(me.w.x,me.w.y,me.w.z)==='x';if(!combat.on)me.w.fast=1+v*.4;}
  if(mug){const s=me.sip>0?Math.sin(Math.PI*Math.min(1,(1.5-me.sip)/1.5)):0,e=s*s*(3-2*s),show1=me.on&&!me.third&&!orbiting()&&(!P.mode)&&pair.slot===null&&!(self&&self.hero);mug.visible=show1;const sw=Math.sin(t*1.7)*.002+Math.sin((me.w?me.w.dist:0)*4.36)*.004*me.bob;mug.position.set(.165-.15*e,-.165+.075*e+sw,-.31+.11*e);mug.rotation.set(-.1+e*1.15,-.5+.5*e,.04);}
}

// ───────────── планета ─────────────
// Файлы планеты скачиваются, когда игрок подходит к порталу; собирается она во время первого луча
let tele=null,choose=null,planet=null,arena=null,here=null,away=false,parts=null,made=null,home=null,home0=null,P2p=null;
const land=()=>parts||(parts=Promise.all([import('./colony.js'),import('./layout3.js'),import('./planet.js'),again(()=>new THREE.TextureLoader().loadAsync(ver('tex/light3.webp')))]).catch(e=>{parts=null;throw e;}));
const settle=()=>made||(made=(async()=>{const[C,L,Q3,lm]=await land();await nap();const K2=C.colony();await nap();
  lm.colorSpace=THREE.SRGBColorSpace;lm.channel=1;lm.generateMipmaps=false;lm.minFilter=THREE.LinearFilter;const X2={...X,decals8:Q3.signs(low)};W=world2;try{make(K2,{L:L.default,lm,sfx:'P',X:X2,lmb:Q3.NOLIGHT});flasks(K2);}finally{W=world;}K2.batches=null;world2.add(steam(K2.steam,low));
  const first=K.seats.length;K.seats.push(...K2.seats);const w=ctx.world;ctx.world=world2;try{planet=new Q3.Planet(ctx,K2,{X:X2,first,again,ver,SM,json});}finally{ctx.world=w;}ctx.planet=planet;pois.push(...planet.pois);P2p(planet.bar,()=>'Заказать в баре «Выдох»',planet.barAt);
  const v=[world.visible,sky.visible,dst.visible,folk.visible,flyby.visible];world.visible=sky.visible=dst.visible=folk.visible=flyby.visible=false;world2.visible=true;for(const m of zones)if(m.userData.zone==='x'||m.userData.zone==='y')m.visible=true;planet.env=reflections(world2,lm,[C.OX+1,2.4,-.6],planet.sky);world2.visible=false;[world.visible,sky.visible,dst.visible,folk.visible,flyby.visible]=v;
  planet.w=new Walker(K2,[C.OX,0,0],planet.col);planet.pr=new Walker(K2,[0,0,0]);await nap();world2.visible=true;try{await renderer.compileAsync(scene,cam);}catch(e){}world2.visible=!!here&&here===planet;return planet;})().catch(e=>{made=null;throw e;}));
// ───────────── арена ─────────────
// Файлы арены скачиваются вскоре после входа, собирается она, когда зовут в бой
let pitF=null,pitM=null;
const pitLand=()=>pitF||(pitF=Promise.all([import('./pit.js'),import('./layout4.js'),import('./coliseum.js'),again(()=>new THREE.TextureLoader().loadAsync(ver('tex/light4.webp'))),import('./planet.js')]).catch(e=>{pitF=null;throw e;}));
const pitBuild=()=>pitM||(pitM=(async()=>{const[B,L,A,lm,Q3]=await pitLand();await nap();const K3=B.pit();await nap();lm.colorSpace=THREE.SRGBColorSpace;lm.channel=1;lm.generateMipmaps=false;lm.minFilter=THREE.LinearFilter;W=world3;try{make(K3,{L:L.default,lm,sfx:'A',X,lmb:Q3.NOLIGHT});}finally{W=world;}K3.batches=null;
  const ar=new A.Arena(ctx,K3,{world:world3});await nap();
  const G=[world,world2,sky,dst,folk,flyby],v=G.map(g=>g.visible);for(const g of G)g.visible=false;world3.visible=true;ar.g.visible=false;for(const m of zones)if(m.userData.zone==='r')m.visible=true;ar.env=reflections(world3,lm,[B.PX,2.6,B.PZ],ar.sky);ar.g.visible=true;G.forEach((g,i)=>{g.visible=v[i];});try{await renderer.compileAsync(scene,cam);}catch(e){}arena=ctx.arena=ar;world3.visible=here===arena;return ar;})().catch(e=>{pitM=null;throw e;}));
// перенести игрока в другой мир: у каждого свои стены, свет, отражения и небо. to: false корабль, true планета, иначе сама площадка (арена)
// каньон: своя трасса на другой планете, её строит canyonview.js, когда машина подъезжает к воротам
let gorge=null,canF=null,canM=null;const canLand=()=>canF||(canF=import('./canyonview.js').catch(e=>{canF=null;throw e;}));
const canBuild=()=>canM||(canM=(async()=>{const B=await canLand();await nap();const q=new B.Canyon(ctx,{world:world4});await nap();const G=[world,world2,world3,sky,dst,folk,flyby],v=G.map(g=>g.visible);for(const g of G)g.visible=false;world4.visible=true;q.dy.visible=false;q.env=reflections(world4,null,[1120,40,60],q.sky);q.dy.visible=true;G.forEach((g,i)=>{g.visible=v[i];});try{await renderer.compileAsync(scene,cam);}catch(e){}gorge=ctx.gorge=q;world4.visible=!!here&&here===gorge;return q;})().catch(e=>{canM=null;throw e;}));
function ferry(to,p){const S=to===true?planet:to||null,old=here,u=fin.uniforms;home=home||{w:me.w,env:scene.environment};here=S;away=!!S;me.w=S?S.w:home.w;world.visible=sky.visible=dst.visible=!S;world2.visible=!!S&&S===planet;world3.visible=!!S&&S===arena;world4.visible=!!S&&S===gorge;scene.environment=S?S.env[0]:home.env;setLights(S?S.lights:K.lights);const pr=S?S.pr:home0;setFloor((x,z,y,h)=>pr.floor(x-Math.sin(h)*.55,z-Math.cos(h)*.55,Math.max(S?-9:-.19,y-.68)));
  Object.assign(me.w,{x:p[0],y:p[1],z:p[2],vx:0,vz:0,vy:0,ground:true,climb:false});me.yaw=p[3];me.pitch=0;me.cut=true;me.sit=null;view.x=p[0];view.y=p[1]+EYE;view.z=p[2];if(S!==planet)me.mask=false;if(old&&old!==S)old.enter(false,u);if(S)S.enter(true,u);else u.uFog.value.set(0,0,0,0);}

// ───────────── что можно сделать ─────────────
const juke={on:true,k:3,n:0};
const forward=()=>[-Math.sin(me.yaw),-Math.cos(me.yaw)];
const taken=i=>peersNow.some(p=>p.s===i+1)||crowd&&crowd.taken(i)||planet&&planet.takes(i)||guest.f&&guest.f.root.visible&&guest.seat===i;
function nextSong(){Snd.click();ctx.did('song');if(!juke.on){juke.on=true;juke.k=0;}else if(juke.k<(Snd.hasOwn()?4:3))juke.k++;else juke.on=false;juke.n++;Snd.juke(juke.on,juke.k);toast(juke.on?'Играет '+Snd.TITLES[juke.k]:'Музыка выключена');}
const getUp=()=>{pair.getup();me.third=false;me.cut=true;me.yaw=.4;me.pitch=0;};
// что предложить: первое действие и второе
function find(){
  if(tele&&tele.busy)return[];if(combat.on||combat.busy)return combat.find();
  const o=[],n=m=>m&&m.n||'второго игрока';
  if(pair.st){o.push({l:pair.st.k==='cud'?'Отпустить':'Отпустить объятия',f:()=>pair.stop()});if(pair.kiss<=0&&!pair.kissAsk)o.push({l:pair.want?'Поцеловать в ответ':'Поцеловать',f:()=>pair.askKiss()});return o;}
  if(pair.slot!==null){const m=peersNow.find(q=>q.l);if(m&&!pair.ask)return[{l:pair.inv?'Обняться в ответ':'Обняться',f:()=>pair.offer('cud',m)},{l:'Встать',f:getUp}];return[{l:'Встать',f:getUp},{l:show.ch<0?'Включить телевизор':'Другой канал',f:()=>show.next()}];}
  if(me.sit!==null){o.push({l:'Встать',f:stand});if(me.sit<7)o.push({l:'Заказать выпить',f:()=>enter2(bar4)});else if(me.sit>124&&me.sit<129)o.push({l:'Заказать еду',f:()=>enter2(cafe)});else if(FANGSEAT(me.sit))o.push({l:'Заказать выпить',f:()=>enter2(fang)});else if(planet&&planet.stools(me.sit))o.push({l:'Заказать выпить',f:()=>enter2(planet.bar)});else if(ECLSEAT(me.sit))o.push({l:'Заказать выпить',f:()=>enter2(ecl)});else if(K.marks.up.bar.includes(me.sit))o.push({l:'Заказать выпить',f:()=>enter2(high)});else if(K.marks.up.smoke.includes(me.sit))o.push(me.drink&&me.drink.i===HOOKAH?{l:'Затянуться',f:sip}:{l:'Взять кальян',f:()=>give(HOOKAH)});return o;}
  if(pair.inv)return[{l:pair.inv.k==='kiss'?'Поцеловать в ответ':'Обнять в ответ',f:()=>pair.accept()}];
  const w=me.w,f=forward();if(studio&&studio.gal.carry)return[];const od=!away&&jobs&&jobs.offer(w);if(od)return[od];
  for(const m of peersNow){const dx=m.p[0]-w.x,dz=m.p[2]-w.z,d=Math.hypot(dx,dz);if(d<1.7&&Math.abs(m.p[1]-w.y)<.8&&!m.s&&!m.l&&!(m.x&&m.x.k)&&(dx*f[0]+dz*f[1])/d>.55){return[{l:'Обнять'+(m.n?' '+m.n:''),f:()=>pair.offer('hug',m)},{l:'Поцеловать',f:()=>pair.offer('kiss',m)}];}}
  if(cat&&cat.on&&!(me.pet>ctx.now)){const p=cat.p,dx=p[0]-w.x,dz=p[2]-w.z,d=Math.hypot(dx,dz),c=d<.3?1:(dx*f[0]+dz*f[1])/d;if(d<1.35&&p[1]-w.y>-.4&&p[1]-w.y<1.1&&c>.5&&!(P.mode))return[{l:'Погладить Гайку',f:petCat},...(cat.nearBowl(w)?[{l:'Насыпать корм',f:()=>feedCat()}]:[])];if(cat.nearBowl(w)&&cat.bowl<.6)return[{l:'Насыпать корм',f:()=>feedCat()},{l:'Позвать Гайку',f:()=>cat.ask('call')}];}
  let best=null,bd=1e9;const put=(s,q)=>{if(s<bd){bd=s;best=q;}};
  for(const p of pois){if(Math.abs(p.y-w.y)>1.1||p.off)continue;const dx=p.x-w.x,dz=p.z-w.z,l=Math.hypot(dx,dz)||1,d=p.d?p.d(w):l;if(d>p.r)continue;const c=(dx*f[0]+dz*f[1])/l;if(c<p.dot)continue;put(d*(1.5-c*.6)*.9,p);}
  const bar=best;
  K.seats.forEach(([x,y,z],i)=>{const dx=x-w.x,dz=z-w.z,d=Math.hypot(dx,dz);if(d>1.35||Math.abs(y-.5-w.y)>.9||taken(i))return;const c=d<.3?1:(dx*f[0]+dz*f[1])/d;if(c<.25)return;put(d*(1.6-c),{l:'Сесть',f:()=>sitOn(i),sit:1});});
  let t=crowd.nearest(w),tk=null;{const q=extras.nearest(w),d=l=>Math.hypot(l.p[0]-w.x,l.p[2]-w.z);if(q&&(!t||d(q)<d(t)))t=q;}if(!t)for(const q of talkers)if(Math.hypot(q.p[0]-w.x,q.p[2]-w.z)<q.r&&Math.abs(q.p[1]-w.y)<1.2&&(!q.on||q.on())){t=q;break;}if(t){const dx=t.p[0]-w.x,dz=t.p[2]-w.z,d=Math.hypot(dx,dz)||1;if((dx*f[0]+dz*f[1])/d>.45)tk={l:'Поболтать',f:()=>chat(t)};}
  {const k=studio&&!best&&studio.gal.look(w,f,cam);if(k)o.push({l:'Снять картину',f:()=>studio.gal.off(k)});}
  if(best)o.push({l:typeof best.l==='function'?best.l():best.l,f:best.f});if(best&&best.f2){o.push({l:typeof best.l2==='function'?best.l2():best.l2,f:best.f2});return o;}if(best&&best.sit&&bar&&bar!==best)o.push({l:bar.l(),f:bar.f});else if(tk)o.push(tk);return o;
}
// кошка: присесть и погладить, насыпать корм
function petCat(){ctx.did('pet');me.pet=ctx.now+4.4;me.drink=null;grip();const p=cat.p;me.duckTo=Math.max(.10,Math.min(.80,.82-(p[1]-me.w.y)*1.05));cat.ask('pet');if(cat.like===3||cat.like===10)toast(cat.like===3?'Гайка вас запомнила':'Гайка считает вас своим человеком');}
function feedCat(){ctx.did('feed');me.pet=ctx.now+1.6;me.duckTo=.78;me.pour=1;cat.ask('feed');Snd.fx('shuf',K.marks.catbowl,1);}
const petPose=(q,k,dn)=>({k:'use',lean:.34*k,hp:.08,fy:-dn*.72,feet:{L:[.14,0,.22*k+.02,.2],R:[-.14,.07*k,-.18*k,-.2,.8*k]},R:{p:q,n:[0,-1,.1],f:[.12,-.25,1],grip:'flat'},L:{p:[.17,Math.max(.5,1.0-dn*.8),.24],n:[0,-1,0],f:[-.4,-.2,.8]}});
let talk=null;
// житель говорит: своя запись, голос компьютера или просто строчка над головой
function tell(l,s){const p=[l.p[0],l.p[1]+(l.h||1.5),l.p[2]],d=dub.tell(l.id,s);talk={l,s,till:ctx.now+Math.max(2.8+s.length*.055,d?d.len+.7:0)};l.say={till:ctx.now+(d?d.len:Math.min(3.6,.8+s.length*.055)),lv:d&&d.lv};if(!d)Snd.fx('hop',p,.4);}
function chat(l){const w=l.id&&jobs&&jobs.wish(l);if(l.id)ctx.did('talk',1,l.id);if(w){tell(l,w);return;}const s=l.id&&crowd.L.includes(l)?crowd.speak(l):speakOf(l),p=[l.p[0],l.p[1]+(l.h||1.5),l.p[2]],d=dub.play(s.k,p),n=s.t.length;talk={l,s:s.t,till:ctx.now+Math.max(2.4+n*.05,d?d.len+.7:0)};l.say={till:ctx.now+(d?d.len:Math.min(3.6,.8+n*.055)),lv:d&&d.lv};if(!d)Snd.fx('hop',p,.4);}
function speakOf(l){const A=LINES[l.id];l.used=l.used||[];let f=A.map((_,i)=>i).filter(i=>!l.used.includes(i));if(!f.length){l.used=l.used.slice(-1);f=A.map((_,i)=>i).filter(i=>!l.used.includes(i));}const i=f[Math.floor(Math.random()*f.length)];l.used.push(i);return{t:A[i].t,k:l.id+'.'+i};}
function act(i){if(me.on&&!P.mode&&near[i])near[i].f();}
function sitOn(i){const w=me.w;me.back=[w.x,w.y,w.z];me.sit=i;const s=K.seats[i];me.yaw=s[3]+Math.PI;me.pitch=-.05;Snd.stepSound(false,.8);}
function stand(){if(me.sit===null)return;[me.w.x,me.w.y,me.w.z]=me.back;me.w.vx=me.w.vz=me.w.vy=0;me.sit=null;if(me.drink&&me.drink.i===HOOKAH){me.drink=null;grip();}}
let tT=0;const toast=s=>{const t=$('toast');t.textContent=s;t.classList.add('on');clearTimeout(tT);tT=setTimeout(()=>t.classList.remove('on'),3200);};

// ───────────── второй игрок ─────────────
const myId=Math.random().toString(36).slice(2,12),friends=new Map();let peersNow=[],beatN=0,sentAt=0,lastKey='',prof={name:LS.get('name',''),suit:LS.get('skin',null)??GUY,auto:LS.get('skin',null)===null,worn:wearOk(LS.get('worn',null))};
const seenB={},num=(v,a,b)=>typeof v==='number'&&isFinite(v)?Math.max(a,Math.min(b,v)):0;
function valid(m){if(!Array.isArray(m.p)||!Array.isArray(m.r))return null;return{id:m.id.slice(0,16),b:m.b,p:[num(m.p[0],BOUND[0],BOUND[1]),num(m.p[1],BOUND[2],BOUND[3]),num(m.p[2],BOUND[4],BOUND[5])],r:[num(m.r[0],-1e4,1e4),num(m.r[1],-1.6,1.6)],s:Math.round(num(m.s,0,999))%(K.seats.length+1),w:!!m.w,mk:m.mk===1,o:wearOk(m.o),pt:num(m.pt,0,.7),n:String(m.n||'').slice(0,14),c:Math.round(num(m.c,0,7)),au:!!m.au,l:Math.round(num(m.l,0,2)),x:m.x&&typeof m.x==='object'&&/^[a-z]\d?$/.test(m.x.k)?m.x:null,g:m.g,h:Pair.valid(m.h),d:Array.isArray(m.d)&&DRINKS[m.d[0]]?[m.d[0]|0,m.d[1]?1:0]:null,j:Array.isArray(m.j)?m.j:null};}
const suitOf=id=>id===myId?prof.suit:(peersNow.find(m=>m.id===id)||{c:0}).c;
const myPose=()=>{const w=me.w,s=me.sit!==null?K.seats[me.sit]:null;return pair.slot!==null?{p:pair.place(),r:[0,0]}:pair.st?{p:[w.x,w.y,w.z],r:[pair.yaw,0]}:s?{p:[s[0],s[1]-.02,s[2]],r:[me.yaw,me.pitch],s:me.sit+1}:{p:[w.x,w.y,w.z],r:[me.yaw,me.pitch]};};
// первый вошедший получает парня, второй девушку, если никто ничего не выбирал сам
// победители носят корону, пока не снимет время или следующий бой
let crownT=0;const CROWN=WEAR.findIndex(w=>w.id==='crown')+1,wornNow=()=>crownT>ctx.now&&me.on?[CROWN,...(prof.worn||[0,0,0,0,0,0,0]).slice(1)]:prof.worn;
let pairT=0;function autoSkin(dt){if(!prof.auto)return;const o=peersNow.find(m=>m.c===prof.suit);if(o&&prof.suit===GUY&&(!o.au||!me.on||myId>o.id)){prof.suit=HERO;mark();}else if(o&&prof.suit===HERO&&!o.au){prof.suit=GUY;mark();}if(me.on&&peersNow.length&&!o){pairT+=dt;if(pairT>8){prof.auto=false;LS.set('skin',prof.suit);}}else pairT=0;}
function sync(now,dt,t){
  if(me.on&&now-sentAt>85){const q=myPose(),m={v:1,id:myId,b:0,p:q.p.map(v=>+v.toFixed(2)),r:q.r.map(v=>+v.toFixed(2)),s:q.s||0,w:me.wave>0?1:0,o:wornNow()||0,pt:me.pet>t?+(me.duckTo||.5).toFixed(2):0,n:prof.name,c:prof.suit,au:prof.auto?1:0,l:pair.slot===null?0:pair.slot+1,x:P.mode?P.eph:combat.on&&!combat.busy?combat.eph():0,g:wire(),h:pair.wire(),mk:me.mask?1:0,d:me.drink?[me.drink.i,me.sip>.3?1:0]:0,j:[juke.on?1:0,juke.k,juke.n]},k=JSON.stringify(m);dev.max=Math.max(dev.max||0,k.length);
    if(k!==lastKey||now-sentAt>1000){lastKey=k;sentAt=now;m.b=++beatN;Net.send(m);}}
  const list=[];for(const raw of Net.peers()){if(typeof raw.id!=='string'||raw.id===myId)continue;const s=seenB[raw.id];if(!s||s.b!==raw.b)seenB[raw.id]={b:raw.b,at:now};if(now-seenB[raw.id].at>6000)continue;const m=valid(raw);if(m)list.push(m);}
  peersNow=list.slice(0,8);merge(peersNow);autoSkin(dt);const alive=new Set();
  for(const m of peersNow){alive.add(m.id);let f=friends.get(m.id);if(f&&f.suit!==m.c){folk.remove(f.root);f.dispose();friends.delete(m.id);f=null;}if(!f){f=friend(X,m.c,m.n);friends.set(m.id,f);folk.add(f.root);if(f.hero)f.hero.lite=low;if(me.on&&!f.old)toast((m.n||'Кто-то')+' на борту');}
    f.setName(pair.st||m.l?'':m.n,combat?combat.tag(m):undefined);f.root.visible=!(combat&&combat.hid(m))&&ZN[zoneOf(...m.p)]!==false&&!(P.mode&&P.mode.kind!=='box'&&Math.hypot(m.p[0]-cam.position.x,m.p[2]-cam.position.z)<.8);f.update(dt,t,body2(m,f,dt,t),cam.position);smokeOf(f,m.d,t);if(m.j&&m.j[2]>juke.n){juke.on=!!m.j[0];juke.k=Math.round(num(m.j[1],0,4));juke.n=num(m.j[2],0,1e9);Snd.juke(juke.on,juke.k);if(me.on)toast((m.n||'Второй игрок')+(juke.on?': играет '+Snd.TITLES[juke.k]:' выключает музыку'));}}
  for(const[id,f]of friends)if(!alive.has(id)){folk.remove(f.root);f.dispose();friends.delete(id);}
}
// поза фигуры из сообщения: объятия, карты, стакан, разговор
const wrap=a=>Math.atan2(Math.sin(a),Math.cos(a));
const poser=m=>m.x&&m.id!==myId&&(/^o\d$/.test(m.x.k)?studio&&studio.B[+m.x.k[1]]:{f9:combat,q1:choose,h:helm,i:helm&&helm.chart,z:menu,r:range,u:ctx&&ctx.box,d:ctx&&ctx.drive,e:ctx&&ctx.easel}[m.x.k]);
function body2(m,f,dt,t){const ps=poser(m);let own=ps&&ps.peer?ps.peer(m,f,dt,t):null;if(m.pt&&cat&&!own&&m.id!==myId)own={a:petPose(toRig(cat.hand(t),m.p,m.r[0]),1,m.pt)};if(m.id===myId&&me.pet>t&&cat&&me.third)own={a:petPose(toRig(cat.hand(t),m.p,m.r[0]),1,me.duck||0)};const a=Pair.of(m,suitOf)||(m.x&&m.x.k==='c'?{k:'cards',th:cards.thr(m.id)}:null),v=m.id===myId?(voice.on&&voice.level>.012?.6:0):voice.talk(m.id);f.sv=(f.sv||0)+((m.d&&m.d[1]?1:0)-(f.sv||0))*Math.min(1,dt*5);const st=m.s&&K.seats[m.s-1],fy=st?st[3]+Math.PI:0;return{...m,...(st?{fy,look:[wrap(m.r[0]-fy),-m.r[1]]}:{}),tk:v>.02?Math.min(1,v*2.2):undefined,a,d:m.d&&!m.l&&!(a&&a.k!=='cards')?drinkProp(m.d[0],f.sv):null,nod:v>.05?Math.sin(t*14)*.05*Math.min(1,v*2):0,...(own||{})};}
// своё тело: из глаз видны ноги, руки и то, что в них; со стороны, в объятиях и на кровати видно целиком
let self=null,feetYaw=0,feetTurn=false;const feel=new Feel(),eyeOff={x:0,z:.12,on:0},RG=new THREE.Vector3(),toRig=(o,root,yaw)=>{const a=yaw+Math.PI,c=Math.cos(a),q=Math.sin(a),x=o.x-root[0],z=o.z-root[2];return[x*c-z*q,o.y-root[1],x*q+z*c];};
// точка перед глазами: вправо, вверх, вперёд; pk — насколько рука ходит за взглядом вверх и вниз
const eyeAt=(r,u,f,pk=.8,o=RG)=>{const md=P.mode,p=Math.max(-.55,Math.min(.5,md?cam.rotation.x:me.pitch))*pk,yw=md?cam.rotation.y:me.yaw,cy=Math.cos(yw),sy=Math.sin(yw),cp=Math.cos(p),sp=Math.sin(p),h=f*cp-u*sp;return o.set(cam.position.x+cy*r-sy*h,cam.position.y+f*sp+u*cp,cam.position.z-sy*r-cy*h);};
function mine(dt,t){const md=P.mode,own=me.on&&md&&md.self?md.self(t,dt):me.on&&!md&&combat.on&&!combat.busy?combat.self(t,dt):null,orb=orbiting(),fp=me.on&&!me.third&&!orb&&(!md||!!own&&own.fp!==0),show=me.on&&(!md||!!own);
  if(self&&self.suit!==prof.suit){folk.remove(self.root);self.dispose();self=null;}if(!show){if(self)self.root.visible=false;return;}if(!self){self=friend(X,prof.suit,'');folk.add(self.root);if(self.hero)self.hero.lite=low;}
  const h=self.hero;if(fp&&!h){self.root.visible=false;return;}self.root.visible=true;if(h)h.fp=fp;me.eye=h?Math.max(1.5,Math.min(1.82,h.eyeY)):EYE;
  const q=own&&own.q||myPose(),m=body2({id:myId,...q,s:q.s||0,w:me.wave>0,o:wornNow()||null,c:prof.suit,l:pair.slot===null?0:pair.slot+1,h:Pair.valid(pair.wire()),x:null,d:me.drink&&!own?[me.drink.i,me.sip>.3?1:0]:null},self,dt,t),w=me.w;
  if(fp){const sit=!!q.s,sp=own&&own.sp!==undefined?own.sp:sit||md?0:Math.hypot(w.vx,w.vz),bk=own&&own.back!==undefined?own.back:.045;m.sp=w.climb?0:sp;if(sp>.25)m.dir=Math.atan2(-w.vx,-w.vz);let root,yaw;
    if(sit){const s=K.seats[q.s-1];yaw=s[3]+Math.PI;root=[s[0],s[1]-.02,s[2]];}else{yaw=q.r[0];const e=eyeOff,th=yaw+Math.PI,c=Math.cos(th),n=Math.sin(th),ez=e.z+bk;root=[view.x-(e.x*c+ez*n),view.y-me.eye+(me.duck||0),view.z-(-e.x*n+ez*c)];if(own&&own.q)root=q.p;
      // стоя на месте ноги не крутятся за каждым движением головы: переступают, когда отстали
      const d=wrap(yaw-feetYaw);if(sp>.3)feetTurn=false;if(sp>.3||Math.abs(d)>2.2)feetYaw+=d*(1-Math.exp(-dt*9));else if(feetTurn){feetYaw+=d*(1-Math.exp(-dt*6));if(Math.abs(d)<.05)feetTurn=false;else m.sp=Math.min(.7,Math.abs(d)*1.4);}else if(Math.abs(d)>.75)feetTurn=true;m.hl=wrap(feetYaw-yaw);if(!w.ground&&!w.climb)m.air=1;}
    m.p=root;m.fy=yaw;m.r=[yaw,0];m.look=null;const g=(r,u,f,k)=>toRig(eyeAt(r+feel.hx,u+feel.hy,f,k),root,yaw);
    if(m.d){const cig=SMOKE(m.d.k);m.hr=cig?{p:g(.17,-.17,.36),n:[.55,-.25,-.8]}:{p:g(.185,-.215,.40),t:[.06,1,-.05]};m.mo=g(.0,-.085,.135,1);}
    if(w.climb&&!md){const s=w.dist*2.2,u=Math.sin(s)*.17;m.a={k:'use',R:{p:[-.20,me.eye-.02+u,.42],n:[0,0,1],f:[.2,1,0],grip:'bar',tool:'bar'},L:{p:[.20,me.eye-.02-u,.42],n:[0,0,1],f:[-.2,1,0],grip:'bar',tool:'bar'}};}
    if(me.duck>.01&&cat&&!own){const q=me.pour?RG.set(K.marks.catbowl[0],K.marks.catbowl[1]+.30+.03*Math.sin(t*22),K.marks.catbowl[2]):cat.hand(t);m.a=petPose(toRig(q,root,yaw),Math.min(1,me.duck*1.7),me.duck);m.hl=0;if(me.pour)m.d={k:'cup',off:1};else m.d=null;}
    if(own&&own.m)Object.assign(m,typeof own.m==='function'?own.m(g,root,yaw):own.m);
    self.S.x=root[0];self.S.y=root[1];self.S.z=root[2];self.S.yaw=yaw;self.S.init=true;self.update(dt,t,m,null);smokeOf(self,me.drink&&!own?[me.drink.i,me.sip>.3?1:0]:null,t,1);{const e=h.eyeNow(RG),k=1-Math.exp(-dt*6);if(!eyeOff.on){eyeOff.on=1;eyeOff.x=e.x;eyeOff.z=e.z;}eyeOff.x+=(e.x-eyeOff.x)*k;eyeOff.z+=(e.z-eyeOff.z)*k;}if(h)h.lod(low||lvl>3?1:0);return;}
  if(own&&own.m)Object.assign(m,typeof own.m==='function'?own.m(null,q.p,q.r[0]):own.m);
  if(!pair.st&&pair.slot===null&&me.sit===null&&!own){m.sp=Math.hypot(w.vx,w.vz);if(m.sp>.25)m.dir=Math.atan2(-w.vx,-w.vz);if(!w.ground&&!w.climb)m.air=1;}
  self.update(dt,t,m,cam.position);smokeOf(self,me.drink&&!own?[me.drink.i,me.sip>.3?1:0]:null,t);if(!pair.st&&pair.slot===null&&me.sit===null){self.S.x=q.p[0];self.S.z=q.p[2];self.root.position.x=q.p[0];self.root.position.z=q.p[2];}}

// Гостья сидит у стойки, пока этим персонажем никто не играет. Поворачивается к тому, кто рядом, и машет.
const guest={f:null,seat:-1,wave:0,next:0};
function guestLife(dt,t){
  if(!guest.f){let b=1e9;K.seats.forEach((s,i)=>{const d=Math.hypot(s[0]-6.95,s[2]+2.41);if(d<b){b=d;guest.seat=i;}});guest.f=friend(X,HERO,'');world.add(guest.f.root);}
  const s=K.seats[guest.seat],free=prof.suit!==HERO&&!peersNow.some(m=>m.c===HERO||m.s===guest.seat+1)&&me.sit!==guest.seat&&ZN.h!==false;guest.f.root.visible=free;if(!free)return;
  const dx=cam.position.x-s[0],dz=cam.position.z-s[2],d=Math.hypot(dx,dz),close=me.on&&d<6&&Math.abs(cam.position.y-s[1]-.8)<1.6;
  if(close&&d<3.4&&t>guest.next){guest.wave=t+1.8;guest.next=t+40;}
  guest.f.update(dt,t,{p:[s[0],s[1]-.02,s[2]],r:[close?Math.atan2(-dx,-dz):1.2+Math.sin(t*.13)*.35,close?Math.max(-.4,Math.min(.4,(cam.position.y-s[1]-.75)/Math.max(d,.6))):.04],s:1,w:t<guest.wave},cam.position);if(guest.f.hero)guest.f.hero.lite=low;
}

// ───────────── жизнь корабля ─────────────
const hash=n=>{const x=Math.sin(n*127.1)*43758.5453;return x-Math.floor(x);},env=(t,a,b)=>t<0?0:t<a?t/a:Math.max(0,1-(t-a)/b);
let shook=-1,clinkAt=8,fall=0,shakeV=0;const force={shake:-1,ship:-1};
function alive(t,dt){
  const w=(Date.now()/1000)%1e7,mn=Math.floor(w/60),ph=w-mn*60-(18+hash(mn)*24);let sh=Math.max(env(ph,.5,3.6)*(FLY.warp?0:1),ctx&&ctx.rattle||0);if(force.shake>=0)sh=Math.max(sh,force.shake);if(away)sh=0;if(sh>0&&shook!==mn&&ph>0&&ph<1){shook=mn;if(me.on){Snd.clink(true);}}
  shakeV=sh;U.uShake.value+=(sh-U.uShake.value)*Math.min(1,dt*(sh>U.uShake.value?6:.6));if(t>clinkAt&&!away){clinkAt=t+7+Math.random()*12;Snd.clink(false);}
  const dip=sh>.05?(hash(Math.floor(t*11))>.72?.45:1):1;U.uA.value+=((1-.22*sh)*dip*(ctx&&ctx.drive?ctx.drive.dim:1)-U.uA.value)*Math.min(1,dt*22);
  const q=t%9.4,fl=q<1.5?(hash(Math.floor(t*17))>.45?1:.12):q>5&&q<5.25?.2:1;U.uB.value+=(fl*(1-.5*sh)-U.uB.value)*Math.min(1,dt*30);
  U.uTime.value=t;U.uJ.value+=((juke.on?1:.12)-U.uJ.value)*Math.min(1,dt*5);U.uBeat.value=juke.on?Snd.beat():0;const cb=Snd.clubBeat();U.uClub.value=cb?Math.max(.001,cb[0]*(cb[1]<8?.75:cb[1]%20>=8&&cb[1]%20<12&&cb[1]<32?.45:1)):0;fall+=sh*dt*1.4;dst.material.uniforms.uFall.value=fall;
  const an=t*.62;U.uFan.value=an;fans.forEach((f,i)=>{f.rotation.y=i?-an*1.0:an;});disco.rotation.y=t*.35;U.uFan2.value=-an;
  const sw=.012+.11*U.uShake.value;K.marks.lamps.forEach((l,i)=>{const a=Math.sin(t*(1.7+hash(i)*.5)+i*1.9)*sw,b=Math.cos(t*(1.5+hash(i+9)*.5)+i)*sw,h=l.top-l.y;E1.set(a,0,b);Q1.setFromEuler(E1);V1.set(l.x,l.top,l.z);
    S1.set(1,h,1);M4.compose(V1,Q1,S1);cords.setMatrixAt(i,M4);V2.set(0,-h,0).applyQuaternion(Q1).add(V1);S1.setScalar(l.s);M4.compose(V2,Q1,S1);for(const m of lamps)m.setMatrixAt(i,M4);S1.set(l.s,1,l.s);M4.compose(V2,Q1,S1);cones.setMatrixAt(i,M4);});for(const m of[...lamps,cords,cones])m.instanceMatrix.needsUpdate=true;
  for(const b of beacons)b.userData.a.rotation.y=t*2.6+b.userData.i*1.6;
  const P=41,sn=Math.floor(w/P),s=(force.ship>=0?force.ship:(w-sn*P)/15);flyby.visible=s<1&&FLY.warp<.05&&!away;if(s<1){const d=hash(sn)>.5?1:-1,z=-48-hash(sn+5)*42,y=1+hash(sn+3)*13,k=(s*2-1)*(-z*1.9+14);flyby.position.set(k*d+FLY.yaw*70,y+k*.05-FLY.pitch*60,z);flyby.rotation.set(.12*Math.sin(t*.4),d>0?-.08:Math.PI+.08,.05*d);flyby.scale.setScalar(1.3+hash(sn+8));}
}
const V3=new THREE.Vector3(),E1=new THREE.Euler(),Q1=new THREE.Quaternion(),V1=new THREE.Vector3(),V2=new THREE.Vector3(),S1=new THREE.Vector3(),J=new THREE.Vector3();

let last=0,T0=0,stepAt=0,mute=false;
// присел к кошке: подходит ближе, опускается и смотрит на неё
function squat(dt,t){const on=me.on&&me.pet>t&&cat&&me.sit===null&&pair.slot===null&&!P.mode;me.duck=(me.duck||0)+((on?me.duckTo:combat&&combat.on?combat.dn?.80:combat.mv.duck:0)-(me.duck||0))*(1-Math.exp(-dt*(combat&&combat.on&&!combat.dn?15:6)));if(me.duck<.002)me.duck=0;if(!on){me.pour=0;return;}
  const w=me.w,q=me.pour?K.marks.catbowl:cat.p,dx=q[0]-w.x,dz=q[2]-w.z,d=Math.hypot(dx,dz)||1,go=d-(q[1]-w.y>.3?.66:.50);if(Math.abs(go)>.05){const s=Math.max(-1,Math.min(1,go*2.4));w.step(dt,dx/d*s,dz/d*s,false,false);}else w.vx=w.vz=0;
  const a=1-Math.exp(-dt*4);me.yaw+=wrap(Math.atan2(-dx,-dz)-me.yaw)*a;me.pitch+=(Math.atan2(q[1]+.17-(w.y+me.eye-me.duck),Math.max(.25,d-.2))-me.pitch)*a;}
function move(dt){
  let x=0,z=0;if(keys.KeyW||keys.ArrowUp)z+=1;if(keys.KeyS||keys.ArrowDown)z-=1;if(keys.KeyD||keys.ArrowRight)x+=1;if(keys.KeyA||keys.ArrowLeft)x-=1;let run=keys.ShiftLeft||keys.ShiftRight;
  if(joy){const l=Math.hypot(joy.dx,joy.dy);if(l>.14){x+=joy.dx;z-=joy.dy;}run=l>.96;}const l=Math.hypot(x,z);if(l>1){x/=l;z/=l;}
  if(P.mode||me.pet>ctx.now||tele&&tele.busy||combat.busy||combat.on&&(combat.dn||combat.held||combat.hud.menu)){jumpQ=false;if(combat.on&&combat.dn&&!combat.held)me.w.step(dt,0,0,false,false);return;}if(combat.on)run=combat.gait(run,l);if(pair.st||pair.slot!==null){hold2=l>.4||jumpQ?hold2+dt+(jumpQ?1:0):0;jumpQ=false;if(hold2>.4){hold2=0;pair.slot!==null?getUp():pair.stop();me.cut=true;}return;}
  if(me.sit!==null){if(l>.4||jumpQ)stand();jumpQ=false;return;}
  if(tipsy.on&&l>.1&&!combat.on){const[a,k]=tipsy.drift(),ca=Math.cos(a)*k,sa=Math.sin(a)*k,x0=x;x=x0*ca+z*sa;z=z*ca-x0*sa;}const c=Math.cos(me.yaw),s=Math.sin(me.yaw),w=me.w;if(combat.on){combat.mv.step(dt,x*c-z*s,-x*s-z*c,jumpQ);jumpQ=false;}w.step(dt,x*c-z*s,-x*s-z*c,run,jumpQ);jumpQ=false;for(const p of crowd.L)if(!p.s&&p.q&&!p.up&&Math.abs(w.y-p.p[1])<1){const dx=w.x-p.p[0],dz=w.z-p.p[2],d=Math.hypot(dx,dz);if(d<.5&&d>.001){w.x+=dx/d*(.5-d);w.z+=dz/d*(.5-d);}}
  const gr=!away&&(w.climb||w.y>.12||(w.y>-.05&&w.x<8.35&&w.z>3&&w.z<5.4));me.gr=gr;me.run=run&&l>.3;if(w.landed>1.5)Snd.stepSound(gr,1.6);
}
const view={x:-19,y:1.6,z:4.2},O=new THREE.Vector3(),D=new THREE.Vector3();
// камера со стороны: отходит назад, пока не упрётся
function back(yaw,pitch,dist,low1=.25){const c=Math.cos(pitch);D.set(Math.sin(yaw)*c,Math.sin(pitch),Math.cos(yaw)*c);const w=me.w,free=(x,y,z)=>{if(y<w.y+low1&&pair.slot===null||(away?y<w.gnd(x,z)+.22:y<3&&z<20&&y<w.groundY(x,z)+.2))return false;if(pair.slot!==null&&(x<-18.1||x>-12.65||z<-7.05||z>-3.45||y<4.0||y>6.1))return false;for(const b of w.C){if(b.y1<y-.12||b.y0>y+.12)continue;const[u,v]=w.local(b,x,z);if(Math.abs(u)<b.hx+.14&&Math.abs(v)<b.hz+.14)return false;}return true;};let d=0;for(let i=1;i<=16;i++){const q=dist*i/16;if(!free(O.x+D.x*q,O.y+D.y*q,O.z+D.z*q))break;d=q;}back.d=back.d===undefined||me.cut||d<back.d?d:back.d+(d-back.d)*.12;cam.position.copy(O).addScaledVector(D,Math.max(.25,back.d));}
function camera(dt,t){
  if(me.on&&P.mode&&P.mode.cam){lens(P.mode.fov||baseFov);P.mode.cam(cam,dt,t);P.fresh=false;cam.position.y+=Math.sin(t*37)*.004*shakeV*(calm?0:1);view.x=me.w.x;view.y=me.w.y+EYE;view.z=me.w.z;return;}cam.up.set(0,1,0);
  if(me.on&&orbiting()){pair.mid(O);back(pair.orb[0],pair.orb[1],pair.slot!==null?2.0:1.55);cam.lookAt(O);me.cut=true;view.x=me.w.x;view.y=me.w.y+EYE;view.z=me.w.z;return;}
  if(me.on&&me.third){const s=me.sit!==null?K.seats[me.sit]:null,w=me.w,c=Math.cos(me.yaw),q=Math.sin(me.yaw);O.set((s?s[0]:w.x)+c*.28,(s?s[1]+.85:w.y+1.52),(s?s[2]:w.z)-q*.28);back(me.yaw,-me.pitch+.08,2.15);O.addScaledVector(D,-3);cam.lookAt(O);me.cut=true;view.x=w.x;view.y=w.y+EYE;view.z=w.z;return;}
  let x,y,z;if(!me.on){const a=t*.05;view.x=-2.5+Math.sin(a)*5.6;view.y=2.5+Math.sin(a*1.7)*.5;view.z=3.9+Math.cos(a*.9)*1.6;x=view.x;y=view.y;z=view.z;me.yaw=.05+Math.sin(a*.8)*.5-.35;me.pitch=-.03;}
  else if(pair.slot!==null){const q=pair.place();x=q[0];y=pair.bed.y+.36;z=pair.bed.z+.62;}
  else if(me.sit!==null){const s=K.seats[me.sit],h=self&&self.hero;x=s[0]+Math.sin(s[3])*(h?.15:0);y=s[1]+(h?h.eyeSit-.02:.74);z=s[2]+Math.cos(s[3])*(h?.15:0);}
  else{const w=me.w;x=w.x;y=w.y+me.eye;z=w.z;}
  if(me.duck)y-=me.duck;
  const k=me.cut?1:1-Math.exp(-dt*16);me.cut=false;if(me.on){view.x+=(x-view.x)*(me.sit!==null||me.stood?k*.5:1);view.z+=(z-view.z)*(me.sit!==null||me.stood?k*.5:1);view.y+=(y-view.y)*(me.sit!==null||me.stood?k*.5:Math.min(1,k*1.4));me.stood=me.sit!==null||Math.hypot(x-view.x,z-view.z)>.02&&me.stood;}
  const s=shakeV*(calm?.25:1);J.set(Math.sin(t*41)+Math.sin(t*27.3),Math.sin(t*37)+Math.sin(t*23.1+1),Math.sin(t*33+2)).multiplyScalar(.009*s);
  const walk=me.on&&me.sit===null&&!P.mode&&pair.slot===null,h=self&&self.hero,ph=h&&self.root.visible?h.phase||0:(me.w?me.w.dist/1.4:0);if(me.w){if(feel.update(dt,me.w,me.yaw,ph,calm?.2:me.shake,walk,me.run)&&walk&&me.w.ground)Snd.stepSound(me.gr,.8+feel.run*.5);}else feel.x=feel.y=feel.z=feel.p=feel.h=feel.r=0;
  const cy=Math.cos(me.yaw),sy=Math.sin(me.yaw),ld=(me.on&&me.sit===null&&h?Math.max(0,-me.pitch-.5)*.07:0)+(me.duck||0)*.28;cam.position.set(view.x+J.x+cy*feel.x-sy*(feel.z+ld),view.y+J.y+feel.y,view.z+J.z-sy*feel.x-cy*(feel.z+ld));cam.rotation.set(Math.max(-1.52,Math.min(1.52,me.pitch+J.y*.5+feel.p)),me.yaw+J.x*.35+feel.h,J.z*.6+feel.r);if(tipsy.on&&me.on){cam.rotation.x+=tipsy.p;cam.rotation.y+=tipsy.y;cam.rotation.z+=tipsy.r;cam.position.x+=cy*tipsy.x;cam.position.z-=sy*tipsy.x;}lens((baseFov+feel.fov+(tipsy.on?tipsy.f:0))*(combat.on?combat.zoomK():1));sky.position.set(0,0,0);if(combat.on&&me.on&&!P.mode){combat.view(cam,dt,t);combat.arm();}
}
const setT=(e,s)=>{if(e.textContent!==s)e.textContent=s;};
function hud(t){{const st=Net.state+'|'+peersNow.length+'|'+Net.kind+'|'+Net.code+'|'+me.on;if($('who').dataset.s!==st){$('who').dataset.s=st;status();}}if(front)return;document.body.classList.toggle('orbit',!!(me.on&&!P.mode&&(me.third||orbiting())));near=me.on&&!P.mode?find():[];const h=$('hint'),a=near[0]?near[0].l:'',b=near[1]?near[1].l:'',s=a+'|'+b;if(h.dataset.s!==s){h.dataset.s=s;h.hidden=!a&&!b;[a,b].forEach((q,i)=>{h.children[i].hidden=!q;h.children[i].lastElementChild.textContent=q;const e=$(i?'bAct2':'bAct');e.hidden=!q;e.textContent=q;});}
  const st=Net.state+'|'+peersNow.length+'|'+Net.kind+'|'+Net.code+'|'+me.on;if($('who').dataset.s!==st){$('who').dataset.s=st;status();}$('who').classList.toggle('talk',peersNow.some(m=>voice.talk(m.id)>.05));
  const d=me.on&&!P.mode&&pair.slot===null&&!pair.st?me.drink:null,db=$('drinkbar'),ds=d?DRINKS[d.i].n+(/^(hug|smell)$/.test(DRINKS[d.i].fx)||d.i===HOOKAH?'':', осталось: '+d.s):'';if(db.dataset.s!==ds){db.dataset.s=ds;db.hidden=!ds;db.replaceChildren(ds+' ',Object.assign(document.createElement('kbd'),{textContent:'F'}));}const tb=!d||d.i===HOOKAH&&near[1]?'':({eat:'Откусить',hug:'Обнять',smell:'Понюхать',smoke:'Затянуться'})[DRINKS[d.i].fx]||'Отпить',bs=$('bSip');if(bs.dataset.s!==tb){bs.dataset.s=tb;bs.hidden=!tb;if(tb)bs.textContent=tb;}$('bJump').hidden=me.sit!==null;db.onclick=()=>{me.drink=null;grip();};
  // просьба второго игрока
  const v=pair.inv||pair.want?pair.name((pair.inv||pair.st).id):'',q=!me.on||P.mode?'':pair.inv?v+(pair.inv.k==='kiss'?' хочет поцеловать вас':' хочет вас обнять'):pair.want?v+' тянется поцеловать вас':pair.ask?'Ждём ответа':combat.invite()?(combat.invite().n||'Второй игрок')+' зовёт: '+combat.kindOf(combat.invite().x.M).n.toLowerCase():'',ab=$('ask');if(ab.dataset.s!==q){ab.dataset.s=q;ab.hidden=!q;ab.firstElementChild.textContent=q;ab.lastElementChild.textContent=pair.inv?(pair.inv.k==='kiss'?'Поцеловать':'Обнять'):pair.want?'Поцеловать':pair.ask?'Отмена':'В бой!';ab.lastElementChild.onclick=()=>{pair.inv?pair.accept():pair.want?pair.askKiss():pair.ask?pair.stop():combat.join();};}
  // реплика над головой
  let p=null,x='';if(talk&&talk.l.at){const q=talk.l.at;if(q)talk.l.p=q;}if(talk&&t<talk.till){p=V1.set(talk.l.p[0],talk.l.p[1]+(talk.l.h?talk.l.h+.35:talk.l.s?1.05:1.98),talk.l.p[2]);x=talk.s;}else for(const r of[bar4,croup,cafe,fang,high,ecl,...(planet?[planet.bar]:[])])if(r.text&&t<r.till&&r.g.visible&&r.g.getWorldPosition(V2).add(V3.set(0,1.86,0)).distanceTo(cam.position)<7){p=V1.copy(V2);x=r.text;}
  const bb=$('bubble');if(p&&!(P.mode&&!/^(bar|roul|box|drive|shop)$/.test(P.mode.kind))){p.project(cam);const ok=p.z<1&&Math.abs(p.x)<1.2;bb.hidden=!ok;if(ok){setT(bb,x);bb.style.left=Math.max(20,Math.min(80,(p.x*.5+.5)*100))+'%';bb.style.top=Math.max(20,Math.min(80,(.5-p.y*.5)*100))+'%';if(bb._x!==x){bb._x=x;const H=P.mode&&document.querySelector('#play header');bb._t=bb.offsetHeight+6+(H?H.getBoundingClientRect().bottom:0);}bb.style.top=`max(${bb._t}px,${bb.style.top})`;}}else bb.hidden=true;}
function frame(ms){
  requestAnimationFrame(frame);if(!dev.run||ms-last<12.5)return;const dt=Math.min(.1,(ms-last)/1000||.016);last=ms;pace((ms-T0)/1000);T0=ms;tick(dt,ms/1000);}
const PV=new THREE.Matrix4(),doorK=d=>d==='lock'?(planet?planet.lock:0):doors.open(d);
// заставка: корабль снаружи. После кнопки «Войти» камера летит к окнам зала, потом заставка убирается
const FLYIN=1.25;
function outside(dt,t){ctx.now=t;sync(dev.clock?t*1000:performance.now(),dt,t);if(me.on)front.go+=dt/(calm?.35:FLYIN);const v=front.update(dt,t,cam,front.go);lens(v);cam.updateMatrixWorld();sky.position.set(0,0,0);hud(t);renderer.info.reset();sky.userData.update(renderer,t);const f=fin.uniforms;f.uT.value=t%100;f.uFade.value=me.on?Math.max(0,1-Math.max(0,front.go-.62)/.38):1;if(!dev.fast)comp.render(dt);if(front.go>=1)inside();}
function inside(){if(!front)return;const done1=front.done;comp.scene=scene;front.dispose();scene.add(sky);front=null;fin.uniforms.uZ.value=1;me.cut=true;me.rise=0;lens(baseFov);if(done1)done1();}
function tick(dt,t){
  if(front)return outside(dt,t);if(me.rise<1){me.rise=Math.min(1,me.rise+dt/.5);fin.uniforms.uFade.value=me.rise;}
  ctx.now=t;FINE.k=[1,.8,.7,.6,.5,.42,.36][lvl];if(me.on){move(dt);combat.pre(dt,t);}if(me.wave>0)me.wave-=dt;squat(dt,t);alive(t,dt);if(me.on)pair.update(dt,t);camera(dt,t);cam.updateMatrixWorld();PV.multiplyMatrices(cam.projectionMatrix,cam.matrixWorldInverse);const Z=dev.full?ALL.reduce((o,k)=>(o[k]=true,o),ZN):seen(cam.position,PV.elements,doorK);{const F=[];if(me.on)F.push([me.w.x,me.w.y,me.w.z]);for(const m of peersNow)F.push(m.p);for(const l of crowd.L)if(l.q)F.push(l.p);for(const l of extras.P)if(l.k==='walk')F.push(l.p);doors.update(dt,Z,F);}sync(dev.clock?t*1000:performance.now(),dt,t);guestLife(dt,t);mine(dt,t);drinkFx(dt,t);
  for(const m of modes)m.update(dt,m.zone?Z[m.zone]!==false&&!!Z[m.zone]:Z.g,t);fount.update(cam,Z.m);casino.update(dt,Z.s,t);bar4.update(dt,Z.h,t);cafe.update(dt,Z.e,t);fang.update(dt,Z.w,t);high.update(dt,Z.h,t);ecl.update(dt,Z.w,t);stg.update(dt,Z.w!==false&&!!Z.w,t,crowd,Snd.clubBeat());croup.update(dt,Z.s,t);const dm=[0,0,0];for(const a of arcs)if(Z[a.zone]&&P.mode!==a&&Math.hypot(a.c0[0]-cam.position.x,a.c0[2]-cam.position.z)<9)dm[a.n]=1;if(dm[0]||dm[1]||dm[2])demo(t,dt,dm,low);
  if(studio)studio.update(dt,t);const mt=show.update(dt,t,Z.h,Z.k,Math.hypot(cam.position.x+11.7,cam.position.z-.9)<8);crowd.update(dt,t,p=>Z[zoneOf(...p)],mt,cam,me.on?me:null);extras.update(dt,t,p=>Z[zoneOf(...p)],cam,me.on?me:null,PV,Snd.clubBeat());if(tele)tele.update(dt,t);if(planet)planet.update(dt,t,Z);if(arena)arena.update(dt,t);if(gorge)gorge.update(dt,t);combat.update(dt,t);if(cat)cat.update(dt,t,Z[zoneOf(...cat.p)]!==false&&Math.hypot(cat.p[0]-cam.position.x,cat.p[2]-cam.position.z)<(low?16:26));if(me.on&&t-(me.vr||0)>.05){me.vr=t;voice.recv();dub.update(t);}hud(t);
  const R=low?Math.min(4,[4,4,4,4,4,3,2.5][lvl]):[13,9,8,7,6,4,2.5][lvl];for(const m of zones)if(m.visible=!!Z[m.userData.zone])m.userData.d=m.geometry.boundingBox.distanceToPoint(cam.position);for(const m of lod)m.visible=m.visible&&(dev.full||m.userData.d<(m.material.name==='hull'?R:m.material.name==='metal'?R*1.35:R*1.5)*(m.userData.zone==='x'?3.4:1)); // под открытым небом мелочи видно дальше
  const R2=low?(lvl>4?-1:1):[7,5,4,3.5,1.5,1,-1][lvl];for(const[m,a,b]of plain)m.geometry=dev.full?a:m.userData.d<R2?a:b;
  if(me.on){Snd.listen(cam.position.x,cam.position.y,cam.position.z,me.yaw,me.pitch);Snd.frame(t,shakeV,zoneOf(cam.position.x,cam.position.y,cam.position.z),!!P.mode);}
  renderer.info.reset();if(!away)sky.userData.update(renderer,t);fin.uniforms.uT.value=t%100;fin.uniforms.uDim.value=away?1:dev.dim??0;comp.gloss=away?0:1;if(!dev.fast&&!(menu.up&&menu.draw(dt,t,comp,sky)))comp.render(dt);
}

// ───────────── экран входа ─────────────
function status(){
  const web=Net.kind==='web',n=peersNow.length,w=$('who');w.replaceChildren();const dot=document.createElement('i');dot.className=n?'on':Net.state;w.append(dot,n?(n===1?'Вы вдвоём':'На борту: '+(n+1)):Net.state==='off'?'Без сети':Net.state==='wait'?'Подключаюсь…':'Ждём второго');
  $('net').textContent=Net.state==='off'?'Онлайн здесь недоступен: войдите в аккаунт Claude и откройте страницу по приглашению. Осмотреть корабль можно и без сети.':n?'Второй игрок уже на борту.':web?'':'Второй игрок откроет эту же страницу по вашему приглашению и окажется на этом же корабле.';
  $('web').hidden=!web;if(web)$('code').textContent=Net.code||'';
}
const setMute=m=>{if(me.on&&m!==mute)toast(m?(TOUCH?'Звук выключен':'Звук выключен. Включить: M'):'Звук включён');mute=m;Snd.mute(m);$('bMute').setAttribute('aria-pressed',m);$('bMute').title=m?'Включить звук':'Выключить звук';};
$('bMute').onclick=()=>setMute(!mute);
$('bSnd').onclick=async()=>{const p=$('sndT'),was=Math.round(fps);p.hidden=false;Snd.start(K.marks.audio);if(mute)setMute(false);const s=await Snd.probe(),q=Snd.health();p.textContent=s==='running'?'Сейчас прозвучали три ноты, и игра звучит (уровень '+Math.round(q.level)+' дБ'+(q.fixes?', перезапусков '+q.fixes:'')+(juke.on?'':', музыка выключена у автомата')+'). Не слышно? Тогда его глушит не игра: правой кнопкой по вкладке → «Включить звук на сайте», проверьте громкость и куда выводится звук (наушники, колонки). На телефоне снимите беззвучный режим.':'Браузер не разрешил звук. Нажмите кнопку ещё раз. Если не поможет: значок слева от адреса → «Звук» → «Разрешить», затем обновите страницу.';p.textContent+=' Скорость: '+was+' кадров в секунду, качество '+(LEVELS.length-lvl)+' из '+LEVELS.length+', '+Math.round(innerWidth*PR)+'×'+Math.round(innerHeight*PR)+', рисует '+(GPU||'неизвестно что')+'.'+(SOFT?' В браузере выключено аппаратное ускорение, поэтому всё тормозит: Настройки → Система → «Использовать аппаратное ускорение».':'');};
$('bHelp').onclick=()=>{if(!front)menu.toggle();};$('bDub').onclick=()=>{menu.hide();Snd.start(K.marks.audio);setTimeout(()=>dub.show(),60);};{const L=[['обычная',1],['выше',1.5],['ещё выше',2.1],['ниже',.65],['ещё ниже',.4]],b=$('bSens'),i=()=>Math.max(0,L.findIndex(q=>q[1]===me.sens)),u=()=>{b.textContent=(TOUCH?'Чувствительность пальца: ':'Чувствительность мыши: ')+L[i()][0];};u();b.onclick=()=>{me.sens=L[(i()+1)%L.length][1];LS.set('sens',me.sens);u();};}{const L=[['сильнее',1],['слабее',.5],['почти нет',.12]],b=$('bShake'),u=()=>{b.textContent='Тряска камеры: '+(L.find(q=>q[1]===me.shake)||L[0])[0];};u();b.onclick=()=>{me.shake=L[(L.findIndex(q=>q[1]===me.shake)+1)%3][1];LS.set('shake',me.shake);u();};}
{const st=new Store('bort-music'),b=$('bOwn'),x=$('bOwnX'),f=$('ownF'),u=n=>{b.textContent=n?'Своя музыка: '+(n.length>26?n.slice(0,25)+'…':n):'Своя музыка: выбрать файл';x.hidden=!n;},play=k=>{juke.on=true;juke.k=k;juke.n++;Snd.juke(true,k);};u('');
 st.ready.then(()=>{const q=st.m.get('own');if(q&&q.f instanceof Blob){Snd.setOwn(q.f);u(q.n);}});b.onclick=()=>f.click();
 f.onchange=()=>{const q=f.files[0];f.value='';if(!q)return;if(q.size>80e6){toast('Файл больше 80 МБ. Возьмите MP3 или M4A');return;}Snd.start(K.marks.audio);if(mute)setMute(false);Snd.setOwn(q);st.put('own',{f:q,n:q.name.replace(/\.[^.]+$/,'')});u(q.name.replace(/\.[^.]+$/,''));play(4);toast('Ваша музыка играет на весь корабль');};
 x.onclick=()=>{Snd.setOwn(null);st.del('own');u('');if(juke.k===4)play(3);toast('Снова играет клубный микс');};Snd.ownBad(()=>{toast('Этот файл не открылся. Подойдёт MP3 или M4A без защиты');Snd.setOwn(null);st.del('own');u('');if(juke.k===4)play(3);});}
{const L=[['обычная',1],['громче',1.7],['тише',.5],['совсем тихо',.2]],b=$('bVol'),i=()=>Math.max(0,L.findIndex(q=>q[1]===LS.get('vol',1))),u=()=>{b.textContent='Громкость: '+L[i()][0];};u();Snd.volume(L[i()][1]);b.onclick=()=>{const v=L[(i()+1)%L.length][1];LS.set('vol',v);Snd.start(K.marks.audio);if(mute)setMute(false);Snd.volume(v);Snd.fx('ready');u();};}
{const b=$('bFull'),d=document,e=d.documentElement,rq=e.requestFullscreen||e.webkitRequestFullscreen;b.hidden=!rq;b.onclick=()=>{const f=d.fullscreenElement||d.webkitFullscreenElement;try{const r=f?(d.exitFullscreen||d.webkitExitFullscreen).call(d):rq.call(e);r&&r.catch&&r.catch(()=>toast('Здесь полный экран недоступен'));}catch(x){toast('Здесь полный экран недоступен');}};}
const save=()=>{prof.name=$('name').value.trim().slice(0,14);LS.set('name',prof.name);};const pick=i=>{prof.suit=i;prof.auto=false;LS.set('skin',i);mark();};
[[GUY,'guy','Парень в тёмной куртке'],[HERO,'hero','Девушка с чёрными волосами'],...SUITS.map((c,i)=>[i,'','Плюшевый скафандр '+(i+1),c])].forEach(([i,k,n,c])=>{const b=document.createElement('button');b.type='button';if(c)b.style.setProperty('--c',c);else b.className=k==='guy'?'hero guy':k;b.title=n;b.setAttribute('aria-label',n);b.dataset.i=i;b.onclick=()=>pick(i);$('suits').append(b);});
function mark(){[...$('suits').children].forEach(q=>q.setAttribute('aria-pressed',+q.dataset.i===prof.suit));}mark();
[...$('gfx').children].forEach((b,i)=>{b.setAttribute('aria-pressed',i===gfx);b.onclick=()=>{const was=low;gfx=i;LS.set('gfx',i);[...$('gfx').children].forEach((q,k)=>q.setAttribute('aria-pressed',k===i));tried=null;slow=0;LS.set('lvl',0);lvl=LV0();size();const need=gfx===1||gfx===0&&TOUCH;toast(need!==was?'Готово. После обновления страницы станет ещё '+(need?'легче':'подробнее'):'Готово');};});
$('name').value=prof.name;$('name').onchange=save;$('enterForm').onsubmit=e=>{e.preventDefault();enter();};
const rename=v=>{$('name').value=v;save();toast(prof.name?'Теперь вас зовут '+prof.name:'Имя убрано');};
const goCode=c=>{history.replaceState(null,'',location.search+'#'+c);LS.set('code',c);netWeb(c,myId);};
$('copy').onclick=async()=>{const u=location.href.split('#')[0]+'#'+Net.code,b=$('copy');try{await navigator.clipboard.writeText(u);b.textContent='Скопировано';}catch(e){b.textContent=u;}setTimeout(()=>{b.textContent='Скопировать ссылку';},3000);};
$('join').onsubmit=e=>{e.preventDefault();const c=$('jcode').value.toUpperCase().replace(/[^A-Z0-9]/g,'');if(c.length>=4){goCode(c);$('jcode').value='';$('jcode').blur();}};
function enter(){
  if(me.on)return;save();if(SOFT&&!DEV)setTimeout(()=>toast('В браузере выключено аппаратное ускорение, игра будет тормозить. Включите: Настройки → Система'),4000);Snd.start(K.marks.audio);Snd.juke(juke.on,juke.k);Snd.mute(mute);Snd.hello();const s=K.marks.spawn[peersNow.length?1:0];me.w=new Walker(K,s,doors.col);me.yaw=s[3]+Math.PI;me.pitch=0;me.sit=null;me.on=true;me.cut=true;view.x=s[0];view.y=EYE;view.z=s[2];
  document.body.classList.add('in');$('home').hidden=true;document.activeElement?.blur();grab();if(front)front.done=board;else board();
}
function board(){
  $('hud').hidden=false;if(jobs)jobs.hello();setTimeout(()=>pitLand().catch(()=>{}),14000);$('touch').hidden=!TOUCH;toast(TOUCH?'Левый палец: идти. Правый: смотреть':'WASD: идти, мышь: смотреть, E: действие');voice.ui&&voice.ui();{let n=0;const ask=()=>{const w=Snd.state()!=='running';$('bMute').classList.toggle('wait',w);if(w&&n++%4===0)toast('Звук ждёт касания: нажмите в любом месте');if(w||n<1)setTimeout(ask,2000);};setTimeout(ask,3000);}
}
const dev={TH:THREE,run:true,auto:false,pace,get q(){return[lvl,Math.round(fps),upAt];},get comp(){return comp;},me,U,K:null,force,tick,Net,cam,renderer,juke,friends,lamps,info:()=>({calls:renderer.info.render.calls,tris:renderer.info.render.triangles,lvl,PR}),put(x,y,z,yaw,pitch){me.w.x=x;me.w.y=y;me.w.z=z;me.w.vx=me.w.vz=me.w.vy=0;me.sit=null;me.w.ground=true;me.w.climb=false;me.cut=true;view.x=x;view.y=y+EYE;view.z=z;me.yaw=yaw;me.pitch=pitch||0;},find,act,scan(){const w=960,h=540,rt=new THREE.WebGLRenderTarget(w,h,{type:THREE.FloatType,samples:4,stencilBuffer:true});renderer.setRenderTarget(rt);renderer.clear();renderer.render(scene,cam);const b=new Float32Array(w*h*4);renderer.readRenderTargetPixels(rt,0,0,w,h,b);renderer.setRenderTarget(null);rt.dispose();let bad=0,at=null,mx=0;for(let i=0;i<b.length;i++){if(i%4===3)continue;if(!isFinite(b[i])||b[i]<-1e-3||b[i]>1e6){if(!bad++)at=[(i>>2)%w,(i>>2)/w|0,String(b[i])];}else mx=Math.max(mx,b[i]);}return{bad,at,mx:+mx.toFixed(1)};},
  poison(){const m=new THREE.Mesh(new THREE.PlaneGeometry(.02,.02),new THREE.ShaderMaterial({uniforms:{z:{value:0}},side:2,depthTest:false,vertexShader:'void main(){gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',fragmentShader:'uniform float z;void main(){gl_FragColor=vec4(vec3(z/z),1.);}'}));m.position.set(-.05,.05,-2);m.renderOrder=99;cam.add(m);},
  tipsy,frustum:m=>new THREE.Frustum().setFromProjectionMatrix(m),guest,P,fxs,give,sip,boards,get cat(){return cat;},get pair(){return pair;},get casino(){return casino;},get bar4(){return bar4;},get cafe(){return cafe;},get fang(){return fang;},get high(){return high;},get ecl(){return ecl;},get stg(){return stg;},get helm(){return helm;},get menu(){return menu;},get studio(){return studio;},get croup(){return croup;},get crowd(){return crowd;},get extras(){return extras;},get drive(){return ctx.drive;},get show(){return show;},get pool(){return pool;},get range(){return range;},get cards(){return cards;},get arcs(){return arcs;},get doors(){return doors;},get voice(){return voice;},get dub(){return dub;},get cat(){return cat;},get box(){return ctx.box;},get shops(){return ctx.shops;},get easel(){return ctx.easel;},get home(){return ctx.home;},chat,talkers,get talk(){return talk;},get self(){return self;},feel,view,prof,myId,enter2,lieDown,pois,ZN,get near(){return near;},get tele(){return tele;},get planet(){return planet;},get jobs(){return jobs;},get arena(){return arena;},get combat(){return combat;},get gorge(){return gorge;},pitBuild,canBuild,settle,ferry,get peers(){return peersNow;}};if(DEV)window.dev=dev;

async function boot(){window.boltUp=true;
  if(window.claude&&window.claude.use)netRoom().catch(()=>{Net.state='off';});
  else{const h=location.hash.slice(1).toUpperCase().replace(/[^A-Z0-9]/g,'');goCode(h.length>=4?h:LS.get('code','')||newCode());}
  await textures();await nap();K=dev.K=build();done++;bar();await nap();K.marks.audio={steam:K.steam,fans:K.marks.fans,juke:K.marks.juke,fount:K.marks.fount};U.uLMB.value=X.light_b;make(K);done++;bar();await nap();dress();games();K.batches=K.groups=null;pipeline();sky.userData.update(renderer,0,true);[scene.environment,REF.value]=reflections(world,X.light,[0,3,0],sky);done++;bar();await nap();
  try{await renderer.compileAsync(scene,cam);}catch(e){}
  if(!Q.has('nofront')){tick(.016,0);front=new Vessel(X,sky,low,calm);comp.scene=front.scene;fin.uniforms.uZ.value=.5;front.dev=dev;dev.front=front;try{await renderer.compileAsync(front.scene,cam);}catch(e){}}done++;bar();
  addEventListener('resize',()=>size());status();requestAnimationFrame(frame);setTimeout(()=>{document.body.classList.add('ready');$('enter').disabled=false;$('enter').textContent='Войти в корабль';dev.ready=true;npcs().then(()=>{dev.npc=true;});},60);
}
// экран не гаснет, пока играем; звук возвращается после сворачивания
let awake=null;const stay=async()=>{if(!me.on||awake||document.hidden||!navigator.wakeLock)return;try{awake=await navigator.wakeLock.request('screen');awake.addEventListener('release',()=>{awake=null;});}catch(e){awake=null;}};
document.addEventListener('visibilitychange',()=>{if(!document.hidden){Snd.wake();stay();}});for(const k of['pointerdown','touchend','keydown'])addEventListener(k,()=>{Snd.wake();stay();},{passive:true,capture:true});
canvas.addEventListener('webglcontextlost',e=>{e.preventDefault();$('lost').hidden=false;});$('reload').onclick=()=>location.reload();
boot().catch(e=>{console.error(e);$('enter').textContent='Не загрузилось';$('net').textContent='Корабль не загрузился. Проверьте интернет и обновите страницу.';});
