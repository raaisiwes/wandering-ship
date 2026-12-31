// Краска и холст: чистый расчёт без браузера, его же гоняет tools/paint-test.mjs.
// На каждый пиксель: сухой слой (цвет и рельеф), сырое масло (пигмент, сила, толщина) и вода с пигментом.
// Масло смешивается по Кубелке и Мунку: синее с жёлтым даёт зелёное. Акварель течёт, сохнет и темнеет по краю.
export const TS=64; // клетка: по ним считается отмена, вода и что перерисовать
const {min,max,floor,ceil,abs,sqrt,exp,log,hypot,cos,sin,atan2,PI}=Math,cl=(x,a,b)=>x<a?a:x>b?b:x;
export const lin=v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4;
export const hex=h=>[1,3,5].map(i=>lin(parseInt(h.substr(i,2),16)/255));
const S8=new Uint8Array(4097);for(let i=0;i<=4096;i++){const v=i/4096;S8[i]=Math.round(255*(v<=.0031308?v*12.92:1.055*v**(1/2.4)-.055));}
const EX=new Float32Array(2049);for(let i=0;i<=2048;i++)EX[i]=exp(-i/256);const ex=x=>x>=8?0:EX[x*256|0]; // e^-x
export const css=c=>'#'+c.map(v=>S8[cl(v,0,1)*4096|0].toString(16).padStart(2,'0')).join('');
const rnd=s=>()=>{s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};

// ─── краски: отражение → поглощение к рассеянию; белила и жёлтые рассеивают сильнее, поэтому кроют
const KSof=r=>{r=cl(r,.012,.985);return(1-r)*(1-r)/(2*r);},Rof=k=>1+k-sqrt(k*(k+2));
export function pigment(c){const y=.3*c[0]+.59*c[1]+.11*c[2],mn=min(...c),s=.8+5.2*mn**1.5+1.1*y;return{c,k:c.map(KSof),s,w:c.map(v=>-log(cl(v*1.02,.012,1)))};}

// ─── фактура: плитка 256×256, 1 вершина, 0 впадина
export const GRAIN={canvas:0,paper:1,smooth:2};const GC={};
export function grain(k){if(GC[k])return GC[k];const N=256,g=new Float32Array(N*N),R=rnd(77+k),nz=(p)=>{const n=N/p,a=new Float32Array(n*n);for(let i=0;i<a.length;i++)a[i]=R();return(x,y)=>{const u=x/p,v=y/p,i=floor(u),j=floor(v),f=u-i,q=v-j,a1=f*f*(3-2*f),b1=q*q*(3-2*q),A=a[(j%n)*n+i%n],B=a[(j%n)*n+(i+1)%n],C=a[((j+1)%n)*n+i%n],D=a[((j+1)%n)*n+(i+1)%n];return A+(B-A)*a1+(C-A)*b1+(A-B-C+D)*a1*b1;};};
  const a=nz(4),b=nz(8),c=nz(2),d=nz(32);for(let y=0;y<N;y++)for(let x=0;x<N;x++){let v;
    if(k===0){const u=x*3/16,w=y*3/16,wx=abs(sin(PI*u)),wy=abs(sin(PI*w)),o=(floor(u)+floor(w))%2;v=.2+.42*(o?wx*(.55+.45*wy):wy*(.55+.45*wx))+.34*a(x,y)+.16*(d(x,y)-.5);}
    else if(k===1)v=.42*b(x,y)+.36*a(x,y)+.16*c(x,y)+.1*d(x,y);else v=.5+.06*(c(x,y)-.5);g[y*N+x]=cl(v,0,1);}
  if(k<2){let m=0;for(const v of g)m+=v;m/=g.length;let s=0;for(const v of g)s+=(v-m)**2;s=sqrt(s/g.length);for(let i=0;i<g.length;i++)g[i]=cl(.5+(g[i]-m)/s*.21,0,1);}return GC[k]=g;}
export const BASES=[{n:'Холст',g:0,c:'#efe7d6'},{n:'Бумага',g:1,c:'#f5f1e6'},{n:'Крафт',g:1,c:'#b48d62'},{n:'Чёрный холст',g:0,c:'#1d1b20'},{n:'Ночное небо',g:0,c:'#171c38'}];

// ─── инструменты: k семейство, r [от, до] радиус в долях короткой стороны, sp шаг в радиусах
export const TOOLS=[
  {id:'round',n:'Круглая кисть',k:'oil',r:[.004,.075],sp:.17,hu:1,d:.42},{id:'flat',n:'Плоская щетина',k:'oil',r:[.01,.13],sp:.09,hu:.3,d:.36,flat:1},{id:'knife',n:'Мастихин',k:'knife',r:[.015,.14],sp:.05,hu:.16,flat:1},
  {id:'water',n:'Акварель',k:'water',r:[.006,.12],sp:.1},{id:'pencil',n:'Карандаш',k:'dry',r:[.0009,.012],sp:.35,g:1.0,o:.42},{id:'coal',n:'Уголь',k:'dry',r:[.003,.045],sp:.22,g:1.25,o:.36,dust:1},{id:'pastel',n:'Пастель',k:'dry',r:[.004,.05],sp:.2,g:.9,o:.5,dust:1,h:.05},
  {id:'ink',n:'Тушь',k:'ink',r:[.001,.022],sp:.22},{id:'spray',n:'Баллончик',k:'spray',r:[.02,.16]},{id:'stars',n:'Звёздная пыль',k:'stars',r:[.012,.14]},{id:'finger',n:'Палец',k:'smear',r:[.008,.09],sp:.14},{id:'rub',n:'Ластик',k:'rub',r:[.004,.1],sp:.2}];
const NV=64,NU=8,NC=NV*NU;

export class Sheet{
  constructor(W,H,base=0,undo=48e6){this.W=W;this.H=H;this.q=min(W,H);this.tw=ceil(W/TS);this.th=ceil(H/TS);const n=W*H,t=this.tw*this.th;this.n=n;
    this.R=new Float32Array(n);this.G=new Float32Array(n);this.B=new Float32Array(n);this.Z=new Float32Array(n);this.oil=null;this.wat=null;
    this.px=new Uint8Array(n*4);this.hz=new Float32Array(n);this.tD=new Uint8Array(t);this.tO=new Uint8Array(t);this.tW=new Uint8Array(t);
    this.undoMax=undo;this.sq=0;this.tS=new Int32Array(t);this.bytes=0;this.H0=[];this.step=null;this.drips=[];this.acc=new Float32Array(ceil(W/12)*ceil(H/12));this.aw=ceil(W/12);this.S={};this.tick_=0;this.used=false;this.blank(base);}
  blank(b,col){const o=BASES[b]||BASES[0];this.base=BASES[b]?b:0;this.bc=col||hex(o.c);this.g=grain(o.g);this.gk=o.g;this.R.fill(this.bc[0]);this.G.fill(this.bc[1]);this.B.fill(this.bc[2]);this.Z.fill(0);if(this.oil)for(const a of this.oil)a.fill(0);if(this.wat)for(const a of this.wat)a.fill(0);this.tO.fill(0);this.tW.fill(0);this.tD.fill(1);this.drips.length=0;this.acc.fill(0);this.H0=[];this.step=null;this.bytes=0;this.S={};this.used=false;}
  needOil(){return this.oil||(this.oil=[0,1,2,3,4].map(()=>new Float32Array(this.n)));} // k0 k1 k2 (умноженные), сила, толщина
  needWat(){return this.wat||(this.wat=[0,1,2,3].map(()=>new Float32Array(this.n)));} // пигмент ×3, вода

  // ─── отмена: перед первой правкой клетка запоминается
  save(t){const s=this.step;if(!s||s.m.has(t))return;const{W,H,tw}=this,x0=t%tw*TS,y0=floor(t/tw)*TS,w=min(TS,W-x0),h=min(TS,H-y0),grab=L=>{const o=new Float32Array(L.length*w*h);let k=0;for(const a of L)for(let y=0;y<h;y++){const i=(y0+y)*W+x0;o.set(a.subarray(i,i+w),k);k+=w;}return o;};
    const o={d:grab([this.R,this.G,this.B,this.Z]),o:this.oil&&this.tO[t]?grab(this.oil):null,w:this.wat&&this.tW[t]?grab(this.wat):null};o.p=this.tS[t];s.m.set(t,o);const b=(o.d.length+(o.o?o.o.length:0)+(o.w?o.w.length:0))*4;s.b+=b;this.bytes+=b;while(this.bytes>this.undoMax&&this.H0.length>1&&this.H0[0]!==s)this.bytes-=this.H0.shift().b;}
  put(t,o){const{W,H,tw}=this,x0=t%tw*TS,y0=floor(t/tw)*TS,w=min(TS,W-x0),h=min(TS,H-y0),back=(L,s)=>{let k=0;for(const a of L)for(let y=0;y<h;y++){const i=(y0+y)*W+x0;if(s)a.set(s.subarray(k,k+w),i);else a.fill(0,i,i+w);k+=w;}};back([this.R,this.G,this.B,this.Z],o.d);if(this.oil)back(this.oil,o.o);if(this.wat)back(this.wat,o.w);this.tO[t]=o.o?1:0;this.tW[t]=o.w?1:0;this.tD[t]=1;this.tS[t]=o.p;}
  mark(who=0){this.step={m:new Map(),b:0,who};this.H0.push(this.step);if(this.H0.length>60)this.bytes-=this.H0.shift().b;}
  // 1: отменено, 0: нечего, -1: поверх уже нарисовал второй, его мазок стирать нельзя
  undo(who=0){for(let i=this.H0.length-1;i>=0;i--){const s=this.H0[i];if(s.who!==who)continue;for(const[t,o]of s.m)if(o.q&&this.tS[t]!==o.q)return-1;for(const[t,o]of s.m)this.put(t,o);this.drips.length=0;this.H0.splice(i,1);this.bytes-=s.b;if(this.step===s)this.step=this.H0[this.H0.length-1]||null;return 1;}return 0;}
  canUndo(who=0){return this.H0.some(s=>s.who===who);}
  touch(x0,y0,x1,y1){const tw=this.tw,a=max(0,x0>>6),b=min(tw-1,x1>>6),c=max(0,y0>>6),d=min(this.th-1,y1>>6);for(let j=c;j<=d;j++)for(let i=a;i<=b;i++){const t=j*tw+i;this.save(t);this.tD[t]=1;const e=this.step&&this.step.m.get(t);if(e)e.q=this.tS[t]=++this.sq;}}

  // ─── кисть в руке: 64 щетинки поперёк, 8 вдоль; у каждой свой запас и цвет
  static brush(){const b={l:new Float32Array(NC),k0:new Float32Array(NC),k1:new Float32Array(NC),k2:new Float32Array(NC),s:new Float32Array(NC),pr:new Float32Array(257),d:new Float32Array(NC*3),full:false,seed:1};Sheet.comb(b,1);return b;}
  static comb(b,seed){const R=rnd(seed);b.seed=seed;let a=R(),c=R();for(let i=0;i<=256;i++){if(i%7===0)a=R();if(i%19===0)c=R();b.pr[i]=cl(.2+.5*a+.25*c+.16*R(),0,1);}const p=b.pr.slice();for(let i=1;i<256;i++)b.pr[i]=(p[i-1]+2*p[i]+p[i+1])/4;}
  // набрать краску; k: сколько старой остаётся (грязная кисть)
  static dip(b,P,k=0,amt=1){const R=rnd(b.seed+7);for(let i=0;i<NC;i++){const v=amt*(.8+.4*R())*(1-k*.5);b.l[i]=b.l[i]*k+v;b.k0[i]=b.k0[i]*k+P.k[0]*P.s*v;b.k1[i]=b.k1[i]*k+P.k[1]*P.s*v;b.k2[i]=b.k2[i]*k+P.k[2]*P.s*v;b.s[i]=b.s[i]*k+P.s*v;}b.full=true;}
  static rinse(b){for(const a of[b.l,b.k0,b.k1,b.k2,b.s])a.fill(0);b.full=false;}
  // какого цвета сейчас кисть
  static color(b){let a=0,c=0,d=0,s=0,l=0;for(let i=0;i<NC;i++){a+=b.k0[i];c+=b.k1[i];d+=b.k2[i];s+=b.s[i];l+=b.l[i];}return s>1e-6?{c:[Rof(a/s),Rof(c/s),Rof(d/s)],l:l/NC}:null;}

  // ─── мазок. o: {t инструмент, P краска, r размер 0..1, a густота 0..1, w вода или смешивание 0..1, b кисть, seed, who}
  // o.with: ключ мазка, вместе с которым отменяется этот (зеркальные кисти)
  begin(o,x,y,p){const T=TOOLS[o.t],q=this.q,s={...o,T,R:q*(T.r[0]+(T.r[1]-T.r[0])*o.r**1.6),x,y,p,px:x,py:y,mx:x,my:y,mp:p,left:0,an:null,rn:rnd(o.seed|0),len:0};const b0=o.with!==undefined&&this.S[o.with];if(b0)this.step=b0.step;else this.mark((o.who||0)>>3);s.step=this.step;this.S[o.who||0]=s;this.used=true;s.R=max(s.R,T.k==='dry'||T.k==='ink'?.55:1.6);
    if(T.k==='oil'||T.k==='knife')this.needOil();if(T.k==='water')this.needWat();if(T.k==='smear')s.b.has=false;if(T.k==='spray'||T.k==='stars')this.puff(s,x,y,p,2);else if(T.k==='ink'||T.k==='dry'||T.k==='water')this.dab(s,x,y,p);return s;}
  // точка пути; dt: сколько тактов (1/30 с) прошло
  move(who,x,y,p,dt=1){const s=this.S[who];if(!s)return;this.step=s.step;if(s.T.k==='spray'||s.T.k==='stars'){const n=max(1,min(8,dt));for(let i=1;i<=n;i++)this.puff(s,s.x+(x-s.x)*i/n,s.y+(y-s.y)*i/n,p,1);s.x=x;s.y=y;return;}
    const mx=(s.x+x)/2,my=(s.y+y)/2,mp=(s.p+p)/2;this.bend(s,s.mx,s.my,s.mp,s.x,s.y,mx,my,mp);s.mx=mx;s.my=my;s.mp=mp;s.x=x;s.y=y;s.p=p;}
  end(who){const s=this.S[who];if(!s)return;this.step=s.step;if(s.T.k!=='spray'&&s.T.k!=='stars'){this.bend(s,s.mx,s.my,s.mp,(s.mx+s.x)/2,(s.my+s.y)/2,s.x,s.y,s.p);if(!s.len&&(s.T.k==='oil'||s.T.k==='knife'))for(let i=0;i<4;i++)this.dab(s,s.x,s.y,s.p);}delete this.S[who];}
  bend(s,x0,y0,p0,cx,cy,x1,y1,p1){const L=hypot(cx-x0,cy-y0)+hypot(x1-cx,y1-cy);if(L<.01)return;const n=max(1,min(64,ceil(L/3))),T=s.T;let ax=x0,ay=y0;for(let i=1;i<=n;i++){const t=i/n,u=1-t,bx=u*u*x0+2*u*t*cx+t*t*x1,by=u*u*y0+2*u*t*cy+t*t*y1,p=p0+(p1-p0)*t;let l=hypot(bx-ax,by-ay);if(l<1e-6)continue;const dx=(bx-ax)/l,dy=(by-ay)/l;
      // кисть разворачивается за движением, но не переворачивается: след туда и обратно один и тот же
      if(s.an===null)s.an=atan2(dy,dx);else{let d=atan2(dy,dx)-s.an;d-=PI*Math.round(d/PI);s.an+=d*(1-exp(-l/(s.R*.55+1)));}
      const st=max(T.k==='dry'||T.k==='ink'?.5:1,s.R*T.sp*(T.k==='dry'||T.k==='ink'?.5+.5*p:1));let d0=s.left;while(d0<=l){this.dab(s,ax+dx*d0,ay+dy*d0,p);d0+=st;}s.left=d0-l;s.len+=l;ax=bx;ay=by;}}
  dab(s,x,y,p){const k=s.T.k;if(k==='oil')this.dOil(s,x,y,p);else if(k==='knife')this.dKnife(s,x,y,p);else if(k==='water')this.dWat(s,x,y,p);else if(k==='dry')this.dDry(s,x,y,p);else if(k==='ink')this.dInk(s,x,y,p);else if(k==='smear')this.dSmear(s,x,y,p);else this.dRub(s,x,y,p);}
  box(x,y,e){const a=max(0,floor(x-e)),b=max(0,floor(y-e)),c=min(this.W-1,ceil(x+e)),d=min(this.H-1,ceil(y+e));if(a>c||b>d)return null;this.touch(a,b,c,d);return[a,b,c,d];}
  oilOn(x0,y0,x1,y1){const tw=this.tw;for(let j=y0>>6;j<=y1>>6;j++)for(let i=x0>>6;i<=x1>>6;i++)this.tO[j*tw+i]=1;}

  // щетинная кисть: плёнка между кистью и холстом выравнивается, цвета меняются местами
  dOil(s,x,y,p){const{T,b}=s,R=s.R*(T.flat?.8+.2*p:.45+.55*p),hu=R*T.hu,e=T.flat?hypot(hu,R):R,B=this.box(x,y,e+1);if(!B)return;this.oilOn(...B);
    const[O0,O1,O2,OS,OA]=this.oil,{W,g}=this,c=cos(s.an||0),n=sin(s.an||0),iR=1/R,iu=1/hu,thick=.35+1.55*s.a,mix=.03+.42*s.w,cell=max(1,4*R*hu*(T.flat?1:.8)/NC),kd=1/(cell*(26+30*s.a)*(T.flat?.5:1)),km=1/(cell*5),pr=b.pr,rate=T.d,press=.35+.9*p;
    for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){const dx=i-x,dy=j-y,u=(dx*c+dy*n)*iu,v=(dy*c-dx*n)*iR;let m;if(T.flat){const a=abs(u),q=abs(v);if(a>=1||q>=1)continue;m=min(1,(1-a)*2.6)*min(1,(1-q)*R*.5+.15);}else{const q=u*u+v*v;if(q>=1)continue;m=min(1,(1-q)*1.9);}
      const ci=min(NU-1,(u+1)*.5*NU|0)*NV+min(NV-1,(v+1)*.5*NV|0),h=pr[(v+1)*128|0],o=j*W+i,bl=b.l[ci],oa=OA[o],G=g[(j&255)<<8|i&255];
      // сухая кисть цепляет только вершины холста
      let k=(press*m+min(1,bl)*.62-(1-h)*.55-(1-G)*.62*(1-min(1,oa*1.4)))*2.1;if(k<=0)continue;if(k>1)k=1;
      if(oa>.004&&bl>.004){const f=k*mix,a=f*min(oa,bl),q=a/oa,w=a/bl;const p0=O0[o]*q,p1=O1[o]*q,p2=O2[o]*q,ps=OS[o]*q,c0=b.k0[ci]*w,c1=b.k1[ci]*w,c2=b.k2[ci]*w,cs=b.s[ci]*w;O0[o]+=c0-p0;O1[o]+=c1-p1;O2[o]+=c2-p2;OS[o]+=cs-ps;b.k0[ci]+=(p0-c0)*km;b.k1[ci]+=(p1-c1)*km;b.k2[ci]+=(p2-c2)*km;b.s[ci]+=(ps-cs)*km;}
      const tf=min(1,bl)*thick*(.25+.95*h),d=(tf-oa)*k*rate;
      if(d>0&&bl>.003){const a=min(d,bl),w=a/bl;O0[o]+=b.k0[ci]*w;O1[o]+=b.k1[ci]*w;O2[o]+=b.k2[ci]*w;OS[o]+=b.s[ci]*w;OA[o]=oa+a;const z=1-min(1,w*kd);b.l[ci]*=z;b.k0[ci]*=z;b.k1[ci]*=z;b.k2[ci]*=z;b.s[ci]*=z;}
      else if(d<0&&oa>.004){const a=min(oa*.5,-d*(.25+.5*s.w)),q=a/oa,z=1-q;b.l[ci]+=a*km*.6;b.k0[ci]+=O0[o]*q*km*.6;b.k1[ci]+=O1[o]*q*km*.6;b.k2[ci]+=O2[o]*q*km*.6;b.s[ci]+=OS[o]*q*km*.6;O0[o]*=z;O1[o]*=z;O2[o]*=z;OS[o]*=z;OA[o]=oa-a;}}}
  // мастихин: ровный толстый слой, лишнее сгребает, по краям остаётся валик
  dKnife(s,x,y,p){const{b}=s,R=s.R,hu=max(1.5,R*s.T.hu),B=this.box(x,y,R+2);if(!B)return;this.oilOn(...B);const[O0,O1,O2,OS,OA]=this.oil,{W,g}=this,c=cos(s.an||0),n=sin(s.an||0),lay=(.35+1.9*s.a)*(1.25-.8*p),cell=max(1,4*R*hu/NC),kd=1/(cell*(9+16*s.a)),km=1/(cell*2.2);
    for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){const dx=i-x,dy=j-y,u=(dx*c+dy*n)/hu,v=(dy*c-dx*n)/R,q=abs(v);if(abs(u)>=1||q>=1)continue;const ci=min(NU-1,(u+1)*.5*NU|0)*NV+min(NV-1,(v+1)*.5*NV|0),o=j*W+i,bl=b.l[ci],oa=OA[o],G=g[(j&255)<<8|i&255],rim=q>.93?1.5:1;
      let k=min(1,(1-abs(u))*2.2)*.75;const t=lay*rim*(.86+.14*b.pr[(v+1)*128|0]),want=t*min(1,bl*1.6)*(oa>.05||G+min(1,bl)*.8>.62?1:0),d=want-oa;
      if(d>0&&bl>.003){const a=min(d*k,bl),w=a/bl;O0[o]+=b.k0[ci]*w;O1[o]+=b.k1[ci]*w;O2[o]+=b.k2[ci]*w;OS[o]+=b.s[ci]*w;OA[o]=oa+a;const z=1-min(1,w*kd);b.l[ci]*=z;b.k0[ci]*=z;b.k1[ci]*=z;b.k2[ci]*=z;b.s[ci]*=z;}
      else if(oa>t*.6&&oa>.01){const a=min(oa,(oa-t*.6)*k*.7),q2=a/oa,z=1-q2;b.l[ci]=min(3,b.l[ci]+a*km);b.k0[ci]+=O0[o]*q2*km;b.k1[ci]+=O1[o]*q2*km;b.k2[ci]+=O2[o]*q2*km;b.s[ci]+=OS[o]*q2*km;O0[o]*=z;O1[o]*=z;O2[o]*=z;OS[o]*=z;OA[o]=oa-a;}}}
  // акварель: один проход кладёт один слой, вода расходится сама в tick()
  dWat(s,x,y,p){const R=s.R*(.4+.6*p),B=this.box(x,y,R+1);if(!B)return;const[P0,P1,P2,V]=this.wat,{W,g,tw}=this,OA=this.oil&&this.oil[4],run=ex(s.len/(this.q*(1.1+1.6*s.w)))*.85+.15,den=(.05+.95*s.a*s.a)*run,wt=(.35+1.15*s.w)*(.55+.45*run),e=s.T.sp/1.25,iR=1/R,sd=s.seed&255,k=s.P.w;
    for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){const dx=(i-x)*iR,dy=(j-y)*iR,q=dx*dx+dy*dy;if(q>=1)continue;const G=g[(j&255)<<8|i&255],G2=g[(j*3+sd&255)<<8|(i*3+sd)&255];let m=min(1,(1-q)*(2.2+R*.05)-(G2-.5)*.25);if(m<=0)continue;const o=j*W+i;if(wt*run<.75){const d=G+wt*run*1.2-.52;if(d<=0)continue;m*=min(1,d*3);}if(OA&&OA[o]>.05){if(G2>.35)continue;m*=.6;}
      const a=m*e*1.9;V[o]=min(1.7,V[o]+wt*a*1.5);const d=den*a;P0[o]+=k[0]*d;P1[o]+=k[1]*d;P2[o]+=k[2]*d;}
    for(let j=B[1]>>6;j<=B[3]>>6;j++)for(let i=B[0]>>6;i<=B[2]>>6;i++)this.tW[j*tw+i]=1;}
  // карандаш, уголь, пастель: порошок остаётся на вершинах бумаги
  dDry(s,x,y,p){const{T}=s,R=max(.6,s.R*(T.id==='pencil'?.55+.75*p:.7+.35*p)),B=this.box(x,y,R+1);if(!B)return;const{W,g,R:r,G:gg,B:bb,Z}=this,[c0,c1,c2]=s.P.c,lim=T.o*(.35+.85*s.a),th=.86-.78*p*(.55+.45*s.a),gr=T.g*(1.35-.7*s.a),soft=min(1,R*.5),nz=s.rn;
    for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){const d=hypot(i-x,j-y);let m=(R+.5-d)/(soft+.5);if(m<=0)continue;if(m>1)m=1;const o=j*W+i;if(this.oil&&this.oil[4][o]>0)this.fix(o);const G=g[(j&255)<<8|i&255];let k=.5+(G-th)*gr*2.1+(nz()-.5)*(T.dust?.5:.22);if(k<=0)continue;if(k>1)k=1;k*=m*lim;r[o]+=(c0-r[o])*k;gg[o]+=(c1-gg[o])*k;bb[o]+=(c2-bb[o])*k;if(T.h)Z[o]=min(.35,Z[o]+T.h*k);}}
  // перо: нажим ведёт толщину, край чёткий
  dInk(s,x,y,p){const R=max(.55,s.R*(.18+1.0*p*p)),B=this.box(x,y,R+1);if(!B)return;const{W,R:r,G:gg,B:bb}=this,[c0,c1,c2]=s.P.c,al=.3+.7*s.a;for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){let m=R+.5-hypot(i-x,j-y);if(m<=0)continue;if(m>1)m=1;m*=al;const o=j*W+i;if(this.oil&&this.oil[4][o]>0)this.fix(o);r[o]+=(c0-r[o])*m;gg[o]+=(c1-gg[o])*m;bb[o]+=(c2-bb[o])*m;}}
  dot(x,y,R,c,al,z=0){const B=this.box(x,y,R+1);if(!B)return;const{W,R:r,G:gg,B:bb,Z}=this;for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){let m=R+.5-hypot(i-x,j-y);if(m<=0)continue;m=min(1,m)*al;const o=j*W+i;if(this.oil&&this.oil[4][o]>0)this.fix(o);r[o]+=(c[0]-r[o])*m;gg[o]+=(c[1]-gg[o])*m;bb[o]+=(c[2]-bb[o])*m;if(z)Z[o]=max(Z[o],z*m);}}
  // баллончик и звёздная пыль: брызги по времени, а не по пути; лишняя краска течёт вниз
  puff(s,x,y,p,k){const R=s.R,n=s.rn,u=this.q/1080,ga=()=>sqrt(-2*log(max(1e-6,n())))*cos(2*PI*n());
    if(s.T.k==='spray'){const N=ceil((70+R*2.2)*(.3+1.2*s.a)*(.5+p)*k);for(let i=0;i<N;i++){const a=ga()*R*.42,b=ga()*R*.42,q=n();this.dot(x+a,y+b,(q<.94?.5+q*.7:1.3+n()*1.6)*u*1.15,s.P.c,.55);}const j=floor(y/12)*this.aw+floor(x/12);if(j>=0&&j<this.acc.length){this.acc[j]+=k*(.4+s.a)*(30*u/R);if(this.acc[j]>2.2+n()*2&&this.drips.length<40){this.acc[j]=0;this.drips.push({x:x+(n()-.5)*R*.5,y:y+R*.2,v:0,m:(26+60*n())*u,r:(1.5+1.6*n())*u,c:s.P.c,w:(n()-.5)*.1});}}}
    else{const N=ceil((1.2+3.4*s.a)*k*(.5+p));for(let i=0;i<N;i++){const a=n()*2*PI,q=sqrt(n())*R,X=x+cos(a)*q,Y=y+sin(a)*q,h=n(),c=s.P.c,wh=n()<.35?.75:.15,C=c.map(v=>v+(1-v)*wh);
        if(h<.80)this.dot(X,Y,(.4+n()*.9)*u,C,.55+.45*n(),.1);else{const L=(h<.965?3+n()*3.5:7+n()*8)*u,e=n()<.3?.785:0;this.dot(X,Y,L*.16,C,.95,.25);for(let g=0;g<4;g++){const t=g*PI/2+e;for(let q=0;q<L;q+=.7){const f=1-q/L;this.dot(X+cos(t)*q,Y+sin(t)*q,L*.1*f*f+.12,C,.8*f*f);}}}}}}
  // палец: тянет за собой сырое масло и порошок
  dSmear(s,x,y,p){const{b}=s,R=s.R*(.7+.4*p),B=this.box(x,y,R);if(!B)return;const{W,R:r,G:gg,B:bb}=this,c=cos(s.an||0),n=sin(s.an||0),D=b.d,k0=.28+.5*s.w,first=!b.has,O=this.oil;if(first){b.has=true;for(let i=0;i<NC;i++)D[i*3]=-1;Sheet.rinse(b);}
    for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){const dx=i-x,dy=j-y,u=(dx*c+dy*n)/R,v=(dy*c-dx*n)/R,q=u*u+v*v;if(q>=1)continue;const ci=min(NU-1,(u+1)*.5*NU|0)*NV+min(NV-1,(v+1)*.5*NV|0),a=ci*3,o=j*W+i,m=min(1,(1-q)*1.6)*k0;
      if(O&&O[4][o]>.004){const oa=O[4][o],f=m*.7,cap=5,bl=b.l[ci];for(let k=0;k<4;k++){const A=[b.k0,b.k1,b.k2,b.s][k],t=O[k][o]*f,g=A[ci]*f;O[k][o]+=g-t;A[ci]+=(t-g)*.5;}O[4][o]=max(0,oa+(bl-oa)*f);b.l[ci]=min(cap,bl+(oa-bl)*f*.5);continue;}
      if(D[a]<0){D[a]=r[o];D[a+1]=gg[o];D[a+2]=bb[o];continue;}const t=m*.85,e=.10+.25*(1-s.w);const x0=r[o],x1=gg[o],x2=bb[o];r[o]+=(D[a]-x0)*t;gg[o]+=(D[a+1]-x1)*t;bb[o]+=(D[a+2]-x2)*t;D[a]+=(x0-D[a])*e;D[a+1]+=(x1-D[a+1])*e;D[a+2]+=(x2-D[a+2])*e;}}
  dRub(s,x,y,p){const R=max(1.2,s.R*(.75+.35*p)),B=this.box(x,y,R+1);if(!B)return;const{W,R:r,G:gg,B:bb,Z,bc,g}=this,al=.12+.8*s.a*(.4+.6*p),soft=max(1,R*.35);for(let j=B[1];j<=B[3];j++)for(let i=B[0];i<=B[2];i++){let m=(R+.5-hypot(i-x,j-y))/soft;if(m<=0)continue;m=min(1,m)*al*(.7+.6*g[(j&255)<<8|i&255]);if(m>1)m=1;const o=j*W+i;r[o]+=(bc[0]-r[o])*m;gg[o]+=(bc[1]-gg[o])*m;bb[o]+=(bc[2]-bb[o])*m;Z[o]*=1-m;if(this.oil&&this.oil[4][o]>0)for(const a of this.oil)a[o]*=1-m;if(this.wat)for(const a of this.wat)a[o]*=1-m;}}

  // ─── время: вода течёт, пигмент оседает, потёки ползут. budget: сколько клеток успеть
  tick(budget=1e9){this.tick_++;if(this.drips.length)this.drip();if((this.tick_&15)===0)for(let i=0;i<this.acc.length;i++)this.acc[i]*=.86;if(!this.wat)return false;const L=[];for(let t=0;t<this.tW.length;t++)if(this.tW[t])L.push(t);if(!L.length)return this.drips.length>0;const n=min(L.length,budget),st=this.wi=(this.wi||0)%L.length;for(let i=0;i<n;i++)this.flow(L[(st+i)%L.length]);this.wi=st+n;return true;}
  flow(t){const{W,H,tw,g,R:r,G:gg,B:bb}=this,[P0,P1,P2,V]=this.wat,tx=t%tw,ty=floor(t/tw),x0=tx*TS,y0=ty*TS,x1=min(W,x0+TS),y1=min(H,y0+TS);
    // соседние клетки просыпаются, если вода дошла до границы
    let l=false,rr=false,u=false,d=false;for(let y=y0;y<y1;y++){if(V[y*W+x0]>.02)l=true;if(V[y*W+x1-1]>.02)rr=true;}for(let x=x0;x<x1;x++){if(V[y0*W+x]>.02)u=true;if(V[(y1-1)*W+x]>.02)d=true;}
    const wake=q=>{this.save(q);this.tW[q]=1;};this.save(t);this.tD[t]=1;if(l&&tx)wake(t-1);if(rr&&tx<tw-1){wake(t+1);this.tD[t+1]=1;}if(u&&ty)wake(t-tw);if(d&&ty<this.th-1){wake(t+tw);this.tD[t+tw]=1;}
    let any=false;const rev=this.tick_&1;
    for(let yy=y0;yy<y1;yy++){const y=rev?y1-1-(yy-y0):yy;for(let xx=x0;xx<x1;xx++){const x=rev?x1-1-(xx-x0):xx,i=y*W+x;let edge=0;
        for(let k=0;k<2;k++){if(k?y===H-1:x===W-1)continue;const j=k?i+W:i+1,a=V[i],b=V[j];if(a<=0&&b<=0)continue;const Ga=g[(y&255)<<8|x&255],Gb=k?g[(y+1&255)<<8|x&255]:g[(y&255)<<8|x+1&255];let f=(a-b)*.2+(Gb-Ga)*-.045;if(k&&a>.95)f+=(a-.95)*.16;
          if(f>0){if(a<=0)continue;if(b<=.001&&a<.34+.10*Gb){edge++;continue;}f=min(f,a*.24);const q=f/a*.92;V[i]=a-f;V[j]=b+f;let z=P0[i]*q;P0[i]-=z;P0[j]+=z;z=P1[i]*q;P1[i]-=z;P1[j]+=z;z=P2[i]*q;P2[i]-=z;P2[j]+=z;}
          else if(f<0){if(b<=0)continue;if(a<=.001&&b<.34+.10*Ga){edge++;continue;}f=min(-f,b*.24);const q=f/b*.92;V[j]=b-f;V[i]=a+f;let z=P0[j]*q;P0[j]-=z;P0[i]+=z;z=P1[j]*q;P1[j]-=z;P1[i]+=z;z=P2[j]*q;P2[j]-=z;P2[i]+=z;}}
        let v=V[i];if(v<=0){if(P0[i]+P1[i]+P2[i]>1e-5)this.settle(i,1);continue;}
        if(x&&V[i-1]<=0)edge++;if(y>0&&V[i-W]<=0)edge++;v-=.0032+.0042*min(3,edge);if(v<=.004){V[i]=0;this.settle(i,1);continue;}V[i]=v;any=true;this.settle(i,(v<.25?.02:.0055)*(1.25-.5*g[(y&255)<<8|x&255]));}}
    if(!any)this.tW[t]=0;}
  settle(i,k){const[P0,P1,P2]=this.wat,a=P0[i]*k,b=P1[i]*k,c=P2[i]*k;P0[i]-=a;P1[i]-=b;P2[i]-=c;this.R[i]*=ex(a);this.G[i]*=ex(b);this.B[i]*=ex(c);}
  drip(){const n=rnd(this.tick_*31+7);this.drips=this.drips.filter(d=>{d.v+=(.9-d.v)*.1+(n()-.55)*.12;d.v=cl(d.v,.05,2.2);d.w=cl(d.w+(n()-.5)*.06,-.18,.18);for(let k=0;k<3;k++){d.x+=d.w*d.v*.4;d.y+=d.v*.4;this.dot(d.x,d.y,d.r,d.c,.85,.2);}d.m-=d.v*1.2;return d.m>0&&d.y<this.H+4;});}
  // высохла одна точка масла
  fix(o){const[O0,O1,O2,OS,OA]=this.oil,a=OA[o];if(a>.002&&OS[o]>1e-6){const c=1-ex(3.6*a),s=1/OS[o];this.R[o]+=(Rof(O0[o]*s)-this.R[o])*c;this.G[o]+=(Rof(O1[o]*s)-this.G[o])*c;this.B[o]+=(Rof(O2[o]*s)-this.B[o])*c;this.Z[o]=min(1.6,this.Z[o]*(1-c*.5)+a*.42);}O0[o]=O1[o]=O2[o]=OS[o]=OA[o]=0;}
  // фен: всё высыхает
  dry(who=0){this.mark(who);const{W,H,tw}=this;for(let t=0;t<this.tO.length;t++){if(!this.tO[t]&&!this.tW[t])continue;this.save(t);const x0=t%tw*TS,y0=floor(t/tw)*TS;for(let y=y0;y<min(H,y0+TS);y++)for(let x=x0;x<min(W,x0+TS);x++){const o=y*W+x;if(this.wat&&this.tW[t]){this.settle(o,1);this.wat[3][o]=0;}if(this.oil&&this.oil[4][o]>0)this.fix(o);}this.tO[t]=this.tW[t]=0;this.tD[t]=1;}this.drips.length=0;}
  get wet(){for(let t=0;t<this.tO.length;t++)if(this.tO[t]||this.tW[t])return true;return false;}
  get flowing(){if(this.drips.length)return true;for(let t=0;t<this.tW.length;t++)if(this.tW[t])return true;return false;}

  // ─── картинка: цвет (sRGB), блеск в прозрачности, высота. Отдаёт прямоугольник, который изменился
  render(limit=1e9){const{W,H,tw,tD}=this;let a=1e9,b=1e9,c=-1,d=-1,n=0;for(let t=0;t<tD.length&&n<limit;t++){if(!tD[t])continue;tD[t]=0;n++;const x0=t%tw*TS,y0=floor(t/tw)*TS,x1=min(W,x0+TS),y1=min(H,y0+TS);this.shade(t,x0,y0,x1,y1);if(x0<a)a=x0;if(y0<b)b=y0;if(x1>c)c=x1;if(y1>d)d=y1;}return n?[a,b,c,d]:null;}
  shade(t,x0,y0,x1,y1){const{W,R,G,B,Z,px,hz}=this,O=this.tO[t]&&this.oil,V=this.tW[t]&&this.wat;for(let y=y0;y<y1;y++)for(let i=y*W+x0,e=y*W+x1;i<e;i++){let r=R[i],g=G[i],b=B[i],h=Z[i],gl=h>0?min(90,h*160):0;
      if(V){const v=V[3][i];if(v>0||V[0][i]>0){r*=ex(V[0][i]);g*=ex(V[1][i]);b*=ex(V[2][i]);const w=1-.10*min(1,v);r*=w;g*=w;b*=w;if(v>.1)gl=max(gl,60+140*min(1,v));h+=v*.05;}}
      if(O){const a=O[4][i];if(a>.002&&O[3][i]>1e-6){const c=1-ex(3.6*a),s=1/O[3][i];r+=(Rof(O[0][i]*s)-r)*c;g+=(Rof(O[1][i]*s)-g)*c;b+=(Rof(O[2][i]*s)-b)*c;h+=a*.42;gl=max(gl,120+110*min(1,a));}}
      const k=i*4;px[k]=S8[r<0?0:r>1?4096:r*4096|0];px[k+1]=S8[g<0?0:g>1?4096:g*4096|0];px[k+2]=S8[b<0?0:b>1?4096:b*4096|0];px[k+3]=gl;hz[i]=h;}}
  // цвет под точкой (для пипетки)
  pick(x,y){x=cl(floor(x),1,this.W-2);y=cl(floor(y),1,this.H-2);const o=[0,0,0];for(let j=-1;j<2;j++)for(let i=-1;i<2;i++){const k=((y+j)*this.W+x+i)*4;for(let q=0;q<3;q++)o[q]+=lin(this.px[k+q]/255)/9;}return o;}
  // картина целиком как фотография: цвет с лёгким светом по рельефу, без прозрачности
  photo(){const{W,H,px,hz,g,gk}=this,o=new Uint8ClampedArray(this.n*4),gs=gk===2?0:.10;for(let y=0;y<H;y++)for(let x=0;x<W;x++){const i=y*W+x,k=i*4,xa=x<W-1?1:0,ya=y<H-1?W:0,q=hz[i],f=1-min(1,q*2.2),G=g[(y&255)<<8|x&255],dx=(hz[i+xa]-q)*1.5+(g[(y&255)<<8|x+1&255]-G)*gs*f,dy=(hz[i+ya]-q)*1.5+(g[(y+1&255)<<8|x&255]-G)*gs*f,l=1+cl((dx+dy)*.55,-.3,.28);o[k]=px[k]*l;o[k+1]=px[k+1]*l;o[k+2]=px[k+2]*l;o[k+3]=255;}return o;}
  // положить готовую картинку как сухой слой
  load(d){for(let i=0;i<this.n;i++){const k=i*4;this.R[i]=lin(d[k]/255);this.G[i]=lin(d[k+1]/255);this.B[i]=lin(d[k+2]/255);}this.Z.fill(0);if(this.oil)for(const a of this.oil)a.fill(0);if(this.wat)for(const a of this.wat)a.fill(0);this.tO.fill(0);this.tW.fill(0);this.tD.fill(1);this.H0=[];this.step=null;this.bytes=0;this.used=true;}
}
