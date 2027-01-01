// Двое гонщиков, которые сами ездят по «Большому кольцу» и по «Каньону». Где они сейчас, считается из общих часов,
// поэтому у обоих игроков они в одном месте; вблизи игрока гонщик объезжает его и тормозит.
import * as THREE from 'three';import {RING} from './track.js';import {TR,S as CS,surf,inGap,inCanyon,BALLS,ballAt,clock} from './canyon.js';import {CARS} from './cars.js';import {friend} from './friend.js';import {heroReady} from './hero.js';import {say,earn} from './play.js';import {prop} from './props.js';
const PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,wr=a=>Math.atan2(Math.sin(a),Math.cos(a)),E=new THREE.Euler(0,0,0,'YXZ'),Q=new THREE.Quaternion();void prop;
const ON=256; // «двигатель работает», как в drive.js
// сглаженная кривизна, быстрая линия внутрь поворота, скорость с разгоном и торможением, время круга
export function plan(T,o){const{N,STEP,KV,LEN}=T,av=(A,w)=>{const W=Math.round(w/STEP),B=new Float64Array(N);let q=0;for(let i=-W;i<=W;i++)q+=A[(i+N)%N];for(let i=0;i<N;i++){B[i]=q/(2*W+1);q+=A[(i+W+1)%N]-A[(i-W+N)%N];}return B;};
  const c=av(KV,7),wide=T.HW-2.1,l=av(av(KV,20).map(k=>cl(k*52,-1,1)*wide),11),v=new Float64Array(N);for(let i=0;i<N;i++)v[i]=Math.min(o.v,Math.sqrt(o.lat/Math.max(1e-4,Math.abs(c[i]))));
  for(let q=0;q<2;q++)for(let i=N-1;i>=0;i--)v[i]=Math.min(v[i],Math.sqrt(v[(i+1)%N]**2+2*o.brk*STEP));for(let q=0;q<2;q++)for(let i=0;i<N;i++){const p=v[(i+N-1)%N];v[i]=Math.min(v[i],Math.sqrt(p*p+2*o.acc*STEP));}
  const t=new Float64Array(N+1);for(let i=0;i<N;i++)t[i+1]=t[i]+STEP/((v[i]+v[(i+1)%N])/2);
  const g=(A,s)=>{const u=((s/STEP)%N+N)%N,i=Math.floor(u),j=(i+1)%N;return A[i]+(A[j]-A[i])*(u-i);};
  return{T,LEN,lap:t[N],v:s=>g(v,s),k:s=>g(l,s),c:s=>g(c,s),at(x){x=((x%t[N])+t[N])%t[N];let a=0,b=N;while(b-a>1){const m=a+b>>1;if(t[m]<=x)a=m;else b=m;}return(a+(x-t[a])/(t[b]-t[a]))*STEP;}};}
export const WAY={r:plan(RING,{v:30,lat:8.6,acc:4.2,brk:7}),c:plan(TR,{v:29,lat:8.2,acc:4.6,brk:7})};
const half=LEN=>d=>((d+LEN/2)%LEN+LEN)%LEN-LEN/2;
// высота под машиной; над разломом летят дугой
const Y0=surf(CS.lip-.1,0),Y1=surf(CS.land+.1,0);
export const height=(C,s,k)=>{if(!C)return RING.roadY(s,k);s=((s%TR.LEN)+TR.LEN)%TR.LEN;if(inGap(s)){const u=(s-CS.lip)/(CS.land-CS.lip);return Y0+(Y1-Y0)*u+4*1.15*u*(1-u);}return surf(s,k);};
const MEN=[{n:'Вольт',m:['rave3','rave1'],c:2,col:'#8fd41e',ng:'#c8ff3a',pace:1,ph:3,off:-.5},{n:'Зола',m:['rave4','rave5'],c:0,col:'#2f6be0',ng:'#3aa0ff',pace:.955,ph:31,off:.7}];
// перекраска кузова: краска машины лежит в цветах вершин, меняем только её
function paint(g,from,to){const a=new THREE.Color(from),h={},q={},c=new THREE.Color(),b=new THREE.Color(to);a.getHSL(h);b.getHSL(q);const done=new Map();g.traverse(o=>{if(!o.isMesh||!o.geometry.attributes.color||o.userData.pt)return;let n=done.get(o.geometry);if(!n){const s=o.geometry.attributes.color,A=s.array.slice(),z=s.itemSize,k=s.normalized?255:1,p={};let any=0;for(let i=0;i<s.count;i++){c.setRGB(A[i*z]/k,A[i*z+1]/k,A[i*z+2]/k);c.getHSL(p);let d=Math.abs(p.h-h.h);d=Math.min(d,1-d);if(d<.055&&p.s>.45){c.setHSL(q.h,cl(p.s*q.s/Math.max(.05,h.s)),cl(p.l*q.l/Math.max(.05,h.l)));A[i*z]=c.r*k;A[i*z+1]=c.g*k;A[i*z+2]=c.b*k;any++;}}if(any){n=o.geometry.clone();n.setAttribute('color',new THREE.BufferAttribute(A,z,s.normalized));n.boundingBox=o.geometry.boundingBox;n.boundingSphere=o.geometry.boundingSphere;}else n=o.geometry;done.set(o.geometry,n);}o.geometry=n;o.userData.pt=1;});}
export class Racers{
  constructor(drive){this.d=drive;this.L=[];this.was=null;}
  make(){const d=this.d,low=d.ctx.low;for(const[i,q]of MEN.entries()){if(this.L[i])continue;const m=q.m.find(heroReady);if(!m)return;const c={...CARS[q.c],ng:q.ng},o=d.build(c,q.c);paint(o.g,CARS[q.c].c,q.col);o.npc=1;o.mi=CARS.length+i;o.by=null;const f=friend(d.ctx.dev.crowd.X,m,'');if(f.hero)f.hero.lite=low;f.S.seed=i*3+1;this.L[i]={q,o,f,s:0,v:0,k:0,far:0,rel:0,cd:0};const w=d.ctx.me.w;if(w&&w.C)w.C.push(o.box);return;}}
  get cars(){return this.L.filter(r=>r.o.by).map(r=>r.o);}
  hide(){for(const r of this.L){r.o.by=null;r.o.g.visible=r.o.sh.visible=r.f.root.visible=false;r.o.box.y0=90;r.o.box.y1=91;r.s=-1;}}
  // C: в каньоне ли мы сейчас
  update(dt,t,vis,C){const d=this.d,ctx=d.ctx;if(!vis&&!C){if(this.was!==0){this.was=0;this.hide();}return;}if(this.L.length<MEN.length)this.make();const w2=C?ctx.gorge&&ctx.gorge.world:ctx.world;if(!w2)return;const key=C?2:1;if(this.was!==key){this.was=key;for(const r of this.L)r.s=-1;}
    const W=WAY[C?'c':'r'],T=W.T,df=half(W.LEN),now=ctx.dev.crowd.now(),ob=[],cam=ctx.cam.position;
    const put=(x,z,v,L,hw,o)=>{const n=T.near(x,z);if(n&&Math.abs(n.k)<T.HW+3){const a=T.at(n.s);ob.push({s:n.s,k:n.k,v:v?v[0]*a.tx+v[1]*a.tz:0,L,hw,o});}};
    for(const o of d.cars)if(inCanyon(o.p.x)===C&&(o.by||Math.abs(o.v)>.3))put(o.p.x,o.p.z,o.vel,o.c.L,o.hw,o);const me=ctx.me.w;if(me&&ctx.dev.P.mode!==d&&ctx.me.on&&!C)put(me.x,me.z,null,.5,.5,null);for(const m of ctx.peers())if(!C&&m.p&&!(m.x&&m.x.k==='d'))put(m.p[0],m.p[2],null,.5,.5,null);
    for(const r of this.L){const o=r.o,q=r.q,c=o.c,goal=W.at((now+q.ph)*q.pace);o.by='npc';if(r.s<0||Math.abs(df(goal-r.s))>W.LEN*.22){r.s=goal;r.v=W.v(goal)*q.pace;r.k=W.k(goal)+q.off;r.fresh=1;}
      const err=df(goal-r.s);let vt=W.v(r.s+2)*q.pace*(1+cl(err*.03,-.35,.22)),kt=cl(W.k(r.s+r.v*.35)+q.off,-T.HW+1.3,T.HW-1.3),hurry=1.7;
      if(C)for(let i=0;i<BALLS.length;i++){const b=BALLS[i],ds=df(b.s-r.s);if(ds>-3&&ds<26){const a=T.at(b.s),p=ballAt(b,clock()+Math.max(0,ds)/Math.max(6,r.v),{}),k=(p.x-a.x)*-a.tz+(p.z-a.z)*a.tx;kt=k>0?-3.9:3.9;hurry=3.4;break;}}
      for(const p of ob.concat(this.L.filter(x=>x!==r&&x.s>=0).map(x=>({s:x.s,k:x.k,v:x.v,L:x.o.c.L,hw:x.o.hw})))){const ds=df(p.s-r.s),dk=r.k-p.k,gap=c.L+p.L,wd=o.hw+p.hw+.55;if(ds<-gap-.5||ds>gap+6+Math.max(0,r.v-p.v)*1.5+(p.v<1?r.v*.7:0))continue;
        if(Math.abs(kt-p.k)<wd){const sd=Math.abs(p.k)>1.2?-Math.sign(p.k):dk>=0?1:-1;kt=cl(p.k+sd*(wd+.35),-T.HW+1.1,T.HW-1.1);hurry=3.2;}
        if(Math.abs(dk)<wd-.15&&ds>0)vt=Math.min(vt,Math.max(p.v-.5,0)+Math.sqrt(2*6.5*Math.max(0,ds-gap-1.2)));
        if(Math.abs(ds)<gap&&Math.abs(dk)<wd-.5&&p.v>=0){r.k+=Math.sign(dk||1)*(wd-.5-Math.abs(dk))*Math.min(1,dt*9);if(ds>0)r.v=Math.min(r.v,Math.max(0,p.v));}}
      const k0=r.k,lim=Math.min(1,r.v/5)*(hurry>2?4.6:2.6);r.v+=cl(vt-r.v,-11*dt,5.5*dt);r.v=Math.max(0,r.v);r.k=cl(r.k+cl((kt-r.k)*(1-Math.exp(-dt*hurry)),-lim*dt,lim*dt),-T.HW+.9,T.HW-.9);r.s=((r.s+r.v*dt)%W.LEN+W.LEN)%W.LEN;
      // место, крен, нос чуть внутрь поворота
      const a=T.at(r.s),cv=W.c(r.s),la=cv*r.v*r.v,x=a.x-a.tz*r.k,z=a.z+a.tx*r.k,side=(r.k-k0)/Math.max(dt,.001),yw=Math.atan2(-a.tx,-a.tz)-Math.atan2(side,Math.max(5,r.v))-cl(la*.011,-.13,.13),b=(c.ax[1]-c.ax[0])/2,hF=height(C,r.s+b,r.k),hB=height(C,r.s-b,r.k),hL=height(C,r.s,r.k-c.tr[1]),hR=height(C,r.s,r.k+c.tr[1]),acc=(r.v-(r.v0??r.v))/Math.max(dt,.001);r.v0=r.v;r.ac=(r.ac||0)+(cl(acc,-9,5)-(r.ac||0))*Math.min(1,dt*6);
      const y=(hF+hB)/2,pit=Math.atan2(hF-hB,2*b)+r.ac*.0035,rol=Math.atan2(hR-hL,2*c.tr[1])+cl(la*.0045,-.05,.05),kk=r.fresh?1:1-Math.exp(-dt*16);r.p=r.fresh?pit:r.p+(pit-r.p)*kk;r.r=r.fresh?rol:r.r+(rol-r.r)*kk;o.p.set(x,r.fresh?y:Math.max(o.p.y+(y-o.p.y)*kk,y-.05),z);o.q.setFromEuler(E.set(r.p,yw,r.r));
      o.yaw=yw;o.v=r.v;o.vel=[a.tx*r.v,a.tz*r.v];o.wy=-cv*r.v;o.str+=(cl(cv*(c.ax[1]-c.ax[0])*1.25+side*.03,-c.steer,c.steer)-o.str)*Math.min(1,dt*9);o.sk=cl((Math.abs(la)-7.2)*.5);const g=r.v<9?0:r.v<16?1:r.v<23?2:3,lo=[0,9,16,23][g],hi=[9,16,23,33][g];o.r+=(c.rpm[0]+(c.rpm[1]*.82-c.rpm[0])*(g?.45+.55*(r.v-lo)/(hi-lo):r.v/hi)-o.r)*Math.min(1,dt*7);o.f=ON|1|(r.ac<-2.2?4:0);o.us=null;r.fresh=0;
      if(o.g.parent!==w2)w2.add(o.g,o.sh);if(r.f.root.parent!==w2)w2.add(r.f.root);d.pose3(o,dt);if(C&&inGap(r.s)){o.sh.position.y=-50;}
      const D=Math.hypot(x-cam.x,z-cam.z),show=D<(ctx.low?130:320);o.g.visible=show;o.sh.visible=show&&D<90;const see=D<(ctx.low?18:42);r.f.root.visible=see;
      if(see){const p=d.place(o,0),H=d.hold(o,0);H.look=[cl(wr(cv*14),-.5,.5)*-1,0];r.f.update(dt,t,{...H,p:[p.x,p.y,p.z],r:[yw,0],fy:yw,sp:0},ctx.cam.position);d.tilt(r.f,o,0);r.f.rode=false;}
      // обгон
      if(d.driving()&&d.o&&inCanyon(d.o.p.x)===C){const n=T.near(d.o.p.x,d.o.p.z);if(n){const ds=df(r.s-n.s);if(ds>4&&ds<40)r.rel=1;else if(ds<-4&&ds>-40){if(r.rel===1&&t>r.cd&&d.o.v>6){r.cd=t+25;say('Обгон! '+q.n+' позади');earn(2,'');ctx.Snd.fx('coin',null,.6);}r.rel=-1;}else if(Math.abs(ds)>=40)r.rel=0;}}}}
}
void Q;void PI;
