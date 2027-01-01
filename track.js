// Дороги: середина полотна, горки, наклон в поворотах, быстрый поиск места на круге и рельеф под колёсами.
// Без three.js: этим же пользуются физика (drivesim.js), уроки (school.js) и проверка (tools/drive-test.mjs).
// Дорог две: «Большое кольцо» в ангаре (здесь) и «Каньон» под открытым небом (canyon.js). Обе строит один и тот же Track.
const PI=Math.PI,cl=(x,a,b)=>x<a?a:x>b?b:x;
const cr=(a,b,c,d,t)=>{const A=Math.hypot(b[0]-a[0],b[1]-a[1])**.5,B=Math.hypot(c[0]-b[0],c[1]-b[1])**.5,C=Math.hypot(d[0]-c[0],d[1]-c[1])**.5;return[0,1].map(k=>{const m1=((b[k]-a[k])/A-(c[k]-a[k])/(A+B)+(c[k]-b[k])/B)*B,m2=((c[k]-b[k])/B-(d[k]-b[k])/(B+C)+(d[k]-c[k])/C)*B,u=t*t,v=u*t;return(2*v-3*u+1)*b[k]+(v-2*u+t)*m1+(3*u-2*v)*c[k]+(v-u)*m2;});};
export class Track{
  // hg: границы места; road: ширина; cp: опорные точки [x,z] или [x,z,y]; lx: черта старта (x на первой прямой); hill: [x,z,полдлины,высота]; bank(x,z,кривизна): наклон; fall: уклон насыпи 1:fall
  constructor(o){const{hg,cp,hill=[],lx,ds=.5,smooth=60}=o;this.HG=hg;this.road=o.road;const raw=[],Y=!!cp[0][2]||cp.some(p=>p[2]);
    cp.forEach((_,i)=>{const n=cp.length,g=k=>cp[(i+k+n)%n];for(let t=0;t<40;t++)raw.push(cr(g(-1),g(0),g(1),g(2),t/40));});
    // выровнять опорную ломаную, чтобы повороты шли без дёрганий
    for(let q=0;q<smooth;q++){const o=raw.map(p=>[...p]),n=raw.length;for(let i=0;i<n;i++)for(const k of[0,1])raw[i][k]=o[i][k]*.5+(o[(i+1)%n][k]+o[(i+n-1)%n][k])*.25;}
    const keep=Y?cp.map((c,i)=>[raw[i*40],c[2]||0]):null,i0=raw.findIndex((p,i)=>i<400&&p[0]>=lx);{const a=raw[i0-1],b=raw[i0],t=(lx-a[0])/(b[0]-a[0]);raw.push(...raw.splice(0,i0));raw.unshift([lx,a[1]+(b[1]-a[1])*t]);}
    let len=0;const cum=raw.map((p,i)=>{const q=raw[(i+1)%raw.length],l=len;len+=Math.hypot(q[0]-p[0],q[1]-p[1]);return l;});
    const N=this.N=Math.round(len/ds),STEP=this.STEP=len/N;this.LEN=len;
    // точки дороги: x, z, направление, кривизна, высота, наклон
    for(const k of['PX','PZ','TX','TZ','KV','PY','BK'])this[k]=new Float64Array(N);const{PX,PZ,TX,TZ,KV,PY,BK}=this;
    for(let i=0,j=0;i<N;i++){const s=i*STEP;while(j<raw.length-1&&cum[j+1]<=s)j++;const a=raw[j],b=raw[(j+1)%raw.length],l=(j+1<raw.length?cum[j+1]:len)-cum[j],t=(s-cum[j])/l;PX[i]=a[0]+(b[0]-a[0])*t;PZ[i]=a[1]+(b[1]-a[1])*t;}
    for(let i=0;i<N;i++){const a=(i+N-3)%N,b=(i+3)%N,x=PX[b]-PX[a],z=PZ[b]-PZ[a],l=Math.hypot(x,z);TX[i]=x/l;TZ[i]=z/l;}
    for(let i=0;i<N;i++){const a=(i+N-6)%N,b=(i+6)%N;KV[i]=Math.atan2(TX[a]*TZ[b]-TZ[a]*TX[b],TX[a]*TX[b]+TZ[a]*TZ[b])/(12*STEP);} // плюс: поворот направо
    const near0=(x,z)=>{let b=0,d=1e9;for(let i=0;i<N;i++){const q=(PX[i]-x)**2+(PZ[i]-z)**2;if(q<d){d=q;b=i;}}return b;};
    // высоты из опорных точек: плавно между ними, без перелётов
    if(keep){const P=keep.map(([p,y])=>[near0(...p)*STEP,y]).sort((a,b)=>a[0]-b[0]),n=P.length,g=k=>{const q=P[(k%n+n)%n];return[q[0]+Math.floor(k/n)*len,q[1]];},sl=k=>(g(k+1)[1]-g(k)[1])/Math.max(.01,g(k+1)[0]-g(k)[0]),m=k=>{const a=sl(k-1),b=sl(k);return a*b<=0?0:2*a*b/(a+b);};
      for(let i=0,k=-1;i<N;i++){const s=i*STEP;while(g(k+1)[0]<=s)k++;const[a,ya]=g(k),[b,yb]=g(k+1),h=b-a,t=(s-a)/h,u=t*t,v=u*t;PY[i]=(2*v-3*u+1)*ya+(v-2*u+t)*h*m(k)+(3*u-2*v)*yb+(v-u)*h*m(k+1);}}
    for(const[x,z,l,h]of hill){const c=near0(x,z)*STEP;for(let i=0;i<N;i++){let d=i*STEP-c;d-=Math.round(d/len)*len;if(Math.abs(d)<l){const u=.5+.5*Math.cos(PI*d/l);PY[i]=Math.max(PY[i],h*u);}}}
    // наклон дороги в повороте: внешний край выше
    {const t=new Float64Array(N);for(let i=0;i<N;i++)t[i]=o.bank(PX[i],PZ[i],KV[i]);const W=Math.round((o.bw||13)/STEP);let q=0;for(let i=-W;i<=W;i++)q+=t[(i+N)%N];for(let i=0;i<N;i++){BK[i]=q/(2*W+1);q+=t[(i+W+1)%N]-t[(i-W+N)%N];}}
    // k: поперёк дороги, плюс вправо по ходу. До SH полотно с обочиной, дальше насыпь спускается с уклоном 1:FALL
    this.HW=o.road/2;this.SH=this.HW+.9;this.FALL=o.fall||2.1;
    // сетка «ближайшая точка дороги» с шагом в метр
    const GX=this.GX=Math.ceil(hg.x1-hg.x0)+2,GZ=this.GZ=Math.ceil(hg.z1-hg.z0)+2,GR=this.GR=new Uint16Array(GX*GZ).fill(65535),RD=o.rd||17;
    {const D=new Float32Array(GX*GZ).fill(1e9);for(let i=0;i<N;i++){const gx=PX[i]-hg.x0,gz=PZ[i]-hg.z0,a=Math.max(0,Math.ceil(gx-RD)),b=Math.min(GX-1,Math.floor(gx+RD)),c=Math.max(0,Math.ceil(gz-RD)),d=Math.min(GZ-1,Math.floor(gz+RD));for(let z=c;z<=d;z++)for(let x=a;x<=b;x++){const q=(x-gx)**2+(z-gz)**2,j=z*GX+x;if(q<D[j]&&q<RD*RD){D[j]=q;GR[j]=i;}}}}
    this.out={s:0,k:0,i:0,t:0};this.at=this.at.bind(this);this.near=this.near.bind(this);this.roadY=this.roadY.bind(this);this.roadH=this.roadH.bind(this);}
  at(s){const{N,STEP}=this,u=((s/STEP)%N+N)%N,i=Math.floor(u),j=(i+1)%N,t=u-i,m=(A)=>A[i]+(A[j]-A[i])*t;return{x:m(this.PX),z:m(this.PZ),y:m(this.PY),tx:m(this.TX),tz:m(this.TZ),k:m(this.KV),b:m(this.BK)};}
  // ── рельеф ──
  lift(y,b,k){const SH=this.SH,q=cl(k,-SH,SH);let h=y+Math.abs(b)*(b>0?SH-q:SH+q);const o=Math.abs(k)-SH;if(o>0)h-=o/this.FALL;return h>0?h:0;}
  roadY(s,k){const a=this.at(s);return this.lift(a.y,a.b,k);}
  // место на круге: s вдоль дороги, k поперёк; null далеко от дороги
  near(x,z,all){const{HG,GX,GZ,GR,N,STEP,PX,PZ,TX,TZ,out}=this,gx=Math.round(x-HG.x0),gz=Math.round(z-HG.z0);let i=gx<0||gz<0||gx>=GX||gz>=GZ?65535:GR[gz*GX+gx];if(i===65535){if(!all)return null;let d=1e9;for(let j=0;j<N;j+=4){const q=(PX[j]-x)**2+(PZ[j]-z)**2;if(q<d){d=q;i=j;}}}
    // уточнить: шагать, пока проекция не попадёт на свой отрезок
    let u=0;for(let n=0;n<12;n++){u=((x-PX[i])*TX[i]+(z-PZ[i])*TZ[i])/STEP;if(u>.6)i=(i+(u>3?2:1))%N;else if(u<-.6)i=(i+N-(u<-3?2:1))%N;else break;}
    if(u<0){i=(i+N-1)%N;u+=1;}u=cl(u,0,1);const j=(i+1)%N,tx=TX[i]+(TX[j]-TX[i])*u,tz=TZ[i]+(TZ[j]-TZ[i])*u,px=PX[i]+(PX[j]-PX[i])*u,pz=PZ[i]+(PZ[j]-PZ[i])*u;
    out.i=i;out.t=u;out.s=(i+u)*STEP;out.k=(x-px)*-tz+(z-pz)*tx;return out;}
  roadH(x,z){const o=this.near(x,z);if(!o)return 0;const i=o.i,j=(i+1)%this.N,t=o.t,y=this.PY[i]+(this.PY[j]-this.PY[i])*t,b=this.BK[i]+(this.BK[j]-this.BK[i])*t;if(y<.004&&b<.0008&&b>-.0008)return 0;return this.lift(y,b,o.k);}
}
// ─────────── «Большое кольцо» в ангаре ───────────
export const HG={x0:-1,x1:215,z0:19.6,z1:149.6,h:12.5},ROAD=10.6,LX=38.1;
export const RING=new Track({hg:HG,road:ROAD,lx:LX,
  // опорные точки середины дороги, замкнуто, первый кусок: прямая вдоль гаражей
  cp:[[30,34.5],[52,34.5],[78,34.5],[104,34.5],[130,34.5],[154,34.5],[175,36.2],[192,43],[202,55.5],[199.5,70],[186,78.5],[170.5,75],[160,63.5],[147,55.5],[131.5,56],[119,64.5],[114.5,78.5],[121,91.5],[134.5,97],[152,97.6],[172,98],[189,103],[199,115],[197,129.5],[184,138.5],[166,139.5],[146,135],[126,127],[107,120.5],[90,123.5],[74,132],[56,138.6],[35,138.6],[17.5,131],[9.4,115.5],[8.2,97],[8.2,78],[8.2,60],[9.6,45.5],[17,36.4]],
  hill:[[164,68,22,2.6],[122,125.4,30,2.4],[8.2,92,23,2.3]],
  // у гаражей и площадки дорога ровная
  bank:(x,z,k)=>cl(k*2.3,-.115,.115)*cl(Math.max((x-62)/14,(z-60)/14),0,1)});
export const{LEN,N,STEP,PX,PZ,TX,TZ,KV,PY,BK,at,near,roadY,roadH,HW,SH,FALL}=RING;
