// Физика и правила бильярда («восьмёрка»). Без three.js: проверяется в Node (tools/games-test.mjs).
// Считает только сложением, умножением, делением и корнем, поэтому на обоих устройствах удар даёт одинаковый итог.
export const L=2.24,W=1.12,BR=.0295,HL=L/2,HW=W/2,DT=1/480;
export const PK=[];for(const sx of[-1,1])for(const sz of[-1,0,1])PK.push([sx*(HW+(sz?.018:.034)),sz*(HL+.018),sz?.066:.06]);
const G=9.8,MS=.2,MR=.0115,EB=.95,EC=.76,JAW=[];for(const sx of[-1,1])for(const z of[-(HL-.085),-.075,.075,HL-.085])JAW.push([sx*HW,z]);for(const sz of[-1,1])for(const x of[-(HW-.085),HW-.085])JAW.push([x,sz*HL]);
export const VMAX=7.2;
export function rack(rnd=Math.random){ // 0 биток, 1-7 сплошные, 8 чёрный, 9-15 полосатые
  const o=[1,9,2,10,8,3,11,4,12,5,13,6,14,7,15];const rest=[1,2,3,4,5,6,7,9,10,11,12,13,14,15];for(let i=rest.length-1;i>0;i--){const j=Math.floor(rnd()*(i+1));[rest[i],rest[j]]=[rest[j],rest[i]];}
  const b=new Array(32).fill(0);b[0]=0;b[1]=-HL/2;let k=0,q=0;for(let r=0;r<5;r++)for(let c=0;c<=r;c++,k++){const id=k===4?8:rest[q++];b[id*2]=+((c-r/2)*(BR*2+.0004)).toFixed(4);b[id*2+1]=+(HL/2+r*(BR*1.7325+.0003)).toFixed(4);}void o;return b;}
export class Sim{
  constructor(b,on){this.p=new Float64Array(b);this.v=new Float64Array(32);this.u=new Float64Array(32);this.sz=0;this.on=[...Array(16)].map((_,i)=>!!(on>>i&1));this.t=0;this.first=0;this.pot=[];this.cush=0;this.ev=[];this.live=false;}
  hit(dx,dz,pw,sx=0,sy=0){const l=Math.sqrt(dx*dx+dz*dz)||1;dx/=l;dz/=l;const v=.35+(VMAX-.35)*pw*pw*.55+(VMAX-.35)*pw*.45;this.v[0]=dx*v;this.v[1]=dz*v;const k=sy*1.25;this.u[0]=dx*v*k;this.u[1]=dz*v*k;this.sz=sx*v*.55;this.live=true;this.ev.push(['cue',v]);}
  step(){
    const{p,v,u,on}=this,dt=DT;let live=false;this.t+=dt;
    for(let i=0;i<16;i++){if(!on[i])continue;const a=i*2,c=a+1;let vx=v[a],vz=v[c],ux=u[a],uz=u[c];if(vx===0&&vz===0&&ux===0&&uz===0)continue;
      const sx=vx-ux,sz=vz-uz,s=Math.sqrt(sx*sx+sz*sz);
      if(s>.02){const d=Math.min(MS*G*dt,s/3.5)/s;vx-=sx*d;vz-=sz*d;ux+=sx*d*2.5;uz+=sz*d*2.5;}
      else{const q=Math.sqrt(vx*vx+vz*vz),d=(MR*G+q*.045)*dt;if(q<=d||q<.004){vx=vz=ux=uz=0;}else{const k=1-d/q;vx*=k;vz*=k;ux=vx;uz=vz;}}
      v[a]=vx;v[c]=vz;u[a]=ux;u[c]=uz;p[a]+=vx*dt;p[c]+=vz*dt;if(vx!==0||vz!==0||ux!==0||uz!==0)live=true;}
    for(let i=0;i<15;i++){if(!on[i])continue;for(let j=i+1;j<16;j++){if(!on[j])continue;const a=i*2,b=j*2;const dx=p[b]-p[a];if(dx>2*BR||dx<-2*BR)continue;const dz=p[b+1]-p[a+1],q=dx*dx+dz*dz;if(q>=4*BR*BR||q<1e-12)continue;const d=Math.sqrt(q),nx=dx/d,nz=dz/d,o=(2*BR-d)/2;p[a]-=nx*o;p[a+1]-=nz*o;p[b]+=nx*o;p[b+1]+=nz*o;
      const rv=(v[a]-v[b])*nx+(v[a+1]-v[b+1])*nz;if(rv<=0)continue;const I=rv*(1+EB)/2;v[a]-=I*nx;v[a+1]-=I*nz;v[b]+=I*nx;v[b+1]+=I*nz;live=true;if(i===0&&!this.first)this.first=j;if(rv>.05)this.ev.push(['ball',rv]);}}
    for(let i=0;i<16;i++){if(!on[i])continue;const a=i*2,x=p[a],z=p[a+1];if(x>-HW+BR&&x<HW-BR&&z>-HL+BR&&z<HL-BR)continue;
      let gone=false;for(let k=0;k<6;k++){const q=PK[k],dx=x-q[0],dz=z-q[1];if(dx*dx+dz*dz<q[2]*q[2]){gone=true;break;}}
      if(gone||x>HW+.05||x<-HW-.05||z>HL+.05||z<-HL-.05){on[i]=false;v[a]=v[a+1]=u[a]=u[a+1]=0;this.pot.push(i);this.ev.push(['pot',i]);continue;}
      const az=z<0?-z:z,ax=x<0?-x:x;
      if(ax>HW-BR&&az>.075&&az<HL-.085){const s=x<0?-1:1;p[a]=s*(HW-BR);if(v[a]*s>0)this.wall(i,a,a+1,s);}
      else if(az>HL-BR&&ax<HW-.085){const s=z<0?-1:1;p[a+1]=s*(HL-BR);if(v[a+1]*s>0)this.wall(i,a+1,a,s);}
      else for(let k=0;k<12;k++){const q=JAW[k],dx=p[a]-q[0],dz=p[a+1]-q[1],d2=dx*dx+dz*dz;if(d2>=BR*BR||d2<1e-12)continue;const d=Math.sqrt(d2),nx=dx/d,nz=dz/d;p[a]+=nx*(BR-d);p[a+1]+=nz*(BR-d);const r=v[a]*nx+v[a+1]*nz;if(r<0){v[a]-=nx*r*1.6;v[a+1]-=nz*r*1.6;u[a]=v[a];u[a+1]=v[a+1];if(r<-.05)this.ev.push(['rail',-r]);}}}
    this.live=live;return live;}
  wall(i,n,t,s){const{v,u}=this,q=v[n]<0?-v[n]:v[n];v[n]=-v[n]*(EC-.012*q);u[n]=-u[n]*.25;if(i===0&&this.sz){const f=s*(n%2?1:-1);v[t]+=this.sz*f*.42;this.sz*=.55;}v[t]*=.96;if(this.first)this.cush++;if(q>.06)this.ev.push(['rail',q]);}
  run(max=30){while(this.step()&&this.t<max);return this;}
  mask(){let m=0;for(let i=0;i<16;i++)if(this.on[i])m|=1<<i;return m;}
  pos(){return[...this.p].map(x=>+x.toFixed(4));}
}
export const free=(b,on,x,z,skip=0)=>{for(let i=0;i<16;i++){if(i===skip||!(on>>i&1))continue;const dx=b[i*2]-x,dz=b[i*2+1]-z;if(dx*dx+dz*dz<4.1*BR*BR)return false;}return x>-HW+BR&&x<HW-BR&&z>-HL+BR&&z<HL-BR;};
export const spot=(b,on,z0=-HL/2,skip=0)=>{for(let k=0;k<200;k++){const x=(k%2?1:-1)*Math.floor((k+1)/2%9)*BR*1.1,z=z0+Math.floor(k/18)*BR*1.2*(z0<0?-1:1);if(free(b,on,x,z,skip))return[+x.toFixed(4),+z.toFixed(4)];}return[0,z0];};
// новое состояние партии: b позиции, on маска шаров на столе, turn чей удар, g группа игрока 0 (0 нет, 1 сплошные, 2 полосатые), hand биток в руке
export const fresh=(turn=0,rnd)=>({b:rack(rnd),on:0xffff,turn,g:0,hand:1,brk:1,win:-1,msg:'Разбивайте пирамиду'});
export const groupOf=(s,pl)=>s.g===0?0:pl===0?s.g:3-s.g;
const inG=(i,g)=>g===1?i>=1&&i<=7:g===2?i>=9:false;
export const left=(s,pl)=>{const g=groupOf(s,pl);let n=0;for(let i=1;i<16;i++)if(s.on>>i&1&&inG(i,g))n++;return n;};
// итог удара
export function judge(s,sim,solo=false){
  const n={b:sim.pos(),on:sim.mask(),turn:s.turn,g:s.g,hand:0,brk:0,win:-1,msg:''},me=s.turn,mine=groupOf(s,me),pot=sim.pot.filter(i=>i),f=sim.first,scr=sim.pot.includes(0);
  let foul='';if(scr)foul='Биток в лузе';else if(!f)foul='Мимо всех шаров';else if(!s.brk&&mine){const need=left(s,me)?mine:3;if(need===3?f!==8:!inG(f,mine))foul=f===8?'Чёрный рано':'Задет чужой шар';}else if(!s.brk&&!mine&&f===8)foul='Чёрный рано';
  if(!foul&&!pot.length&&!sim.cush)foul='Ни один шар не дошёл до борта';
  if(pot.includes(8)){if(s.brk){const[x,z]=spot(n.b,n.on,HL/2,8);n.b[16]=x;n.b[17]=z;n.on|=1<<8;}
    else{const ok=!foul&&mine&&left(s,me)===0;n.win=ok?me:1-me;n.msg=ok?'Чёрный в лузе, партия!':'Чёрный забит раньше времени';if(scr){n.on|=1;[n.b[0],n.b[1]]=[0,-HL/2];}return n;}}
  if(!mine&&!s.brk&&!foul){const a=pot.filter(i=>i<8).length,b=pot.filter(i=>i>8).length;if(a||b){const g=a>=b?1:2;n.g=me===0?g:3-g;}}
  if(scr){n.on|=1;[n.b[0],n.b[1]]=spot(n.b,n.on&~1);}
  const g2=groupOf(n,me),good=!foul&&(s.brk||!g2?pot.some(i=>i!==8):pot.some(i=>inG(i,g2)));
  if(foul){n.turn=1-me;n.hand=1;n.msg=foul;}else if(good)n.msg=pot.length>1?'Сразу '+pot.length+'!':'Ещё удар';else n.turn=1-me;
  if(solo){n.turn=me;if(!foul&&!good)n.msg='';}
  return n;}
// соперник: ищет лучший удар по лузам, затем чуть промахивается
export function bot(s,skill=.8,rnd=Math.random){
  const g=groupOf(s,s.turn),rem=left(s,s.turn),T=[];for(let i=1;i<16;i++)if(s.on>>i&1&&(g?rem?inG(i,g):i===8:i!==8))T.push(i);
  let b=s.b.slice(),cand=[];if(s.hand&&!s.brk){let best=null;for(let k=0;k<26;k++){const x=(rnd()-.5)*(W-.2),z=(rnd()-.5)*(L-.2);if(!free(b,s.on,x,z))continue;const q=shots({...s,b:[x,z,...b.slice(2)]},T)[0];if(q&&(!best||q.k>best.q.k))best={q,x,z};}if(best){b[0]=+best.x.toFixed(4);b[1]=+best.z.toFixed(4);}}
  cand=shots({...s,b},T);const nz=(1-skill)*.05,err=()=>(rnd()+rnd()+rnd()-1.5)*nz;
  if(s.brk){const a=err()*.4;return{b,dx:a,dz:1,p:.96,sx:0,sy:.1};}
  let best=null;for(const c of cand.slice(0,5))for(const pw of[c.p,Math.min(1,c.p*1.35)]){const m=new Sim(b,s.on);m.hit(c.dx,c.dz,pw,0,.2);m.run(14);const r=judge(s,m);const v=(r.win===s.turn?50:r.win>=0?-50:0)+(r.turn===s.turn?10:0)-(r.hand?9:0)+shotsScore(r,T);if(!best||v>best.v)best={v,dx:c.dx,dz:c.dz,p:pw};}
  if(!best||best.v<-3){for(let k=0;k<70;k++){const a=rnd()*2-1,q=rnd()<.5?1:-1,dx=a,dz=q*Math.sqrt(1-a*a),p=.3+rnd()*.35,m=new Sim(b,s.on);m.hit(dx,dz,p);m.run(9);const r=judge(s,m),v=(r.win===s.turn?50:r.win>=0?-50:0)+(r.turn===s.turn?8:0)-(r.hand?9:0);if(!best||v>best.v)best={v,dx,dz,p};if(best.v>=8)break;}}
  const l=Math.sqrt(best.dx*best.dx+best.dz*best.dz),dx=best.dx/l,dz=best.dz/l,e=err();return{b,dx:dx-dz*e,dz:dz+dx*e,p:Math.max(.12,Math.min(1,best.p*(1+err()*2))),sx:0,sy:.2};}
const shotsScore=(r,T)=>r.win>=0?0:Math.min(4,(shots(r,T.filter(i=>r.on>>i&1))[0]||{k:0}).k*4);
const clear=(b,on,x0,z0,x1,z1,skip)=>{const dx=x1-x0,dz=z1-z0,l2=dx*dx+dz*dz;for(let i=1;i<16;i++){if(!(on>>i&1)||skip.includes(i))continue;const t=Math.max(0,Math.min(1,((b[i*2]-x0)*dx+(b[i*2+1]-z0)*dz)/l2)),ex=x0+dx*t-b[i*2],ez=z0+dz*t-b[i*2+1];if(ex*ex+ez*ez<4*BR*BR*.98)return false;}return true;};
function shots(s,T){const{b,on}=s,o=[];for(const i of T)for(const q of PK){const tx=q[0]*.985,tz=q[1]*.99,ox=b[i*2],oz=b[i*2+1];let dx=tx-ox,dz=tz-oz;const d=Math.sqrt(dx*dx+dz*dz);if(d<1e-6)continue;dx/=d;dz/=d;const gx=ox-dx*2*BR,gz=oz-dz*2*BR,cx=gx-b[0],cz=gz-b[1],c=Math.sqrt(cx*cx+cz*cz);if(c<1e-6)continue;const cut=(cx*dx+cz*dz)/c;if(cut<.28)continue;if(gx<-HW+BR*.9||gx>HW-BR*.9||gz<-HL+BR*.9||gz>HL-BR*.9)continue;const side=Math.abs(q[1])<.1;if(side&&Math.abs(dx)<.55)continue;
    if(!clear(b,on,b[0],b[1],gx,gz,[i])||!clear(b,on,ox,oz,tx,tz,[i]))continue;const p=Math.min(1,.16+(c*.16+d*.26)/Math.max(.35,cut));o.push({dx:cx/c,dz:cz/c,p,k:cut*cut/(1+d*.9+c*.45)});}return o.sort((a,b)=>b.k-a.k);}
