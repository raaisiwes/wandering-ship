// Физика машины: жёсткий корпус на четырёх пружинах, шины с кругом трения, мотор, коробка, тормоза.
// Без three.js, поэтому проверяется в Node (tools/drive-test.mjs). Корпус смотрит в -z, право в +x, вверх +y.
import {CARS} from './cars.js';import {ground,HG,WEDGE} from './hangar.js';import {near as cnear,wallK,surf,inGap,padAt,LAVA,S as CS,TR} from './canyon.js';
const G=9.81,PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,SUB=1/240;
const qrot=(q,x,y,z)=>{const[a,b,c,w]=q,tx=2*(b*z-c*y),ty=2*(c*x-a*z),tz=2*(a*y-b*x);return[x+w*tx+b*tz-c*ty,y+w*ty+c*tx-a*tz,z+w*tz+a*ty-b*tx];};
export const qYaw=y=>[0,Math.sin(y/2),0,Math.cos(y/2)];
export const yawOf=q=>{const f=qrot(q,0,0,-1);return Math.atan2(-f[0],-f[2]);};
export {qrot};
// GY: насколько шины держат вбок лучше, чем вдоль. В жизни поровну, а здесь повороты должны даваться легко
const GY=h=>h?2.75:1.9,LFT=.74;
const curve=k=>k<1?k*(2-k):Math.max(.80,1-.065*(k-1)); // сцепление: растёт до предела, в скольжении падает
export class CarSim{
  constructor(i,x,z,yaw){const c=this.c=CARS[i];this.i=i;const hw=Math.max(c.hw,c.tr[0]+c.W[0]/2,c.tr[1]+c.W[1]/2);this.hw=hw;
    this.w=[[-1,0],[1,0],[-1,1],[1,1]].map(([s,a])=>({s,a,x:s*c.tr[a],z:c.ax[a],R:c.R[a],W:c.W[a],om:0,u:0,ou:0,load:0,sl:0,st:0,ang:0,sx:0,sy:0,on:true,I:.9*(8+c.R[a]*60*c.W[a])*c.R[a]*c.R[a]}));
    const wb=c.ax[1]-c.ax[0];this.cz=c.id==='klyk'?.16:c.id==='zhuk'?-.10:c.id==='skat'?.05:c.id==='drakon'?.02:-.10; // центр масс по длине
    const fr=(c.ax[1]-this.cz)/wb;for(const w of this.w){w.N0=c.m*G*(w.a?1-fr:fr)/2;w.k=w.N0/(c.sus*.42)*(c.stf||1);w.d=2*.42*Math.sqrt(w.k*w.N0/G);w.max=c.sus*.55;w.min=-c.sus*.42;}
    const L=c.L*2,H=c.top;this.I=[c.m*(L*L+H*H)/13,c.m*(L*L+hw*hw*4)/12.5,c.m*(hw*hw*4+H*H)/12];
    this.Tpk=c.P*735.5/(.85*c.rpm[1]*PI/30*.922);this.in={thr:0,brk:0,str:0,hand:0,man:false,help:true,nit:0};this.tank=1;this.boost=0;this.kick=0;this.reset(x,z,yaw);}
  reset(x,z,yaw,y){this.p=[x,(y??ground(x,z))+this.c.cg,z];this.q=qYaw(yaw);const o=this.q,d=qrot(o,0,0,this.cz);this.p[0]+=d[0];this.p[2]+=d[2];this.v=[0,0,0];this.o=[0,0,0];this.gear=1;this.rpm=this.c.rpm[0];this.shift=0;this.str=0;this.hit=0;this.air=0;this.airD=0;this.flip=0;this.t=0;this.acc=[0,0,0];this.stillT=0;this.cr=0;for(const w of this.w){w.om=0;w.u=w.ou=0;w.ang=0;}}
  // точка корпуса в мире (от земли между колёсами)
  at(x,y,z){const r=qrot(this.q,x,y-this.c.cg,z-this.cz);return[this.p[0]+r[0],this.p[1]+r[1],this.p[2]+r[2]];}
  get yaw(){return yawOf(this.q);}
  get speed(){const f=qrot(this.q,0,0,-1);return this.v[0]*f[0]+this.v[1]*f[1]+this.v[2]*f[2];}
  imp(j,r){const m=this.c.m;for(let i=0;i<3;i++)this.v[i]+=j[i]/m;this.spin([r[1]*j[2]-r[2]*j[1],r[2]*j[0]-r[0]*j[2],r[0]*j[1]-r[1]*j[0]]);}
  spin(L){const q=this.q,b=qrot([-q[0],-q[1],-q[2],q[3]],...L);b[0]/=this.I[0];b[1]/=this.I[1];b[2]/=this.I[2];const w=qrot(q,...b);this.o[0]+=w[0];this.o[1]+=w[1];this.o[2]+=w[2];}
  vel(r){const o=this.o,v=this.v;return[v[0]+o[1]*r[2]-o[2]*r[1],v[1]+o[2]*r[0]-o[0]*r[2],v[2]+o[0]*r[1]-o[1]*r[0]];}
  step(dt,W){const n=Math.max(1,Math.min(30,Math.round(dt/SUB)));this.hit*=Math.exp(-dt*8);const v0=[...this.v];if(W){const r=3+Math.hypot(this.v[0],this.v[2])*dt+this.c.L;W={cars:W.cars,balls:W.balls,boxes:W.boxes.filter(b=>{const x=b.x-this.p[0],z=b.z-this.p[2],q=b.r+r;return x*x+z*z<q*q;})};}for(let i=0;i<n;i++)this.sub(dt/n,W);this.pad=-1;if(this.p[0]>900){/* ускоритель на дороге и лава в разломе */this.kick=Math.max(0,this.kick-dt);if(this.air<.12){const i=padAt(this.p[0],this.p[2]);if(i>=0&&this.speed>1&&Math.cos(this.yaw-Math.atan2(-TR.TX[TR.out.i],-TR.TZ[TR.out.i]))>.3){if(this.kick<=.3)this.pad=i;this.kick=.75;}}this.burn=this.p[1]<LAVA+.9;}else{this.kick=0;this.burn=false;}const k=1-Math.exp(-dt*14);for(let i=0;i<3;i++)this.acc[i]+=((this.v[i]-v0[i])/dt-this.acc[i])*k;this.t+=dt;}
  // прижим воздухом: чем быстрее, тем крепче держит. lim: предел угла руля на скорости
  press(av){const c=this.c;return c.df?c.df*Math.min(av*av,5600):0;}
  grips(av){return this.c.mu*(1+.85*this.press(av)/(this.c.m*G));}
  lim(av,gy){const c=this.c;return Math.min(c.steer,(c.ax[1]-c.ax[0])*G*this.grips(av)*gy*.92/(av*av+.1)+.05);}
  gearbox(dt,v,wr){const c=this.c,I=this.in,[r0,r1]=c.rpm;this.shift=Math.max(0,this.shift-dt);
    const ratio=this.gear>0?c.gears[this.gear-1]:this.gear<0?-c.gears[0]*1.05:0;this.ratio=ratio*c.fin;const wrpm=Math.abs(wr*this.ratio)*30/PI;
    // автомат: вперёд и назад сам, тормоз на месте включает задний ход
    let thr=I.thr,brk=I.brk;if(!I.man){if(this.gear>=1&&brk>.3&&thr<.1&&v<.6&&v>-3){if((this.cr+=dt)>.22){this.gear=-1;this.cr=0;}}else if(this.gear<0&&thr>.1&&brk<.3&&v>-.8){this.gear=1;this.cr=0;}else this.cr=0;if(this.gear<0){const a=thr;thr=brk;brk=a;}
      if(this.gear===0)this.gear=1;if(this.gear>0&&this.shift<=0&&this.grip>.2){const up=r1*(.50+.42*thr);if(wrpm>up&&this.gear<c.gears.length&&this.slipD<.35){this.gear++;this.shift=.16;}else if(this.gear>1){const lo=wrpm*c.gears[this.gear-2]/c.gears[this.gear-1];if(lo<r1*(.36+.36*thr)){this.gear--;this.shift=.12;}}}}
    this.thr=thr;this.brk=brk;
    // мотор: муфта тянет с места, пока колёса медленные
    const lock=cl((wrpm-r0*.9)/(r1*.18)),free=r0+(r1*.42-r0)*thr,tgt=this.gear===0||this.shift>0?r0+(r1*.96-r0)*thr*(this.shift>0?.55:1):Math.max(r0,wrpm*lock+free*(1-lock)*1.0);this.rpm+=(Math.min(tgt,r1*1.02)-this.rpm)*(1-Math.exp(-dt*(this.gear===0?6:16)));
    const t=this.rpm/r1,T=this.Tpk*(.55+1.5*t-1.25*t*t);let e=0;if(this.gear&&this.shift<=0){e=wrpm>r1*1.01?-this.Tpk*.35:T*thr-(1-thr)*this.Tpk*.16*cl((wrpm-r0)/r0,0,1.6);}
    return e*this.ratio*.9;}
  sub(dt,W){const c=this.c,m=c.m,q=this.q,U=qrot(q,0,1,0),F=qrot(q,0,0,-1),S=qrot(q,1,0,0),v=this.v,I=this.in,vf=v[0]*F[0]+v[1]*F[1]+v[2]*F[2],av=Math.abs(vf),vs=v[0]*S[0]+v[2]*S[2];
    // руль: на скорости колёса поворачиваются меньше, в заносе сами ловят
    const wb=c.ax[1]-c.ax[0],hb=I.hand&&Math.abs(I.str)>.2&&Math.hypot(v[0],v[2])>2,gy=hb?.72:GY(I.help),lim=this.lim(av,gy);let tg=I.str*lim;if(av>4&&vf>0){let be=Math.atan2(vs,av);be=Math.sign(be)*Math.max(0,Math.abs(be)-.05);tg+=cl(be,-.5,.5)*(I.help?.75:.45);}tg=cl(tg,-c.steer,c.steer);const rt=(Math.abs(tg)>Math.abs(this.str)?13:17)*dt;this.str+=cl(tg-this.str,-rt,rt);
    let wr=0,wl=0;for(const w of this.w){const d=c.drive[w.a]/2;if(d){wr+=w.om*d;wl+=d;}}const Te=this.gearbox(dt,vf,wr/wl);
    // форсаж: тяга сопла прямо в корпус, бак пустеет за 5 секунд и сам наполняется
    const hot=c.nit&&I.nit&&this.tank>.02&&(this.boost>.05||this.tank>.12)&&this.gear>0?1:0;this.boost+=(hot-this.boost)*Math.min(1,dt*(hot?9:6));if(this.boost<.004)this.boost=0;if(c.nit)this.tank=cl(this.tank+dt*(hot?-1/5:1/7));const Fb=(c.nit||0)*this.boost*cl(1.25-av/110,0,1),dn=this.press(av),Fk=this.kick>0&&vf<36?m*14*Math.min(1,this.kick*5):0;
    const Fo=[F[0]*(Fb+Fk)-U[0]*dn,-m*G+F[1]*(Fb*.4+Fk)-U[1]*dn,F[2]*(Fb+Fk)-U[2]*dn],To=[0,0,0],add=(f,r)=>{for(let i=0;i<3;i++)Fo[i]+=f[i];To[0]+=r[1]*f[2]-r[2]*f[1];To[1]+=r[2]*f[0]-r[0]*f[2];To[2]+=r[0]*f[1]-r[1]*f[0];};
    let on=0,slD=0;const cg=c.cg;
    for(const w of this.w){const r=qrot(q,w.x,w.R-cg,w.z-this.cz),px=this.p[0]+r[0],py=this.p[1]+r[1],pz=this.p[2]+r[2];let h=ground(px,pz);if(h-(py-w.R)>.30)h=py-w.R;w.ou=w.u;w.u=cl((h+w.R-py)/Math.max(.35,U[1]),w.min,w.max+.12);w.h=h;}
    for(let a=0;a<2;a++){const l=this.w[a*2],r=this.w[a*2+1],b=(l.u-r.u)*l.k*.28;l.arb=b;r.arb=-b;}
    for(const w of this.w){const r0=qrot(q,w.x,w.R-cg-w.R+w.u,w.z-this.cz);let N=0;if(w.u>w.min+1e-4){N=w.N0+w.k*w.u+w.d*cl((w.u-w.ou)/dt,-3,3)+w.arb;if(w.u>w.max*.8)N+=w.k*6*(w.u-w.max*.8);N=cl(N,0,w.N0*7);}w.load=N;w.on=N>1;
      const st=w.a===0?this.str:0,ac=w.a===0&&Math.abs(st)>.01?Math.atan(wb/(wb/Math.tan(st)-w.s*c.tr[0])):st;w.ang=st?ac:0;
      // торможение и тяга на колесе
      let T=c.drive[w.a]?Te*c.drive[w.a]/2:0;const slip0=w.om*w.R-vf;if(I.help&&T*slip0>0){const V0=.115*Math.max(av,2.6);T*=cl(1-(Math.abs(slip0)-V0)/(V0*1.2+.25),.12,1);}let tb=this.brk*(m*G+dn)*(w.a===0?.62:.38)*1.05*(c.bk||1)*w.R/2;if(I.help&&av>2.5&&tb&&Math.abs(slip0)>av*.16)tb*=.22;if(I.hand&&w.a===1)tb=Math.max(tb,I.hand*m*G*.55*w.R);
      if(N>1){on++;const e=.12,nx=ground(this.p[0]+r0[0]-e,this.p[2]+r0[2])-ground(this.p[0]+r0[0]+e,this.p[2]+r0[2]),nz=ground(this.p[0]+r0[0],this.p[2]+r0[2]-e)-ground(this.p[0]+r0[0],this.p[2]+r0[2]+e);let n=[0,1,0];if(Math.abs(nx)<.12&&Math.abs(nz)<.12){const l=Math.hypot(nx,2*e,nz);n=[nx/l,2*e/l,nz/l];}
        const cs=Math.cos(w.ang),sn=Math.sin(w.ang),f=[F[0]*cs+S[0]*sn,F[1]*cs+S[1]*sn,F[2]*cs+S[2]*sn],k=f[0]*n[0]+f[1]*n[1]+f[2]*n[2];f[0]-=n[0]*k;f[1]-=n[1]*k;f[2]-=n[2]*k;const fl=Math.hypot(...f)||1;f[0]/=fl;f[1]/=fl;f[2]/=fl;const s=[f[1]*n[2]-f[2]*n[1],f[2]*n[0]-f[0]*n[2],f[0]*n[1]-f[1]*n[0]];
        const vc=this.vel(r0),vx=vc[0]*f[0]+vc[1]*f[1]+vc[2]*f[2],vy=vc[0]*s[0]+vc[1]*s[1]+vc[2]*s[2],mu=c.mu*(1-.09*cl(N/w.N0-1,-1,3))*(w.a===0?.97:1.03),V=Math.max(Math.abs(vx),2.6),A=.115*V,B=.135*V;
        let sx=w.om*w.R-vx;const kk=Math.hypot(sx/A,vy/B),g=kk>1e-6?curve(kk)/kk:2,dF=mu*N*Math.min(2,g)/A; // наклон кривой у нуля
        let Fx=dF*sx;const dO=dt*(T-w.R*Fx)/(w.I+dt*w.R*w.R*dF);w.om+=dO;Fx+=dF*dO*w.R*.5;if(tb){const db=dt*tb/(w.I+dt*w.R*w.R*dF);w.om=Math.abs(w.om)<=db?0:w.om-Math.sign(w.om)*db;}
        sx=w.om*w.R-vx;const k2=Math.hypot(sx/A,vy/B),g2=k2>1e-6?curve(k2)/k2:2;Fx=cl(tb&&w.om===0?mu*N*g2*sx/A:Fx,-mu*N,mu*N);let Fy=-mu*N*gy*g2*vy/B;const tot=Math.hypot(Fx,Fy/gy);if(tot>mu*N){Fx*=mu*N/tot;Fy*=mu*N/tot;}
        w.sl=Math.max(0,k2-1);w.sx=sx;w.sy=vy;slD=Math.max(slD,c.drive[w.a]?Math.abs(sx)/V:0);w.rx=this.p[0]+r0[0];w.ry=w.h;w.rz=this.p[2]+r0[2];
        const rr=.013*N*cl(vx*2,-1,1);add([n[0]*N,n[1]*N,n[2]*N],r0);const lift=[r0[0]+U[0]*cg*LFT,r0[1]+U[1]*cg*LFT,r0[2]+U[2]*cg*LFT];add([f[0]*(Fx-rr)+s[0]*Fy,f[1]*(Fx-rr)+s[1]*Fy,f[2]*(Fx-rr)+s[2]*Fy],lift);
      }else{w.sl=0;w.om+=dt*T/w.I;if(tb)w.om=Math.abs(w.om)<dt*tb/w.I?0:w.om-Math.sign(w.om)*dt*tb/w.I;w.om*=1-dt*.4;w.om=cl(w.om,-260,260);}}
    this.grip=on/4;this.slipD=slD;const sp=Math.hypot(...v),da=.42*sp;Fo[0]-=da*v[0];Fo[1]-=da*v[1];Fo[2]-=da*v[2];
    for(let i=0;i<3;i++)v[i]+=Fo[i]/m*dt;this.spin([To[0]*dt,To[1]*dt,To[2]*dt]);
    // нос идёт за рулём сразу, а не ждёт, пока раскачается корпус; ручник с рулём разворачивает на месте
    if(on>2&&(av>1||hb)){const w=this.o[0]*U[0]+this.o[1]*U[1]+this.o[2]*U[2],top=this.grips(av)*gy*G*.98/Math.max(1,av),want=cl(-vf*Math.tan(this.str)/wb,-top,top);let d=hb?cl(-I.str*(this.gear<0?-1:1)*3.7-w,-14*dt,14*dt):(want-w)*(1-Math.exp(-dt*(I.help?13:5)));for(let i=0;i<3;i++)this.o[i]+=U[i]*d;}
    const od=on?.35:.12;for(let i=0;i<3;i++)this.o[i]*=1-od*dt;if(!on){if((c.nit||this.p[0]>900)&&sp>8){/* стабилизаторы: в прыжке нос идёт по траектории, крыша вверх */const d=v.map(x=>x/sp),x=[F[1]*d[2]-F[2]*d[1],F[2]*d[0]-F[0]*d[2],F[0]*d[1]-F[1]*d[0]],u=[-U[2],0,U[0]],k=Math.exp(-dt*3);for(let i=0;i<3;i++)this.o[i]=this.o[i]*k+(x[i]*16+u[i]*14)*dt;}this.air+=dt;this.airD+=Math.hypot(v[0],v[2])*dt;const x=U[1]*0;void x;/* в воздухе корпус чуть выравнивается */this.o[0]+=(-U[2])*-1.2*dt*0;}else if(on>2){if(this.air>.18)this.jump={t:this.air,d:this.airD};this.air=0;this.airD=0;}
    for(let i=0;i<3;i++)this.p[i]+=v[i]*dt;const o=this.o,h=dt/2,[a,b,g,w]=q;this.q=[a+h*(o[0]*w+o[1]*g-o[2]*b),b+h*(o[1]*w+o[2]*a-o[0]*g),g+h*(o[2]*w+o[0]*b-o[1]*a),w-h*(o[0]*a+o[1]*b+o[2]*g)];const l=Math.hypot(...this.q);for(let i=0;i<4;i++)this.q[i]/=l;
    this.floor(dt);if(W)this.world(W);if(U[1]<.25){if((this.flip+=dt)>1.4){const x=this.at(0,cg,0),y=this.yaw;this.reset(x[0],x[2],y);}}else this.flip=0;
    // стоит на ручнике или на месте: не ползёт
    if(sp<.05&&this.thr<.02&&on===4&&(I.hand||this.brk>.1)){v[0]*=1-8*dt;v[2]*=1-8*dt;this.o[1]*=1-8*dt;}}
  // удар в точке: нормаль n, глубина d, вторая сторона (другая машина) по желанию
  bump(P,n,d,e,mu,O){const r=[P[0]-this.p[0],P[1]-this.p[1],P[2]-this.p[2]];let a=this.vel(r);if(O)a=[a[0]-O.v[0],a[1]-O.v[1],a[2]-O.v[2]];const vn=a[0]*n[0]+a[1]*n[1]+a[2]*n[2],k=O?O.m/(O.m+this.c.m):1;if(d>0){const s=Math.min(d,.05)*.6*k;this.p[0]+=n[0]*s;this.p[1]+=n[1]*s;this.p[2]+=n[2]*s;}
    if(vn>=0)return 0;const inv=u=>{const x=[r[1]*u[2]-r[2]*u[1],r[2]*u[0]-r[0]*u[2],r[0]*u[1]-r[1]*u[0]],q=this.q,b=qrot([-q[0],-q[1],-q[2],q[3]],...x);return 1/this.c.m+(b[0]*b[0]/this.I[0]+b[1]*b[1]/this.I[1]+b[2]*b[2]/this.I[2])+(O?1/O.m:0);};
    const j=-(1+e)*vn/inv(n);this.imp([n[0]*j,n[1]*j,n[2]*j],r);const t=[a[0]-n[0]*vn,a[1]-n[1]*vn,a[2]-n[2]*vn],tl=Math.hypot(...t);if(tl>.01){for(let i=0;i<3;i++)t[i]/=tl;const jt=Math.min(mu*j,tl/inv(t));this.imp([-t[0]*jt,-t[1]*jt,-t[2]*jt],r);}
    if(-vn>this.hit){this.hit=-vn;this.hitP=P;}return-vn;}
  // днище, бока и крыша о пол и трамплины
  floor(){const c=this.c,out=this.p[0]>900;if(this.p[1]-(out?ground(this.p[0],this.p[2]):0)>7+c.cg&&this.v[1]>0)return;for(const x of[-this.hw,this.hw])for(const z of[-c.L,c.ax[0],0,c.ax[1],c.L]){for(const y of z===0||z===c.L||z===-c.L?[.26,c.top*.92]:[.26]){const P=this.at(x*(y>1?.8:1),y,z*(y>1?.55:1)),h=ground(P[0],P[2]);if(P[1]>=h)continue;const d=h-P[1];if(out&&d>.7){/* край обрыва за разломом: это стена, а не пол */const o=cnear(P[0],P[2]);if(o){const i=o.i,q=o.s<CS.lip+2?1:-1;this.bump(P,[TR.TX[i]*q,0,TR.TZ[i]*q],.05,.15,.3);}continue;}
      let side=0;const M=this.at(0,0,0);for(const[a,b,l,w,p0,p1]of WEDGE){const dx=P[0]-a,dz=P[2]-b;if(Math.abs(dx)>=l||Math.abs(dz)>=w||d<.05)continue;const hs=p1>p0?1:-1;if(Math.abs(M[2]-b)>w&&(M[2]-b)*dz>0){this.bump(P,[0,0,Math.sign(dz)],Math.min(.4,w-Math.abs(dz)),.12,.35);side=1;}else if((M[0]-a)*hs>l){this.bump(P,[hs,0,0],Math.min(.4,l-dx*hs),.12,.35);side=1;}}
      if(!side)this.bump(P,[0,1,0],Math.min(d,.3),.05,.45);}}}
  // стены каньона по обе стороны дороги и качающиеся шары
  gorge(cs,W){for(const P of cs){const o=cnear(P[0],P[2],true),q=o.k>0?1:-1,w=wallK(o.s,q);if(Math.abs(o.k)>w&&P[1]>LAVA+2){const i=o.i;this.bump(P,[TR.TZ[i]*q,0,-TR.TX[i]*q],Math.abs(o.k)-w,.2,.25);}}
    const c=this.c,hw=this.hw,cy=Math.cos(this.yaw),sy=Math.sin(this.yaw),lo=this.p[1]-c.cg;for(const b of W.balls||[]){const dx=b.x-this.p[0],dz=b.z-this.p[2];if(dx*dx+dz*dz>49)continue;const u=dx*cy-dz*sy,v=dx*sy+dz*cy,a=cl(u,-hw,hw),e=cl(v,-c.L,c.L),y=cl(b.y,lo+.3,lo+c.top*.8),px=this.p[0]+a*cy+e*sy,pz=this.p[2]-a*sy+e*cy,nx=px-b.x,ny=y-b.y,nz=pz-b.z,d=Math.hypot(nx,ny,nz);if(d<b.r&&d>1e-3){/* шар сбивает вбок, а не останавливает */const i=cnear(b.x,b.z,true).i,tx=TR.TX[i],tz=TR.TZ[i],l=Math.hypot(nx,nz)||1,al=(nx*tx+nz*tz)/l*.4,la=(-nx*tz+nz*tx)/l,lb=la+(la<0?-.35:.35),m=Math.hypot(al,lb);this.bump([px,this.p[1],pz],[(tx*al-tz*lb)/m,0,(tz*al+tx*lb)/m],b.r-d,.3,.05,{m:1700,v:[b.vx,0,b.vz]});}}}
  // стены ангара, коробки, шины, другие машины. W: {boxes:[{x,z,hx,hz,c,s,y0,y1,e}],cars:[{x,z,yaw,hw,L,m,v,wy}]}
  world(W){const c=this.c,hw=this.hw,L=c.L,y=.55,cs=[];for(const x of[-hw,hw])for(const z of[-L,-L*.5,0,L*.5,L])cs.push(this.at(x,y,z));for(const z of[-L,L])cs.push(this.at(0,y,z));if(this.p[0]>900){this.gorge(cs,W);}else{const X0=HG.x0+.22,X1=HG.x1-.22,Z0=HG.z0+.35,Z1=HG.z1-.22;
    for(const P of cs){if(P[0]<X0)this.bump(P,[1,0,0],X0-P[0],.22,.3);else if(P[0]>X1)this.bump(P,[-1,0,0],P[0]-X1,.22,.3);if(P[2]<Z0)this.bump(P,[0,0,1],Z0-P[2],.22,.3);else if(P[2]>Z1)this.bump(P,[0,0,-1],P[2]-Z1,.22,.3);}}
    const R=Math.hypot(hw,L),mid=this.at(0,y,0),yw=this.yaw,cy=Math.cos(yw),sy=Math.sin(yw),lo=this.p[1]-c.cg;
    const test=(b,e,O)=>{const dx=b.x-mid[0],dz=b.z-mid[2];if(dx*dx+dz*dz>(R+b.r)**2)return;const ax=[[b.c,b.s,b.hx],[-b.s,b.c,b.hz],[cy,-sy,hw],[sy,cy,L]];let best=1e9,nx=0,nz=0;
      for(let i=0;i<4;i++){const[ux,uz]=ax[i],ra=Math.abs(b.c*ux+b.s*uz)*b.hx+Math.abs(-b.s*ux+b.c*uz)*b.hz,rb=Math.abs(cy*ux-sy*uz)*hw+Math.abs(sy*ux+cy*uz)*L,d=dx*ux+dz*uz,o=ra+rb-Math.abs(d);if(o<=0)return;if(o<best){best=o;const s=d>0?-1:1;nx=ux*s;nz=uz*s;}}
      // точка касания: глубже всего вошедшие углы обеих коробок
      let px=0,pz=0,n=0,mn=1e9;const A=[];for(const a of[-1,1])for(const g of[-1,1]){const x=mid[0]+cy*hw*a+sy*L*g,z=mid[2]-sy*hw*a+cy*L*g,k=x*nx+z*nz;A.push([k,x,z]);if(k<mn)mn=k;}const B=[];let mx=-1e9;for(const a of[-1,1])for(const g of[-1,1]){const x=b.x+b.c*b.hx*a-b.s*b.hz*g,z=b.z+b.s*b.hx*a+b.c*b.hz*g,k=x*nx+z*nz;B.push([k,x,z]);if(k>mx)mx=k;}
      const tx=-nz,tz=nx,I=[A.filter(p=>p[0]<mn+.06),B.filter(p=>p[0]>mx-.06)].map(Q=>{const t=Q.map(p=>p[1]*tx+p[2]*tz);return[Math.min(...t),Math.max(...t)];}),t0=Math.max(I[0][0],I[1][0]),t1=Math.min(I[0][1],I[1][1]),t=(t0+t1)/2,k=mn;px=nx*k+tx*t;pz=nz*k+tz*t;n=1;void n;
      this.bump([px,this.p[1]-.05,pz],[nx,0,nz],best,e,.35,O);};
    for(const b of W.boxes){if(b.y1<lo+.30||b.y0>lo+c.top)continue;test(b,b.e??.2);}
    for(const o of W.cars||[]){if(Math.abs((o.y||0)-lo)>1.4)continue;const rx=0;void rx;const r=[mid[0]-o.x,mid[2]-o.z],w=o.wy||0;test({x:o.x,z:o.z,hx:o.hw,hz:o.L,c:Math.cos(o.yaw),s:-Math.sin(o.yaw),r:Math.hypot(o.hw,o.L)},.25,{m:o.m,v:[(o.v?o.v[0]:0)+w*r[1]*.5,0,(o.v?o.v[1]:0)-w*r[0]*.5]});}}
}
