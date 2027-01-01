// Как двигаются части пушек: затвор, курок, барабаны, ракеты и конфеты по числу патронов, а при перезарядке магазин уходит и приходит вместе с левой рукой.
// Здесь только картинка: сколько патронов, нагрев и заряд считают combat.js и shots.js.
const PI=Math.PI,cl=(v,a=0,b=1)=>Math.max(a,Math.min(b,v)),sm=x=>{x=cl(x);return x*x*(3-2*x);};
// ключи [время, значения…], между ними плавно
const seq=(r,K)=>{if(r<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(r<K[i][0]){const a=K[i-1],b=K[i],u=sm((r-a[0])/(b[0]-a[0]));return a[1].map((v,j)=>v+(b[1][j]-v)*u);}return K[K.length-1][1];};
const one=(r,...K)=>{if(r<=K[0][0])return K[0][1];for(let i=1;i<K.length;i++)if(r<K[i][0]){const a=K[i-1],b=K[i];return a[1]+(b[1]-a[1])*sm((r-a[0])/(b[0]-a[0]));}return K[K.length-1][1];};
const pl=(a,b,k=1)=>[a[0]+b[0]*k,a[1]+b[1]*k,a[2]+b[2]*k];
const put=(o,d=[0,0,0],r=[0,0,0],k=1)=>{if(!o)return;const h=o.userData.h;if(h)o.position.set(h.x+d[0]*k,h.y+d[1]*k,h.z+d[2]*k);o.rotation.set(r[0]*k,r[1]*k,r[2]*k);};
// замена магазина: p часть, m где за неё держаться, d куда уносит рука, r как наклоняется, s и v за что потом дёрнуть и куда, sp что при этом едет, g поза пушки: вниз, вбок, вверх, наклон
// координаты пушки: x влево, y вверх, z к дулу
const SW={
  mag:{p:'mag',m:[.018,-.085,-.020],d:[.05,-.34,-.10],r:[-.5,0,0],s:[.034,.118,-.050],v:[0,0,-.055],sp:'slide',g:[.03,.26,.36,-.30]},
  drum:{p:'mag',m:[.052,-.030,.126],d:[.18,-.30,-.05],r:[0,0,-.8],s:[.058,.095,.035],v:[0,0,-.060],sp:'slide',g:[.02,.34,.28,-.42]},
  vial:{p:'mag',m:[.060,.090,-.01],d:[.26,-.12,-.10],r:[0,.5,0],s:[.030,.132,.010],v:[0,.0,-.030],sp:'slide',g:[.05,.36,.18,-.30]},
  toys:{p:'toys',m:[.040,.205,.016],d:[.22,.05,-.16],r:[.4,0,.5],s:[.060,.108,-.034],v:[0,0,-.030],sp:'slide',g:[.10,.30,.10,.42],up:1},
  box:{p:'mag',m:[.088,.030,.050],d:[.20,-.30,-.06],r:[0,0,-.5],s:[.012,.112,-.112],v:[.0,.03,-.030],sp:'crank',g:[.02,.34,.22,-.24],turn:1},
  comb:{p:'mag',m:[.060,.094,.155],d:[.24,-.16,.10],r:[0,.6,0],s:[-.030,.118,-.050],v:[0,0,-.040],sp:'slide',g:[.04,.40,.16,-.20]},
  tank:{p:'mag',m:[.042,.002,.130],d:[.14,-.32,-.04],r:[0,0,2.4],s:[.046,.004,.120],v:[0,.01,0],sp:null,g:[.01,.32,.34,-.46]},
  balls:{p:'balls',m:[.030,.190,.024],d:[.22,.08,-.12],r:[0,.9,.3],s:[.030,.200,.050],v:[0,-.012,0],sp:null,g:[.10,.28,.08,.42],up:1,lid:'dome'},
  jelly:{p:'mag',m:[.036,.000,.096],d:[.16,-.32,-.06],r:[0,0,-.7],s:[-.030,.108,-.060],v:[0,-.012,-.030],sp:'slide',g:[.03,.32,.28,-.36],lever:1},
  jar:{p:'mag',m:[.042,.160,.010],d:[.26,.02,-.16],r:[.3,.5,.6],s:[.006,.085,-.155],v:[0,0,-.045],sp:'slide',g:[.09,.30,.12,.34],up:1},
  star:{p:'mag',m:[.014,.160,-.030],d:[.20,.06,-.16],r:[.5,0,.9],s:[.030,.130,.110],v:[0,.01,.02],sp:null,g:[.08,.30,.14,.30],up:1}};
const POSE={shell:[-.01,.20,.42,-.55],cyl:[.02,.30,.44,-.18],cord:[.05,.34,.16,.10],bag:[.06,.20,.14,.16]};
const swap=(P,r,q,H)=>{const o=one(r,[.10,0],[.34,1],[.46,1],[.64,0]),e=pl(q.m,q.d),v=one(r,[.78,0],[.86,1],[.90,1],[.95,0]);put(P[q.p],q.d,q.r,o);if(q.sp&&P[q.sp]){if(q.turn)P[q.sp].rotation.z=-PI*4*one(r,[.76,0],[.98,1]);else if(q.lever)P[q.sp].rotation.x=-.9*v;else put(P[q.sp],q.v,[0,0,0],v);}if(q.lid&&P[q.lid])P[q.lid].rotation.x=-1.9*one(r,[.05,0],[.16,1],[.70,1],[.80,0]);
  if(q.up&&r<.40&&P[q.p]&&r>.12)P[q.p].visible=false;const t=q.turn?[Math.cos(r*40)*.018,Math.sin(r*40)*.018,0]:q.v;
  return seq(r,[[0,H],[.10,q.m],[.34,e],[.46,e],[.64,q.m],[.69,pl(q.m,[0,q.up?-.012:.012,0])],[.78,q.s],[.86,pl(q.s,t)],[.92,q.s],[1,H]]);};
const KIND={
  // патроны по одному снизу, последний закрывает цевьё
  shell(P,r,s){const o=P.shell,a=[.02,-.010,.085],b=[.10,-.26,-.04],k=one(r,[0,1],[.50,0],[.62,0],[1,1]);if(o){o.visible=r<.64;put(o,pl(b,a,-1),[.5,0,0],k);if(r>.5)o.position.z+=.05*one(r,[.5,0],[.62,1]);}return pl(a,pl(b,a,-1),k);},
  // барабан откидывается влево, все шесть патронов разом, закрыть и крутануть
  cyl(P,r,s,H){const w=one(r,[.03,0],[.16,1],[.66,1],[.78,0]);if(P.crane)P.crane.rotation.z=-1.5*w;const q=P.shell,k=one(r,[.26,1],[.46,0]);if(q){q.visible=r>.24&&r<.60;put(q,[0,.02,-.26],[0,0,1.5],k);}if(P.cyl)P.cyl.rotation.z=(s.sn||0)*PI/3+(r>.78?PI*6*one(r,[.78,0],[1,1]):0);const c=[.062,.066,.075],b=[.16,-.20,-.16];return seq(r,[[0,H],[.06,[.050,.090,.090]],[.16,[.085,.050,.090]],[.27,b],[.46,pl(c,[0,0,-.03])],[.56,c],[.64,[.100,.060,.080]],[.78,[.046,.095,.090]],[.84,[.050,.120,.080]],[1,H]]);},
  // пара запасных дисков, потом дважды дёрнуть шнур
  cord(P,r,s,H){const d=[.24,.02,-.16],o=one(r,[0,1],[.06,1],[.30,0]),pu=r<.64?one(r,[.46,0],[.57,1],[.64,.1]):one(r,[.64,.1],[.78,1],[.90,0]),c=[.055,.108,-.05],v=[.10,-.05,-.24];if(P.mag){P.mag.visible=r>.05;put(P.mag,d,[0,.4,.5],o);}put(P.cord,v,[0,0,0],pu);const m=[.046,.165,.030];return r<.40?seq(r,[[0,H],[.06,pl(m,d)],[.30,m],[.40,m]]):r<.46?seq(r,[[.40,m],[.46,c]]):r<.90?pl(c,v,pu):seq(r,[[.90,c],[1,H]]);},
  // мехи: три сильных качка
  bag(P,r,s,H){const k=r<.14||r>.90?0:.5-.5*Math.cos((r-.14)/.76*PI*6);if(P.bag)P.bag.scale.z=1-.45*k+.25*(1-k)*one(r,[0,0],[.14,1],[.9,1],[1,0]);const e=[.018,.086,-.175+.055*k-.03*(1-k)];return seq(r,[[0,H],[.12,e],[.90,e],[1,H]]);}};
// ── одна пушка в руках у одного игрока ──
export class GunAnim{
  constructor(){this.k='';this.w=0;this.h=null;this.g=[0,0,0,0];this.dr=0;this.cy=0;this.sh=0;this.hz=0;this.op=0;this.q=0;}
  // u: userData пушки; s: k отдача 0..1, r перезарядка 0..1 (0 нет), am патронов, mag обойма, sn выстрелов, tr палец на курке, heat, spin угол, chg заряд, cb серия попаданий, one патроны по одному
  run(u,s,dt,lz){const P=u&&u.P;if(!P){this.h=null;this.w*=Math.exp(-dt*12);return this;}const ps=u.ps||{},H=[.006,.022,lz],r=s.r>0?cl(s.r,.001,1):0,q=SW[ps.rl],t=s.t,e=1-Math.exp(-dt*16),f=s.mag?Math.min(1,s.am/s.mag):1;
    if(this.k!==u){this.k=u;this.h=null;this.w=0;this.cy=s.sn||0;}
    for(const n in P){const o=P[n];if(n!=='stock')o.visible=true;}
    // выстрел: затвор назад, курок, палец
    const k=Math.min(1,s.k*1.5);if(P.slide&&ps.slide!==undefined)put(P.slide,[0,0,-ps.slide*k]);if(P.trig)P.trig.rotation.x=.32*(s.tr?1:0);if(P.ham)P.ham.rotation.x=-.75*Math.min(1,s.k*1.4);
    if(!r){if(P.mag&&ps.rl!=='star')put(P.mag);if(P.toys)put(P.toys);if(P.balls)put(P.balls);if(P.cord)put(P.cord);if(P.crane)P.crane.rotation.z=0;if(P.bag)P.bag.scale.z=1-.40*k+.03*Math.sin(t*2);if(P.crank)P.crank.rotation.z=-(s.spin||0)*.5;if(ps.lever&&P.slide)P.slide.rotation.x=-.5*k;if(P.dome)P.dome.rotation.x=0;}
    // сколько патронов видно
    const full=r>.40,n=full?1:f;if(P.shell)P.shell.visible=false;if(ps.rk)for(let i=0;i<ps.rk;i++)P['r'+i].visible=n>0&&i<Math.ceil(n*ps.rk-.01);if(ps.cn)for(let i=0;i<ps.cn;i++)P['c'+i].visible=i<Math.ceil(n*ps.cn-.01);if(P.toys){P.toys.visible=n>0;P.toys.scale.setScalar(.72+.28*n);}if(P.balls){P.balls.visible=n>0;P.balls.scale.setScalar(.66+.34*n);}if(P.core)P.core.visible=n>0;
    if(u.led)u.led.forEach((l,i)=>{l.visible=i<(s.cb??Math.ceil(f*6));});if(P.needle)P.needle.rotation.z=1.15-2.3*n;
    // что крутится и шевелится
    this.cy+=((s.sn||0)-this.cy)*Math.min(1,dt*20);if(P.cyl&&!r)P.cyl.rotation.z=this.cy*PI/3;if(P.drum){const d=P.drum.rotation;if(ps.rl==='drum')d.x=this.cy*.52;else if(ps.rl==='cyl')d.x=this.cy*PI/3;else if(ps.spin)d.z=s.spin||0;else if(ps.disc){this.dr+=dt*(5+26*Math.min(1,s.k*2+(s.tr?.5:0)))*(r&&r<.78?.1:1);d.x=-this.dr;}else if(ps.rl==='jelly'){this.dr+=dt*(.8+12*s.k);d.z=this.dr;}}
    if(P.jaw){this.op+=((s.tr&&s.am>0&&!r?1:0)-this.op)*e;P.jaw.rotation.x=.42*this.op+.05*Math.sin(t*23)*this.op;}
    if(P.jelly){const b=Math.sin(t*3.1),z=1+.05*b+.22*s.k;P.jelly.scale.set(z,1/z,z);put(P.jelly,[0,.006*b,0],[0,t*.5,0]);P.jelly.scale.set(z,1/z,z);}if(P.ant)P.ant.rotation.x=.10*Math.sin(t*5)+.5*Math.sin(t*38)*s.k;
    for(let i=0;i<3;i++)if(P['v'+i])put(P['v'+i],[0,-.010*((s.sn+i)%3===0||s.chord?Math.min(1,s.k*2):0),0]);
    if(P.q0){const c=s.chg||0;this.q+=dt*(.7+9*c);const z=1-.16*c;P.q0.rotation.set(0,0,this.q*.6);P.q1.rotation.set(this.q,0,0);P.q2.rotation.set(0,this.q*1.3,0);for(const n of['q0','q1','q2'])P[n].scale.setScalar(z);P.core.scale.setScalar((1+.06*Math.sin(t*6))*(1+.75*c+.10*Math.sin(t*41)*c));P.core.rotation.y=this.q;if(!r&&P.mag)put(P.mag,[0,.005*Math.sin(t*2),0]);}
    u.heat=Math.max(s.heat||0,0);
    // перезарядка: части и рука
    let h=null;if(r)h=q?swap(P,r,q,H):KIND[ps.rl]?KIND[ps.rl](P,r,s,H):null;const g=q?q.g:POSE[ps.rl]||[.04,.28,.32,0];
    if(h)this.h=this.h?this.h.map((v,i)=>v+(h[i]-v)*(1-Math.exp(-dt*26))):H.map((v,i)=>v+(h[i]-v)*.5);else if(this.h){this.h=this.h.map((v,i)=>v+(H[i]-v)*(1-Math.exp(-dt*14)));if(Math.hypot(this.h[0]-H[0],this.h[1]-H[1],this.h[2]-H[2])<.006)this.h=null;}
    const on=r&&(ps.rl==='shell'||r<.88)?1:0;this.w+=(on-this.w)*(1-Math.exp(-dt*(on?11:9)));if(on)this.g=g;
    // дрожь: мотор, раскрутка, заряд
    this.hz=ps.rl==='shell'&&!r?-ps.slide*k:0;this.sh=(ps.shake&&!(r&&r<.78)?.0011+.0016*Math.min(1,s.k*2):0)+(ps.spin?.0018*(s.sp||0):0)+.0042*Math.pow(s.chg||0,2);return this;}
}
