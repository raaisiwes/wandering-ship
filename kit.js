// Набор «деталей», из которых собран бар: коробки, трубы, тела вращения, заклёпки, наклейки.
// Работает и в браузере, и в Node: тот же код отдаёт геометрию в Blender для расчёта света.
export const rng=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const ID=[1,0,0,0,0,1,0,0,0,0,1,0];
export const mul=(a,b)=>{const o=[];for(let r=0;r<3;r++)for(let c=0;c<4;c++)o.push(a[r*4]*b[c]+a[r*4+1]*b[4+c]+a[r*4+2]*b[8+c]+(c===3?a[r*4+3]:0));return o;};
export const T=(x,y,z)=>[1,0,0,x,0,1,0,y,0,0,1,z];
const cs=a=>[Math.cos(a),Math.sin(a)];
export const RX=a=>{const[c,s]=cs(a);return[1,0,0,0,0,c,-s,0,0,s,c,0];},RY=a=>{const[c,s]=cs(a);return[c,0,s,0,0,1,0,0,-s,0,c,0];},RZ=a=>{const[c,s]=cs(a);return[c,-s,0,0,s,c,0,0,0,0,1,0];};
export const chain=(...m)=>m.reduce(mul);
const sub=(a,b)=>[a[0]-b[0],a[1]-b[1],a[2]-b[2]],add=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k],dot=(a,b)=>a[0]*b[0]+a[1]*b[1]+a[2]*b[2],cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]],len=a=>Math.hypot(a[0],a[1],a[2]),nrm=a=>{const l=len(a)||1;return[a[0]/l,a[1]/l,a[2]/l];};
const hex=h=>[1,3,5].map(i=>parseInt(h.substr(i,2),16)/255);

// Ячейки атласа tex/decals.webp (те же числа в tools/decals.html)
export const DECALS={emblem:[0,0,512,512],bar:[512,0,512,256],up:[1024,0,512,256],cargo:[1536,0,512,256],bolt:[512,256,768,256],debt:[1280,256,768,256],pipes:[0,512,768,192],shake:[768,512,768,192],zyuzya:[1536,512,512,192],lock:[0,704,640,256],void:[640,704,640,256],cat:[1280,704,256,256],heart:[1536,704,256,256],tally:[1792,704,256,256],darts:[0,960,512,512],score:[512,960,384,512],wanted:[896,960,384,512],band:[1280,960,384,512],gauge:[1664,960,256,256],gauge2:[1664,1216,256,256],arrow:[1920,960,128,512],stripe:[0,1472,1024,96],stripe2:[1024,1472,1024,96],num7:[0,1568,256,256],num3:[256,1568,256,256],fuel:[512,1568,512,160],planet:[1024,1568,384,256],dash:[1408,1568,512,256],tape:[512,1728,256,96],scratch:[768,1728,256,96],sign:[0,1824,2048,224]};

// Второй лист, tex/decals2.webp (2048×1280, числа из tools/decals2.html)
export const DECALS2={race:[0,0,320,448],tour:[320,0,320,448],robot:[640,0,320,448],nocat:[960,0,320,448],menu:[1280,0,352,448],easel:[1632,0,416,448],map:[0,448,512,384],blue:[512,448,512,384],rug:[1024,448,512,512],crack:[1536,448,512,512],draw1:[0,832,256,192],draw2:[256,832,256,192],draw3:[512,832,256,192],screen:[768,832,256,192],oil:[0,1024,256,256],splash:[256,1024,256,256],prints:[512,1024,128,256],aid:[640,1024,128,128],hot:[640,1152,128,128],l1:[768,1024,256,64],l2:[768,1088,256,64],l3:[768,1152,256,64],l4:[768,1216,256,64],marq:[1024,960,512,96],helm:[1024,1056,384,96],glass:[1024,1152,384,128],books:[1408,1056,256,128],fish:[1408,1184,256,96],face:[1664,960,192,160],feed:[1664,1120,192,160],hop:[1856,960,192,320]};

// Третий лист, tex/decals3.webp (2048×1408, числа из tools/decals3.html)
export const DECALS3={back:[0,0,1024,512],tir:[1024,0,1024,256],play:[1024,256,640,192],kot:[1664,256,384,192],m1:[0,512,512,96],m2:[512,512,512,96],m3:[1024,512,512,96],kiy:[1536,448,512,160],s1:[0,608,256,448],s2:[256,608,256,448],s3:[512,608,256,448],prize:[768,608,352,448],durak:[1120,608,320,448],pool:[1440,608,320,448],bar:[1760,608,288,448],wave1:[0,1056,1024,128],wave2:[0,1184,1024,128],exit:[1024,1056,384,128],w1:[1408,1056,256,256],w2:[1664,1056,256,256],rules:[1024,1184,384,128],teeth:[0,1312,1024,96]};
// Четвёртый лист, tex/decals4.webp (2048×1024, числа из tools/decals4.html): сцена, чилл-зона, жилой отсек, ринг
export const DECALS4={wOrb:[0,0,1024,256],wChill:[1024,0,512,256],wOts:[1536,0,512,256],...Object.fromEntries([0,1,2,3,4,5,6,7].map(i=>['wN'+i,[i*256,256,256,128]])),wRug1:[0,384,512,512],wRug2:[512,384,512,512],
  wP1:[1024,384,256,384],wP2:[1280,384,256,384],wP3:[1536,384,256,384],wP4:[1792,384,256,384],wA1:[1024,768,256,192],wA2:[1280,768,256,192],wA3:[1536,768,256,192],wA4:[1792,768,256,192],wCat:[0,896,512,128],wRing:[512,896,512,128]};
// Пятый лист, tex/decals5.webp (2048×1600, числа из tools/decals5.html): торговый ряд, панели автоматов cG0..4. mCans, mPack, mBook, mTags, mScr: по 8 картинок в ряд
export const DECALS5={...Object.fromEntries([0,1,2,3,4,5,6,7,8,9].map(i=>['mS'+i,[i%4*512,Math.floor(i/4)*160,512,160]])),mStreet:[1024,320,1024,160],mCans:[0,480,1024,128],mPack:[1024,480,1024,128],mScr:[0,608,1024,128],mTags:[1024,608,1024,128],
  ...Object.fromEntries([0,1,2,3,4,5,6,7].map(i=>['mP'+i,[i*256,736,256,384]])),mP8:[0,1120,512,256],mP9:[512,1120,256,256],mMat:[768,1120,512,256],mOpen:[1280,1120,256,128],mPay:[1280,1248,256,128],mMenu:[1536,1120,256,128],mMap:[1536,1248,256,128],...Object.fromEntries([0,1,2,3,4].map(i=>['cG'+i,[i*400,1376,400,224]]))};
// Шестой лист, tex/photos.webp (1536×1024): снимки пары, сняты самими героями игры (tools/photos.mjs)
export const DECALS6=Object.fromEntries([0,1,2,3,4,5].map(i=>['ph'+i,[i%3*512,Math.floor(i/3)*512,512,512]]));
// Седьмой лист, tex/decals7.webp (2048×1536, числа из tools/decals7.html): мостик, мастерская, кафе, автодром
export const DECALS7={kCafe:[0,0,1024,224],kStudio:[1024,0,1024,224],kHelm:[0,224,1024,160],kCas:[1024,224,512,160],kPool:[1536,224,512,160],kTrk:[0,384,1024,160],kFin:[1024,384,1024,160],kMenu:[0,544,512,512],kPal:[512,544,512,512],kStar:[1024,1056,512,224],kFang:[0,1280,512,224],kSmoke:[512,1280,512,224],kSoft:[1024,1280,512,224],kUp:[1536,1280,512,224],
  ...Object.fromEntries([0,1,2,3].flatMap(i=>[['kBan'+i,[1024,544+i*128,512,128]],['kA'+i,[1536+(i%2)*256,544+(i>>1)*368,256,368]]])),...Object.fromEntries([0,1,2,3,4,5,6,7].map(i=>['kC'+i,[i%4*256,1056+(i>>2)*112,256,112]]))};
const SHEETS=[[()=>DECALS,2048,2048],[()=>DECALS2,2048,1280],[()=>DECALS3,2048,1408],[()=>DECALS4,2048,1024],[()=>DECALS5,2048,1600],[()=>DECALS6,1536,1024],[()=>DECALS7,2048,1536]];
const lit=m=>/^(glow|sign|pane)/.test(m);
export function kit(seed=1){
  const K={batches:{},groups:{},charts:[],lights:[],col:[],ramps:[],seats:[],bottles:[],steam:[],marks:{}};
  let M=ID,att=null,grp=null,r0=rng(seed);const R=K.R=()=>r0();K.reseed=n=>{r0=rng(n);};K.fork=(n,f)=>{const o=r0;r0=rng(n);f();r0=o;};
  // насколько вещи потёрты: 1 как на свалке, меньше = чище
  K.clean=1;const wearOf=m=>/^(hull|metal|leather|wood)/.test(m)?K.clean:1;
  K.pick=a=>a[Math.floor(R()*a.length)];K.rr=(a,b)=>a+(b-a)*R();
  const bt=m=>{const t=grp?(K.groups[grp]=K.groups[grp]||{}):K.batches;return t[m]=t[m]||{p:[],n:[],uv:[],c:[],ch:[],st:[],i:[],j:[],k:[],f:[],fk:[]};};
  K.at=(m,f)=>{const o=M;M=mul(M,m);const r=f();M=o;return r;};
  // места: slot кладёт первые keep мест на номера с i (они уже заняты заглушками), остальные и всё из later уходит в конец списка
  K.extra=[];K.slot=(i,f,keep=99)=>{const n=K.seats.length;f();K.seats.splice(n).forEach((s,k)=>{k<keep?K.seats[i+k]=s:K.extra.push(s);});};K.later=f=>K.slot(0,f,0);
  K.group=(n,f)=>{const o=[M,grp,att];M=ID;grp=n;att=null;f();[M,grp,att]=o;};
  K.world=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z+M[3],M[4]*x+M[5]*y+M[6]*z+M[7],M[8]*x+M[9]*y+M[10]*z+M[11]];
  const wdir=(x,y,z)=>[M[0]*x+M[1]*y+M[2]*z,M[4]*x+M[5]*y+M[6]*z,M[8]*x+M[9]*y+M[10]*z];
  K.mat=()=>M;
  const chart=(w,h,d)=>{K.charts.push([w,h,d]);return K.charts.length-1;};
  // i: все треугольники, f: те же поверхности попроще (для далёких кусков), k и fk: какой вершиной треугольник приписан к куску
  // обход вершин по нормали: иначе поверхность видна и освещена с изнанки
  const turn=(b,ix,i0)=>{const p=b.p,n=b.n;for(let i=i0;i<ix.length;i+=3){const a=ix[i]*3,c=ix[i+1]*3,d=ix[i+2]*3,ux=p[c]-p[a],uy=p[c+1]-p[a+1],uz=p[c+2]-p[a+2],vx=p[d]-p[a],vy=p[d+1]-p[a+1],vz=p[d+2]-p[a+2];if((uy*vz-uz*vy)*(n[a]+n[c]+n[d])+(uz*vx-ux*vz)*(n[a+1]+n[c+1]+n[d+1])+(ux*vy-uy*vx)*(n[a+2]+n[c+2]+n[d+2])<-1e-9){const q=ix[i+1];ix[i+1]=ix[i+2];ix[i+2]=q;}}};
  // сетка (nu x nv): основа всех фигур
  K.grid=(mat,nu,nv,fn,w,h,o={})=>{
    const b=bt(mat),base=b.p.length/3,c=typeof o.c==='string'?hex(o.c):o.c||[1,1,1],wr=wearOf(mat),a=(o.a??.35)*wr,ch=att?att.ch:grp||lit(mat)?-1:chart(Math.max(w,.01),Math.max(h,.01),o.d??1);
    for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const s=i/nu,t=j/nv,q=fn(s,t,i,j),p=K.world(...q.p),n=wdir(...q.n);b.p.push(...p);b.n.push(...n);b.uv.push(q.u,q.v);const cc=q.c||c;b.c.push(cc[0],cc[1],cc[2],q.a===undefined?a:q.a*wr);b.ch.push(ch);if(att)b.st.push(att.s,att.t);else b.st.push(q.s??s,q.t??t);}
    const ix=att?b.j:b.i,W=nu+1,i0=ix.length,f0=b.f?b.f.length:0;for(let j=0;j<nv;j++)for(let i=0;i<nu;i++){const k=base+j*W+i;ix.push(k,k+1,k+W+1,k,k+W+1,k+W);}
    if(!att){const e=nu%2===0&&(nu>=12||nu>=8&&w<.8)?2:1;for(let j=0;j<nv;j++){for(let i=0;i<nu;i++){const k=base+j*W+i-i%e;b.k.push(k,k);}for(let i=0;i<nu;i+=e){const k=base+j*W+i;b.f.push(k,k+e,k+W+e,k,k+W+e,k+W);b.fk.push(k,k);}}}
    turn(b,ix,i0);if(!att)turn(b,b.f,f0);
    return ch;
  };
  // грань со скруглённой и облезшей кромкой; возвращает «место крепления»
  const face=(mat,O,U,V,N,w,h,b,o)=>{
    const B=bt(mat),base=B.p.length/3,c=typeof o.c==='string'?hex(o.c):o.c||[1,1,1],wr=wearOf(mat),a=(o.a??.35)*wr,ch=att?att.ch:grp||lit(mat)?-1:chart(w,h,o.d??1),ou=R()*7,ov=R()*7,us=o.us??1;
    const rg=b>0?[[b/2,b/2,1,o.e??.92],[b,0,0,o.e!==undefined?a:a*.45+.42],[Math.min(b+.05,w/3,h/3),0,0,a]]:[[0,0,0,a]];
    for(const[ins,dep,tilt,wr]of rg)for(const[su,sv]of[[-1,-1],[1,-1],[1,1],[-1,1]]){
      const x=su*(w/2-ins),y=sv*(h/2-ins),P=add(add(add(O,U,x),V,y),N,-dep),n=tilt?nrm(add(add(N,U,su*.75),V,sv*.75)):N;
      B.p.push(...K.world(...P));B.n.push(...wdir(...n));B.uv.push((x+ou)*us,(y+ov)*us);B.c.push(c[0],c[1],c[2],wr);B.ch.push(ch);if(att)B.st.push(att.s,att.t);else B.st.push(x/w+.5,y/h+.5);
    }
    const ix=att?B.j:B.i;for(let r=0;r<rg.length-1;r++)for(let k=0;k<4;k++){const p=base+r*4+k,q=base+r*4+(k+1)%4;ix.push(p,q,q+4,p,q+4,p+4);}
    const z=base+(rg.length-1)*4;ix.push(z,z+1,z+2,z,z+2,z+3);
    if(!att){for(let r=0;r<rg.length-1;r++)for(let k=0;k<4;k++)B.k.push(base+r*4+k,base+r*4+k);if(z>base)for(let k=0;k<4;k++){const p=base+k,q=base+(k+1)%4,d=z-base;B.f.push(p,q,q+d,p,q+d,p+d);B.fk.push(p,p);}B.f.push(z,z+1,z+2,z,z+2,z+3);B.k.push(z,z);B.fk.push(z,z);}
    return{ch,o:K.world(...O),U:wdir(...U),V:wdir(...V),N:wdir(...N),w,h};
  };
  // коробка по центру; o.f: какие грани рисовать (строчная буква: минус, заглавная: плюс)
  K.box=(mat,[x,y,z],o={})=>{const b=Math.min(o.b??.012,x/3,y/3,z/3),f=o.f||'xXyYzZ',F={};const g=(k,...a)=>{if(f.includes(k))F[k]=face(mat,...a,b,o);};
    g('Z',[0,0,z/2],[1,0,0],[0,1,0],[0,0,1],x,y);g('z',[0,0,-z/2],[-1,0,0],[0,1,0],[0,0,-1],x,y);g('X',[x/2,0,0],[0,0,-1],[0,1,0],[1,0,0],z,y);g('x',[-x/2,0,0],[0,0,1],[0,1,0],[-1,0,0],z,y);g('Y',[0,y/2,0],[1,0,0],[0,0,-1],[0,1,0],x,z);g('y',[0,-y/2,0],[1,0,0],[0,0,1],[0,-1,0],x,z);return F;};
  K.boxAt=(mat,x,y,z,s,o)=>K.at(T(x,y,z),()=>K.box(mat,s,o));
  K.quad=(mat,w,h,o={})=>face(mat,[0,0,0],[1,0,0],[0,1,0],[0,0,1],w,h,0,o); // в плоскости XY, лицом к +Z
  // мягкая коробка: подушки сидений
  K.soft=(mat,[x,y,z],r,o={})=>{const H=[x/2,y/2,z/2],ax=h=>[-h,-h+r*.35,-h+r,h-r,h-r*.35,h],F=[[0,1,2,1],[2,1,0,1],[0,2,1,1],[0,1,2,-1],[2,1,0,-1],[0,2,1,-1]];
    for(const[a,b,n,s]of F){const A=ax(H[a]),B=ax(H[b]),flip=(()=>{const e=[0,0,0],f=[0,0,0];e[a]=1;f[b]=1;return cross(e,f)[n]*s<0;})(),ou=R()*3;
      K.grid(mat,5,5,(q,t,i,j)=>{const I=flip?5-i:i,c=[0,0,0];c[a]=A[I];c[b]=B[j];c[n]=s*H[n];const p=c.map((v,k)=>Math.max(-H[k]+r,Math.min(H[k]-r,v))),d=nrm(sub(c,p)),P=add(p,d,r);return{p:P,n:d,u:c[a]+ou,v:c[b],s:flip?.5-A[I]/2/H[a]:.5+A[I]/2/H[a],t:.5+B[j]/2/H[b]};},2*H[a],2*H[b],o);}};
  // тело вращения вокруг Y
  K.lathe=(mat,pr,seg,o={})=>{
    const N=[];for(let i=0;i<pr.length-1;i++){const dx=pr[i+1][0]-pr[i][0],dy=pr[i+1][1]-pr[i][1],l=Math.hypot(dx,dy)||1;N.push([dy/l,-dx/l]);}
    const a0=o.a0??0,a1=o.a1??Math.PI*2;let i=0;
    while(i<pr.length-1){let j=i;while(j<pr.length-2&&N[j][0]*N[j+1][0]+N[j][1]*N[j+1][1]>.72)j++;
      let mono=!o.a1&&!o.a0;for(let k=i;k<=j;k++)if(Math.abs(N[k][1])<.55||(pr[k+1][0]-pr[k][0])*(pr[i+1][0]-pr[i][0])<0)mono=false; // плоская крышка: лежит на карте света кругом, а не веером, иначе в центре видны лучи
      const run=pr.slice(i,j+2),ls=[0];for(let k=1;k<run.length;k++)ls.push(ls[k-1]+Math.hypot(run[k][0]-run[k-1][0],run[k][1]-run[k-1][1]));
      const flat=Math.abs(N[i][1])>.9&&(!o.a1),rm=Math.max(...run.map(p=>p[0])),L=ls[ls.length-1],nn=run.map((_,k)=>{const a=N[i+Math.max(0,k-1)],b=N[i+Math.min(k,run.length-2)];const n=[a[0]+b[0],a[1]+b[1]],l=Math.hypot(...n)||1;return[n[0]/l,n[1]/l];}),ou=R()*3;
      K.grid(mat,seg,run.length-1,(s,t,ii,jj)=>{const A=a1+(a0-a1)*s,c=Math.cos(A),q=Math.sin(A);return{p:[run[jj][0]*c,run[jj][1],run[jj][0]*q],n:[nn[jj][0]*c,nn[jj][1],nn[jj][0]*q],u:flat?run[jj][0]*c+ou:s*(a1-a0)*rm+ou,v:flat?run[jj][0]*q:run[jj][1]+run[jj][0]*.3,s:mono?.5+run[jj][0]*c/rm/2:s,t:mono?.5+run[jj][0]*q/rm/2:ls[jj]/L};},mono?rm*2:rm*(a1-a0),mono?rm*2:L,o);
      i=j+1;}
  };
  K.cyl=(mat,r,h,seg=12,o={})=>{const b=Math.min(o.b??.01,r/3,h/3);K.lathe(mat,o.open?[[r,0],[r,h]]:[[0,0],[r-b,0],[r,b],[r,h-b],[r-b,h],[0,h]],seg,o);};
  // труба по точкам
  K.tube=(mat,P,r,seg=8,o={})=>{
    const n=P.length,tan=P.map((p,i)=>nrm(sub(P[o.closed?(i+1)%n:Math.min(i+1,n-1)],P[o.closed?(i+n-1)%n:Math.max(i-1,0)])));
    let u=nrm(cross(tan[0],Math.abs(tan[0][1])>.9?[1,0,0]:[0,1,0]));const fr=[u];for(let i=1;i<n;i++){u=nrm(sub(u,tan[i].map(v=>v*dot(u,tan[i]))));fr.push(u);}
    const pts=o.closed?[...P,P[0]]:P,ls=[0];for(let i=1;i<pts.length;i++)ls.push(ls[i-1]+len(sub(pts[i],pts[i-1])));const L=ls[ls.length-1]||1,ou=R()*3;
    return K.grid(mat,seg,pts.length-1,(s,t,i,j)=>{const k=j%n,A=s*Math.PI*2,v=cross(tan[k],fr[k]),d=add(fr[k].map(q=>q*Math.cos(A)),v,Math.sin(A)),rr=typeof r==='function'?r(ls[j]/L):r;return{p:add(pts[j],d,rr),n:d,u:s*Math.PI*2*rr+ou,v:ls[j],t:ls[j]/L,a:o.sw?o.sw*Math.sin(Math.PI*ls[j]/L):undefined};},2*Math.PI*(typeof r==='function'?r(.5):r),L,o);
  };
  // труба с плавными коленами
  K.pipe=(mat,P,r,o={})=>{const q=[P[0]],bd=o.bend??r*2.6;for(let i=1;i<P.length-1;i++){const a=sub(P[i-1],P[i]),b=sub(P[i+1],P[i]),k=Math.min(bd,len(a)/2.01,len(b)/2.01),A=add(P[i],nrm(a),k),B=add(P[i],nrm(b),k);for(let t=0;t<=5;t++){const s=t/5;q.push(add(add(A.map(v=>v*(1-s)*(1-s)),P[i],2*s*(1-s)),B,s*s));}}q.push(P[P.length-1]);K.tube(mat,q,r,o.seg??10,o);
    if(o.fl)for(let i=0;i<P.length-1;i++){const d=sub(P[i+1],P[i]),l=len(d),nx=nrm(d),n=Math.max(1,Math.round(l/o.fl));for(let k=0;k<n;k++){const c=add(P[i],nx,l*(k+.5)/n);K.along(c,nx,()=>{K.lathe(mat,[[r,-.05],[r*1.22,-.05],[r*1.22,.05],[r,.05]],o.seg??10,{...o,a:.75,d:.5});});}}};
  // система координат с осью Y вдоль d
  K.along=(p,d,f)=>{const y=nrm(d),x=nrm(cross(Math.abs(y[1])>.9?[1,0,0]:[0,1,0],y)),z=cross(x,y);return K.at([x[0],y[0],z[0],p[0],x[1],y[1],z[1],p[1],x[2],y[2],z[2],p[2]],f);};
  K.rod=(mat,a,b,r,seg=6,o={})=>K.tube(mat,[a,b],r,seg,{d:.6,...o});
  K.hang=(a,b,sag,r,o={})=>{const n=o.n||12,P=[];for(let i=0;i<=n;i++){const t=i/n;P.push([a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t-sag*4*t*(1-t),a[2]+(b[2]-a[2])*t]);}K.tube('cable',P,r,5,{c:o.c||'#26292b',a:0,d:.35,sw:o.sw});return P;};
  K.ring=(mat,R0,r,s1=20,s2=8,o={})=>{const P=[],a0=o.from??0,a1=o.to??Math.PI*2,cl=o.from===undefined;for(let i=0;i<(cl?s1:s1+1);i++){const a=a0+(a1-a0)*i/s1;P.push([Math.cos(a)*R0,Math.sin(a)*R0,0]);}K.tube(mat,P,r,s2,{...o,closed:cl});};
  // выдавленный контур (x,y), толщина по z
  K.extrude=(mat,poly,dz,o={})=>{
    let A=0;poly.forEach((p,i)=>{const q=poly[(i+1)%poly.length];A+=p[0]*q[1]-q[0]*p[1];});if(A<0)poly=poly.slice().reverse();
    const xs=poly.map(p=>p[0]),ys=poly.map(p=>p[1]),x0=Math.min(...xs),y0=Math.min(...ys),w=Math.max(...xs)-x0,h=Math.max(...ys)-y0,tri=[],ix=poly.map((_,i)=>i),cr=(a,b,c)=>(b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0]);
    let guard=0;while(ix.length>3&&guard++<500){let ok=false;for(let i=0;i<ix.length;i++){const a=ix[(i+ix.length-1)%ix.length],b=ix[i],c=ix[(i+1)%ix.length];if(cr(poly[a],poly[b],poly[c])<=1e-9)continue;if(ix.some(k=>k!==a&&k!==b&&k!==c&&cr(poly[a],poly[b],poly[k])>=-1e-9&&cr(poly[b],poly[c],poly[k])>=-1e-9&&cr(poly[c],poly[a],poly[k])>=-1e-9))continue;tri.push(a,b,c);ix.splice(i,1);ok=true;break;}if(!ok)break;}if(ix.length===3)tri.push(...ix);
    const B=bt(mat),c=typeof o.c==='string'?hex(o.c):o.c||[1,1,1],wr=wearOf(mat),a=(o.a??.35)*wr,F=[];
    for(const s of[1,-1]){const ch=att?att.ch:grp?-1:chart(w,h,o.d??1),base=B.p.length/3;for(const p of poly){B.p.push(...K.world(p[0],p[1],s*dz/2));B.n.push(...wdir(0,0,s));B.uv.push(p[0],p[1]);B.c.push(...c,a);B.ch.push(ch);if(att)B.st.push(att.s,att.t);else B.st.push((p[0]-x0)/w,(p[1]-y0)/h);}const I=att?B.j:B.i;for(let i=0;i<tri.length;i+=3)s>0?I.push(base+tri[i],base+tri[i+1],base+tri[i+2]):I.push(base+tri[i],base+tri[i+2],base+tri[i+1]);if(!att)for(let i=0,n=B.i.length-tri.length;i<tri.length;i+=3){B.k.push(base);B.f.push(B.i[n+i],B.i[n+i+1],B.i[n+i+2]);B.fk.push(base);}}
    for(let i=0;i<poly.length;i++){const p=poly[i],q=poly[(i+1)%poly.length],d=nrm([q[0]-p[0],q[1]-p[1],0]),n=[d[1],-d[0],0],L=Math.hypot(q[0]-p[0],q[1]-p[1]);F.push(face(mat,[(p[0]+q[0])/2,(p[1]+q[1])/2,0],[0,0,-1],d,n,dz,L,0,{...o,a:Math.min(1,a+.2)}));}
    return F;
  };
  // крепление мелочей к грани: они берут свет из её точки и не участвуют в расчёте
  K.on=(F,u,v,rot,f)=>{const o=[M,att],{U,V,N,o:q}=F;M=mul([U[0],V[0],N[0],q[0]+U[0]*u+V[0]*v,U[1],V[1],N[1],q[1]+U[1]*u+V[1]*v,U[2],V[2],N[2],q[2]+U[2]*u+V[2]*v],RZ(rot||0));if(F.ch>=0&&!grp)att={ch:F.ch,s:Math.max(0,Math.min(1,u/F.w+.5)),t:Math.max(0,Math.min(1,v/F.h+.5))};f();[M,att]=o;};
  const dome=(r,c,a)=>{const b=bt('hull'),base=b.p.length/3,k=typeof c==='string'?hex(c):c;const pu=(x,y,z,n)=>{b.p.push(...K.world(x,y,z));b.n.push(...wdir(...n));b.uv.push(x*4+base*.01,y*4);b.c.push(k[0],k[1],k[2],a);b.ch.push(att?att.ch:-1);b.st.push(att?att.s:0,att?att.t:0);};
    for(let i=0;i<6;i++){const q=i*Math.PI/3,C=Math.cos(q),S=Math.sin(q);pu(C*r,S*r,0,[C,S,.2]);pu(C*r*.72,S*r*.72,r*.48,[C*.7,S*.7,.7]);}pu(0,0,r*.62,[0,0,1]);
    for(let i=0;i<6;i++){const p=base+i*2,q=base+((i+1)%6)*2;b.j.push(p,q,q+1,p,q+1,p+1,p+1,q+1,base+12);}};
  K.rivet=(F,u,v,r=.017,c='#8b8074',a=.55)=>K.on(F,u,v,0,()=>dome(r,c,a));
  K.rivets=(F,ins=.06,step=.3,r=.016,c)=>{const w=F.w-ins*2,h=F.h-ins*2;if(w<.05||h<.05)return;const nx=Math.max(1,Math.round(w/step)),ny=Math.max(1,Math.round(h/step));for(let i=0;i<=nx;i++)for(const s of[-1,1])K.rivet(F,-w/2+w*i/nx,s*h/2,r,c);for(let i=1;i<ny;i++)for(const s of[-1,1])K.rivet(F,s*w/2,-h/2+h*i/ny,r,c);};
  K.decal=(n,w,h,o={})=>{const v=o.s3?2:DECALS7[n]?6:DECALS6[n]?5:DECALS5[n]?4:DECALS4[n]?3:DECALS[n]?0:DECALS2[n]?1:2,[D,AW,AH]=SHEETS[v],[x,y,cw,ch]=D()[n],r=o.rep||[0,1];if(v)o={mat:'decal'+(v+1),...o};K.grid(o.mat||'decal',1,1,(s,t)=>({p:[(s-.5)*w,(t-.5)*h,.007],n:[0,0,1],u:(x+cw*(r[0]+(r[1]-r[0])*s))/AW,v:1-(y+ch*(1-t))/AH}),w,h,{a:1,d:.5,...o});};
  K.decalOn=(F,n,u,v,w,h,rot=0,o)=>{const s=att;const m=M,{U,V,N,o:q}=F;M=mul([U[0],V[0],N[0],q[0]+U[0]*u+V[0]*v,U[1],V[1],N[1],q[1]+U[1]*u+V[1]*v,U[2],V[2],N[2],q[2]+U[2]*u+V[2]*v],RZ(rot));K.decal(n,w,h,o);M=m;att=s;};
  K.free=f=>{const o=att;att=null;f();att=o;};
  // свет, препятствия, места
  K.light=(t,p,c,w,o={})=>K.lights.push({t,p:K.world(...p),d:wdir(...(o.d||[0,-1,0])),u:wdir(...(o.u||[1,0,0])),c:hex(c),w,...o});
  K.solid=(x0,x1,y0,y1,z0,z1)=>{const c=K.world((x0+x1)/2,0,(z0+z1)/2),y=K.world(0,0,0)[1];K.col.push([+c[0].toFixed(3),+c[2].toFixed(3),+((x1-x0)/2).toFixed(3),+((z1-z0)/2).toFixed(3),+Math.atan2(M[8],M[0]).toFixed(4),+(y+y0).toFixed(3),+(y+y1).toFixed(3)]);};
  K.seat=(x,y,z,yaw=0)=>{const p=K.world(x,y,z),d=wdir(Math.sin(yaw),0,Math.cos(yaw));K.seats.push([...p.map(v=>+v.toFixed(3)),+Math.atan2(d[0],d[2]).toFixed(3)]);};
  K.bottle=(x,y,z,k,c,g=1,tilt)=>{K.bottles.push({m:tilt?mul(mul(M,T(x,y,z)),tilt):mul(M,T(x,y,z)),k,c:hex(c),g});};
  K.puff=(x,y,z,d,o={})=>K.steam.push({p:K.world(x,y,z),d:wdir(...d),...o});
  return K;
}
