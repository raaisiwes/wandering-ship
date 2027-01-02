// Гайка, корабельная кошка: живёт по общим часам, поэтому у обоих игроков она в одном месте. Спит, лежит, моется, ест, пьёт,
// точит когти, потягивается, смотрит в окно, носится, запрыгивает на диваны. Её можно гладить, кормить и звать.
import {GUESTS} from './hallplan.js';import {LOW,inClub} from './zones.js';import * as THREE from 'three';import {CatRig} from './catrig.js';import {along} from './nav.js';import {P,pub} from './play.js';import SPOT from './catspots.js';
const PI=Math.PI,v3=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z),cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,ease=x=>x<=0?0:x>=1?1:x*x*(3-2*x),wrap=a=>Math.atan2(Math.sin(a),Math.cos(a)),h1=n=>{const x=Math.sin(n*91.7+3.1)*43758.5453;return x-Math.floor(x);};
const SLOT=38,T1=v3(),T2=v3(),T3=v3();
// срезает углы пути, не дальше 35 см от поворота
function round(w){let p=w.p;if(p.length<3)return w;for(let k=0;k<3;k++){const q=[p[0]];for(let i=1;i<p.length-1;i++){const b=p[i];for(const e of[p[i-1],p[i+1]]){const l=Math.hypot(e[0]-b[0],e[2]-b[2])||1,s=Math.min(.25,.35/(1<<k)/l);q.push([0,1,2].map(j=>b[j]+(e[j]-b[j])*s));}}q.push(p[p.length-1]);p=q;}const d=[0];for(let i=1;i<p.length;i++)d.push(d[i-1]+Math.hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1],p[i][2]-p[i-1][2]));return{p,d,len:d[d.length-1]};}
export class Cat{
  constructor(ctx,K,crowd){Object.assign(this,{ctx,K,crowd,N:crowd.nav,ev:null,bowl:.25,water:1,n:-1,s:'idle',v:0,yaw:0,t0:0,p:[0,0,0],jump:null,path:null,say:0,name:'Гайка',like:0});const M=K.marks,W=ctx.world;this.rig=new CatRig(ctx.low);this.rig.root.visible=false;W.add(this.rig.root);
    this.S=[];this.food(M,W);this.hook();}
  // места собираются, когда готова карта проходов: иначе у двух игроков списки были бы разные и кошка оказалась бы в разных местах
  spots(){const{K,crowd}=this,M=K.marks,used=new Set();for(const l of crowd.L)for(const q of[l.c.home,...l.c.go])if(q.seat!==undefined)used.add(q.seat);
    const bd=M.catbed,bw=M.catbowl,wt=M.catwater,ps=M.catpost,S=this.S,Y=LOW.y;const add=(k,p,yaw,o={})=>S.push({k,p,yaw,...o});
    add('curl',[bd[0],bd[1]+.01,bd[2]],.8,{hop:1});add('curl',[bd[0],bd[1]+.01,bd[2]],2.4,{hop:1});add('eat',[bw[0],Y,bw[2]-.20],PI);add('drink',[wt[0],Y,wt[2]-.20],PI);add('reach',[ps[0]-.24,Y,ps[2]],-PI/2);add('loaf',[ps[0],ps[1]+.03,ps[2]],PI,{hop:1});add('wash',[bw[0]+.7,Y,bw[2]-.6],2.6);
    // свободные мягкие места: на них кошка спит, лежит и моется
    for(const g of GUESTS)used.add(g[1]);K.seats.forEach((s,i)=>{const m=SPOT[i];if(used.has(i)||!m)return;const e=this.N.closest(s[0]-Math.sin(s[3])*-.6,s[1]-.5,s[2]+Math.cos(s[3])*.6,1.2);if(!e||s[1]-e.y>.60)return;const r=h1(i*3.3);add(r<.35?'curl':r<.6?'loaf':r<.8?'wash':'sit',[m[0],m[1]+.004,m[2]],m[3],{hop:1,seat:i,spot:1,free:m[4],ex:e});});
    for(const[x,z,k,y]of[[-9.6,3.4,'sit',0],[-6.6,3.0,'wash',0],[2.6,3.9,'long',0],[-3.2,4.6,'loaf',0],[-1.2,-4.6,'watch',0],[7.6,1.6,'beg',PI/2-2.4],[-13.4,2.4,'watch',.5],[-8.6,14.6,'long',0],[-6.0,17.7,'watch',PI],[15.6,4.6,'watch',-PI/2],[-16.2,-1.8,'sit',.4],[-9.5,7.6,'hunt',1.2],[1.6,1.6,'hunt',-1]]){const c=this.N.closest(x,inClub(x,z)?Y:0,z,1.4);if(c)add(k,[c.x,c.y,c.z],y);}
    if(this.pi>=S.length)this.pi=0;}
  food(M,W){const bw=M.catbowl;
    // корм в миске: горка, которая тает
    const g=new THREE.IcosahedronGeometry(.011,0),m=new THREE.MeshBasicMaterial(),B=this.kib=new THREE.InstancedMesh(g,m,46),mt=new THREE.Matrix4(),q=new THREE.Quaternion(),c=new THREE.Color();for(let i=0;i<46;i++){const a=i*2.4,r=.062*Math.sqrt((i%23)/23),y=i<23?0:.012;B.setMatrixAt(i,mt.compose(T1.set(Math.cos(a)*r,.030+y+.010*(1-r/.062),Math.sin(a)*r),q.setFromEuler(new THREE.Euler(i,i*2,0)),T2.setScalar(.8+.5*h1(i))));B.setColorAt(i,c.set(['#7a4a22','#94602c','#5e3518'][i%3]));}B.position.set(bw[0],bw[1],bw[2]);W.add(B);
  }
  hook(){P.hooks.q=d=>{if(d&&d.k==='at'){if(!Number.isInteger(d.n)||!Number.isInteger(d.i)||d.i<0||d.i>=(this.S.length||150))return false;if(d.n>=(this.pick||0)){this.pick=d.n;this.pi=d.i;}return true;}if(!d||typeof d!=='object'||!['pet','feed','call'].includes(d.k)||typeof d.by!=='string')return false;this.event(d.k,d.by.slice(0,16));return true;};}
  now(){return this.ctx.dev&&this.ctx.dev.T||Date.now()/1000;}
  // ── что просят люди
  event(k,by){const t=this.now();if(k==='feed')this.bowl=1;this.ev={k,by,at:t,till:t+(k==='pet'?4.6:k==='call'?14:40),old:this.ev};if(k==='pet'){this.like++;if(this.s==='go'){this.s='do';this.path=null;this.hold={k:'stand'};}this.purr=t+6;}else{this.s='idle';this.n=-1;if(k==='feed')this.meow(.35);}}
  ask(k){const c=this.ctx;pub('q',{k,by:c.myId});this.event(k,c.myId);}
  dist(w){return Math.abs(w.y-this.p[1])>1.3?9:Math.hypot(w.x-this.p[0],w.z-this.p[2]);}
  meow(d=0,v=1){if(this.mw&&this.mw>this.now()+d-1.2)return;this.mw=this.now()+d;this.mv=v;}
  nearBowl(w){const b=this.K.marks.catbowl;return Math.abs(w.y-b[1])<.6&&Math.hypot(w.x-b[0],w.z-b[2])<1.35;}
  man(id){const c=this.ctx;if(id===c.myId)return[c.me.w.x,c.me.w.y,c.me.w.z];const m=c.peers().find(q=>q.id===id);return m?m.p:null;}
  // ── куда идти: по расписанию, к миске или за человеком
  want(T){const e=this.ev;if(e&&T>e.till){this.ev=null;if(e.k==='feed'){this.ev={k:'call',by:e.by,at:T,till:T+22};}this.s='idle';this.n=-1;}
    if(this.ev&&this.ev.k==='feed'){const f=this.S.find(q=>q.k==='eat');return{...f,id:'f'+this.ev.at,run:1};}
    if(this.ev&&this.ev.k==='call'){const m=this.man(this.ev.by);if(m){const dx=this.p[0]-m[0],dz=this.p[2]-m[2],d=Math.hypot(dx,dz)||1,moved=!this.cg||Math.hypot(this.cg[0]-m[0],this.cg[2]-m[2])>1.0;if(moved||!this.cp){this.cg=m;const c=this.N.closest(m[0]+dx/d*.75,m[1],m[2]+dz/d*.75,1.2);this.cp=c&&{k:'love',p:[c.x,c.y,c.z],yaw:Math.atan2(dx,dz),id:'c'+(this.ci=(this.ci||0)+1),run:d>3?1:0};}if(this.cp)return this.cp;}}else this.cp=this.cg=null;
    const n=Math.floor(T/SLOT);let i=Math.floor(h1(n)*this.S.length),k=0;while(k++<8&&(this.S[i].seat!==undefined&&(this.ctx.sitting&&this.ctx.sitting(this.S[i].seat)||this.crowd.taken(this.S[i].seat))||i===Math.floor(h1(n-1)*this.S.length)))i=(i+7)%this.S.length;const L=this.ctx.peers(),me=this.ctx.myId,boss=L.length&&L.every(q=>me<q.id);if(this.pick!==n&&!(this.pick>n)){this.pick=n;this.pi=i;this.told=0;}else i=this.pi;if(boss&&this.told!==L.length&&T>(this.tw||0)){this.told=L.length;this.tw=T+.5;pub('q',{k:'at',by:me,n,i});}return{...this.S[i],id:'n'+n+'.'+i,run:h1(n+.5)>.86?1:0};}
  update(dt,t,vis){if(!this.N.ready)return;if(!this.S.length)this.spots();this.on=true;const T=this.now(),r=this.rig,p=this.p;dt=Math.min(dt,.05);
    let g=this.want(T);if(this.s==='idle'||this.g&&g.id!==this.g.id&&!(this.ev&&this.ev.k==='pet')){const from=this.g;this.g=g;this.t0=T;
        if(!from||!vis&&Math.random()<2&&!this.ev){p[0]=g.p[0];p[1]=g.p[1];p[2]=g.p[2];this.yaw=g.yaw;this.s='do';this.jump=null;r.put(...p,this.yaw);}
        else if(Math.hypot(p[0]-g.p[0],p[2]-g.p[2])<.12&&Math.abs(p[1]-g.p[1])<.1)this.s='do';
        else{const a=from&&from.ex&&Math.hypot(p[0]-from.p[0],p[2]-from.p[2])<.4&&p[1]-from.ex.y>.12?from.ex:this.N.closest(p[0],p[1]-(from&&from.hop?Math.max(0,p[1]-(this.fl||0)):0),p[2],1.8),b=g.ex||this.N.closest(g.p[0],g.hop?g.p[1]-.45:g.p[1],g.p[2],1.8)||this.N.closest(g.p[0],g.hop?g.p[1]-.9:g.p[1],g.p[2],1.8);const w=a&&b&&this.N.path([a.x,a.y,a.z],[b.x,b.y,b.z]);
          if(!w){p[0]=g.p[0];p[1]=g.p[1];p[2]=g.p[2];this.s='do';r.put(...p,g.yaw);this.yaw=g.yaw;}else{this.path=round(w);this.d=0;this.s='go';this.up=T+(from&&!this.ev&&h1(T|0)>.4?1.6:.0);if(Math.abs(p[1]-a.y)>.16||Math.hypot(p[0]-a.x,p[2]-a.z)>.45)this.hopTo([w.p[0][0],a.y,w.p[0][2]]);if(g.run&&this.ev)this.meow(.5);}}}
    g=this.g||g;let pose='stand',o={add:{}},v=0,face=null;const e=T-this.t0,petted=this.ev&&this.ev.k==='pet'&&T<this.ev.till;
    if(this.jump){const j=this.jump;j.t+=dt;const u=j.t<.22?0:Math.min(1,(j.t-.22)/j.d);if(j.t<.22){pose='crouch';face=j.yaw;}else{pose='air';o.air=1;p[0]=j.a[0]+(j.b[0]-j.a[0])*u;p[2]=j.a[2]+(j.b[2]-j.a[2])*u;p[1]=j.a[1]+(j.b[1]-j.a[1])*u+4*j.h*u*(1-u);o.k=16;if(u>=1){this.jump=null;r.sq=1;p[1]=j.b[1];this.sound('hop2',.4);}}}
    else if(petted){const m=this.man(this.ev.by),low=['curl','loaf'].includes(this.last);pose=low?this.last:this.last==='sit'||this.last==='wash'?'sit':'love';const s=Math.sin((T-this.ev.at)*2.6);o.add=low?{op:0,hr:.25+.12*s,hp:this.last==='curl'?.2:-.12,na:this.last==='curl'?0:1.2}:{op:.08,hr:.30+.14*s,hp:-.30+.10*s,hy:.16*s,pc:pose==='sit'?.236:.216+.006*s,tw:0};if(!low&&m&&(!g.spot||g.free||this.s==='go'))face=Math.atan2(-(m[0]-p[0]),-(m[2]-p[2]))+.9;o.tw=.35;}
    else if(this.s==='go'){if(T<this.up){pose='long';}else{const w=this.path,left=w.len-this.d,want=g.run?(left<1.2?1.5:3.3):left<.5?.45:w.len>9?1.35:.72;this.v+=(want-this.v)*(1-Math.exp(-dt*(want>this.v?3.5:6)));v=this.v;this.d+=v*dt;const a=along(w,this.d,[0,0,0,0]),b=along(w,this.d+.16+.10*v,[0,0,0,0]),dx=b[0]-a[0],dz=b[2]-a[2];if(Math.hypot(dx,dz)>.03)face=Math.atan2(-dx,-dz);p[0]=a[0];p[1]=a[1];p[2]=a[2];pose=v>1.9?'run':v>.95?'trot':'walk';o.k=8;
        if(this.d>=w.len-.02){this.v=0;if(g.hop&&(Math.abs(g.p[1]-p[1])>.12||Math.hypot(g.p[0]-p[0],g.p[2]-p[2])>.3)){this.fl=p[1];this.hopTo(g.p);this.s='do';}else{this.s='do';this.slide=1;}this.t0=T;}}}
    else{const q=Math.min(1,dt*2.2);if(!g.hop||this.slide){const dx=g.p[0]-p[0],dz=g.p[2]-p[2],d=Math.hypot(dx,dz);if(d>.02){const s=Math.min(d,.32*dt);p[0]+=dx/d*s;p[2]+=dz/d*s;v=d>.05?.3:0;}else this.slide=0;}void q;face=g.yaw;if(v)pose='walk';else[pose,o]=this.do(g.k,e,T,o,g);}
    this.last=pose;if(face!==null){const d=wrap(face-this.yaw),m=dt*(v>1.9?7:v>.1?4.5:2.6);this.yaw+=cl(d*(v>.1?1-Math.exp(-dt*9):1),-m,m);}
    // мяу
    if(this.mw&&T>this.mw){const u=(T-this.mw)/.75;if(!this.md){this.md=1;this.sound('meow',this.mv||1);}if(u>1){this.mw=0;this.md=0;}else{o.add.jaw=Math.max(0,Math.sin(PI*Math.pow(u,.7)));o.add.hp=-.35;o.add.op=.55;}}
    if(this.purr>T){r.pur=1;if(!(this.pn>T)){this.pn=T+1.55;this.sound('purr',1);}}else r.pur=0;
    this.vis=vis;r.root.visible=vis;this.kib.visible=vis;this.kib.count=Math.round(46*cl(this.bowl));if(!vis)return;
    if(r.c.distanceToSquared(T1.set(...p))>.45)r.put(...p,this.yaw);r.c.set(...p);if(!g.spot&&(pose==='curl'||g.hop&&this.s==='do'&&!this.jump))this.fo=(this.fo||0)+((pose==='curl'?.075:.10)-(this.fo||0))*(1-Math.exp(-dt*4));else this.fo=(this.fo||0)*Math.exp(-dt*8);r.c.x-=Math.sin(this.yaw)*this.fo;r.c.z-=Math.cos(this.yaw)*this.fo;r.y=p[1];r.yaw=this.yaw;const N=this.N;r.update(dt,{...o,pose,v:this.jump?0:v,floor:this.jump||g.hop&&this.s==='do'?null:(x,z,y)=>{const c=N.at(Math.round((x-N.x0)/.32),Math.round((z-N.z0)/.32),y);return c&&Math.abs(c.y-y)<.3?c.y:y;},step:(hind,sp)=>{if(sp>2&&!hind)this.sound('paw',.5);}});}
  hopTo(b){const p=this.p,d=Math.hypot(b[0]-p[0],b[2]-p[2]);this.jump={a:[...p],b:[...b],t:0,d:.24+.12*d+.10*Math.max(0,b[1]-p[1]),h:.10+.05*d+Math.max(0,b[1]-p[1])*.22,yaw:d>.05?Math.atan2(-(b[0]-p[0]),-(b[2]-p[2])):this.yaw};this.yaw+=wrap(this.jump.yaw-this.yaw)*.7;}
  // занятия на месте: [поза, добавки]
  do(k,e,T,o,g){const r=this.rig,F=T1.set(-Math.sin(this.yaw),0,-Math.cos(this.yaw)).clone(),R=T2.set(-F.z,0,F.x).clone(),at=(f,s,y)=>v3(this.p[0]+F.x*f+R.x*s,this.p[1]+y,this.p[2]+F.z*f+R.z*s);
    switch(k){
      case'curl':if(e<1.2)return['loaf',o];o.k=2.2;o.tw=.06;return['curl',o];
      case'loaf':o.tw=.25;o.add.op=.25+.35*(Math.sin(T*.23)>0);o.add.hy=.35*Math.sin(T*.17);return['loaf',o];
      case'eat':{const B=this.K.marks.catbowl;if(this.bowl<.02&&e>1){o.add={hp:.1,hy:.4*Math.sin(T*.8)};if(h1(Math.floor(T/9))>.5)this.meow(1);return['sit',o];}const c=Math.sin(T*9.2),up=(T%7.3)<1.1;o.head=v3(B[0]+F.x*-.02,B[1]+.092+(up?.055:.010*Math.sin(T*2.1)),B[2]-F.z*.030);o.head.addScaledVector(F,-.018);o.hw=ease(e/.8);o.add.jaw=up?.18*Math.max(0,c):.30*Math.max(0,c);o.add.hp=up?.45:1.02;o.tw=.4;if(!up&&Math.floor(T*9.2/6.283)!==this.cr){this.cr=Math.floor(T*9.2/6.283);this.sound('crunch',.7);this.bowl=Math.max(0,this.bowl-.013);}return['eat',o];}
      case'drink':{const B=this.K.marks.catwater,c=T*4.1%1;o.head=v3(B[0],B[1]+.083+.006*Math.sin(c*6.28),B[2]).addScaledVector(F,-.022);o.hw=ease(e/.8);o.add.jaw=.22*Math.max(0,Math.sin(c*6.28));if(Math.floor(T*4.1)!==this.cr){this.cr=Math.floor(T*4.1);this.sound('lap',.5);}return['drink',o];}
      case'reach':{const s=T*1.55%1,a=s<.5?ease(s*2):1-ease(s*2-1),f=.165;o.feet=[at(f,-.03,.50+.14*a),at(f,.03,.64-.14*a)];o.fp=1.25;if(Math.floor(T*3.1)!==this.cr){this.cr=Math.floor(T*3.1);this.sound('scratch',.6);}if(e%14>10){o.feet=null;return['long',o];}return['reach',o];}
      case'wash':{const u=e%13;if(e<1)return['sit',o];if(u<8.6){const H=r.head||at(.06,0,.30),lick=u%2.9<1.5,L=u*7.5;o.fp=1.1;const m=v3(H.x+F.x*.052+R.x*.012,H.y-.030+.006*Math.sin(L),H.z+F.z*.052+R.z*.012);if(lick){o.feet=[null,m];o.add={hp:.42+.10*Math.sin(L),hr:-.12,op:.25,jaw:.14+.12*Math.sin(L)};}else{const q=(u%2.9-1.5)/1.4,w=Math.sin(q*2*PI*1.0-PI/2)*.5+.5;o.feet=[null,m.clone().lerp(v3(H.x+R.x*.046+F.x*.004,H.y+.052,H.z+R.z*.046+F.z*.004),w)];o.add={hp:.30,hr:-.42,hy:-.18,op:.0,ea:.25*w};}return['sit',o];}o.add={hy:-1.9,hp:.55+.12*Math.sin(T*6.5),na:.75,op:.15,hr:-.2,jaw:.12};return['sit',o];}
      case'long':if(e<2.6)return['long',o];if(e%17<2.4)return['long',o];o.add.hy=.6*Math.sin(T*.4);return['sit',o];
      case'watch':o.pu=.75;o.tw=1;o.mad=.35;o.add={hy:.5*Math.sin(T*.31)+.15*Math.sin(T*1.7),hp:-.18,ea:0};if(h1(Math.floor(T/11)+.2)>.75)this.meow(1.5,.5);return['sit',o];
      case'beg':o.pu=.6;o.add={hp:-.42,hy:.2*Math.sin(T*.6)};if(h1(Math.floor(T/6))>.35)this.meow(2);return['sit',o];
      case'hunt':{const u=e%9;o.pu=.9;o.mad=1;if(u<5){o.add={fh:.060,hy:.25*Math.sin(T*2.3),hp:-.05,ph:.125+.008*Math.sin(T*14)*(u>3.4)};return['crouch',o];}if(u<5.05){const s=Math.floor(e/9)%2?-1:1;if(!this.jump)this.hopTo([g.p[0]+F.x*.5*s,g.p[1],g.p[2]+F.z*.5*s]);return['crouch',o];}if(u<6.6){o.feet=[at(.13,-.03,.03+.05*Math.abs(Math.sin(T*9))),null];o.add={hp:.5};return['crouch',o];}return['sit',o];}
      case'love':o.tw=.4;if(e<1.4){o.add.hy=.3*Math.sin(T*3);return['love',o];}o.add={hp:-.40,hy:.3*Math.sin(T*.7)};if(h1(Math.floor(T/7))>.55)this.meow(1);return['sit',o];
      default:o.add={hy:.7*Math.sin(T*.37),hp:-.05};return['sit',o];}}
  // рука, которая гладит: от головы к хвосту
  hand(t){const r=this.rig,u=(t*.62)%1,a=r.head||r.c,s=ease(cl(u/.72)),q=T3.copy(a).setY(a.y+.055);const c=v3(r.c.x,r.c.y+r.P.pc+.075,r.c.z),h=v3(r.h.x,r.y+r.P.ph+.070,r.h.z);if(s<.35)q.lerp(c,s/.35);else q.copy(c).lerp(h,(s-.35)/.65);if(u>.72){const b=(u-.72)/.28;q.lerp(v3(a.x,a.y+.055,a.z),ease(b));q.y+=Math.sin(PI*b)*.07;}return q;}
  sound(k,v){if(this.vis!==false)this.ctx.Snd.fx(k,this.p,v);}
}
