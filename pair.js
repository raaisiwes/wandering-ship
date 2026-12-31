// Обнять, поцеловать, полежать рядом. Всегда по согласию обоих: один предлагает, второй принимает, любой может отпустить.
import * as THREE from 'three';import {body,HERO} from './friend.js';import {BOUND as B} from './zones.js';
const NAME={hug:'обнять',kiss:'поцеловать',cud:'обняться'};
export class Pair{
  constructor(ctx,bed){Object.assign(this,{ctx,bed,st:null,ask:null,inv:null,slot:null,kiss:0,kissAsk:false,orb:[0,0],n:0});
    const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d');g.fillStyle='#17110f';const h=s=>{g.beginPath();g.moveTo(32,32+20*s);g.bezierCurveTo(32-34*s,32-2*s,32-18*s,32-26*s,32,32-9*s);g.bezierCurveTo(32+18*s,32-26*s,32+34*s,32-2*s,32,32+20*s);g.fill();};h(1.25);g.fillStyle='#ff5c84';h(1);g.fillStyle='#ffd0da';g.beginPath();g.ellipse(23,24,4,3,-.6,0,7);g.fill();
    const t=new THREE.CanvasTexture(c);t.colorSpace=THREE.SRGBColorSpace;this.h=[...Array(14)].map(()=>{const s=new THREE.Sprite(new THREE.SpriteMaterial({map:t,transparent:true,depthWrite:false}));s.visible=false;s.renderOrder=31;ctx.world.add(s);return{s,t:9};});}
  name(id){const m=this.ctx.peers().find(q=>q.id===id);return m&&m.n||'Второй игрок';}
  peer(id){return this.ctx.peers().find(q=>q.id===id);}
  up(c){const a=this.ctx.prof.suit,A=body(a),B=body(c);if(a!==c&&(a===HERO||c===HERO))return a===HERO;if(Math.abs(A.eye-B.eye)>.03)return A.eye<B.eye;return null;}
  gap(c){return body(this.ctx.prof.suit).deep+body(c).deep+.01;}
  // то, что уходит второму игроку
  wire(){if(this.ask)return['a',this.ask.k,this.ask.to,...(this.ask.at||[])];if(this.st)return['p',this.st.k,this.st.id,this.st.up?1:0,+this.st.d.toFixed(2),this.kissAsk||this.kiss>0?1:0,this.kiss>0?1:0];return 0;}
  offer(k,m){const w=this.ctx.me.w,b=this.inv;if(b&&b.id===m.id){this.accept();return;}if(this.slot!==null)this.ask={k:'cud',to:m.id,till:this.now+9};else{const yaw=Math.atan2(-(m.p[0]-w.x),-(m.p[2]-w.z));this.ask={k,to:m.id,till:this.now+9,at:[w.x,w.y,w.z,yaw].map(v=>+v.toFixed(2))};}this.ctx.toast((m.n||'Второй игрок')+': ждём ответа');this.ctx.Snd.fx('hop');}
  start(k,m,spot){const u=this.up(m.c),up=u===null?this.ctx.myId<m.id:u;this.ask=null;this.inv=null;this.miss=0;this.st={k:k==='cud'?'cud':'hug',id:m.id,c:m.c,up,d:this.gap(m.c)+(k==='kiss'?.0:0),t:0};this.ctx.did(k==='cud'?'cud':'hug');this.kissAsk=k==='kiss';this.kiss=0;
    if(k!=='cud'){const w=this.ctx.me.w;[w.x,w.y,w.z]=spot;w.vx=w.vz=w.vy=0;this.yaw=spot[3];}this.orb=[k==='cud'?2.35:this.yaw+Math.PI/2+.25,k==='cud'?.72:.12];this.ctx.Snd.fx('hug');this.n++;}
  accept(){const b=this.inv,m=b&&this.peer(b.id);if(!m)return;if(b.k==='cud'){if(this.slot===null)return;this.start('cud',m);return;}const d=this.gap(m.c),[x,y,z,yaw]=b.at;this.start(b.k,m,[x-Math.sin(yaw)*d,y,z-Math.cos(yaw)*d,yaw+Math.PI]);}
  askKiss(){if(!this.st||this.kiss>0)return;this.kissAsk=true;const m=this.peer(this.st.id);if(m&&m.h&&m.h[0]==='p'&&m.h[5])return;this.ctx.toast(this.name(this.st.id)+': ждём ответа');}
  stop(quiet){if(!this.st&&!this.ask)return;this.st=null;this.ask=null;this.kiss=0;this.kissAsk=false;if(!quiet)this.ctx.Snd.fx('hop',null,.5);}
  // ── кровать ──
  lie(){const o=this.ctx.peers().find(m=>m.l),girl=this.ctx.prof.suit===HERO;let s=girl?1:0;if(o)s=o.p[0]>this.bed.x?0:1;this.slot=s;this.st=null;this.orb=[2.35,.8];this.ctx.Snd.fx('purr',[this.bed.x,this.bed.y,this.bed.z],.6);}
  getup(){this.stop(true);this.slot=null;const w=this.ctx.me.w;w.x=this.bed.x+1.45;w.y=3.8;w.z=this.bed.z-.55;w.vx=w.vz=w.vy=0;}
  place(){const h=body(this.ctx.prof.suit),c=this.st&&this.st.k==='cud',s=this.slot?1:-1;return[this.bed.x+s*(c?(this.st.up?.17:.16):.44),this.bed.y,this.bed.z+.74-(h.eye-.02)+(c&&this.st.up?-.04:0)];}
  update(dt,now){this.now=now;const me=this.ctx.me,P=this.ctx.peers();if(this.ask&&(now>this.ask.till||!this.peer(this.ask.to)))this.ask=null;
    // приглашения мне
    this.inv=null;if(!this.st)for(const m of P){const h=m.h;if(!h||h[0]!=='a'||h[2]!==this.ctx.myId)continue;if(h[1]==='cud'){if(this.slot!==null)this.inv={id:m.id,k:'cud'};}else if(this.slot===null&&Math.hypot(m.p[0]-me.w.x,m.p[2]-me.w.z)<5&&Math.abs(m.p[1]-me.w.y)<1)this.inv={id:m.id,k:h[1],at:h.slice(3,7)};}
    // встречное предложение: согласны оба, меньший номер стоит на месте
    if(this.ask&&this.inv&&this.inv.id===this.ask.to&&this.ctx.myId>this.inv.id)this.accept();
    if(this.ask){const m=this.peer(this.ask.to);if(m&&m.h&&m.h[0]==='p'&&m.h[2]===this.ctx.myId){const a=this.ask;this.start(m.h[5]&&a.k!=='cud'?'kiss':a.k,m,a.at);}}
    if(this.st){const m=this.peer(this.st.id),ok=m&&m.h&&m.h[2]===this.ctx.myId&&(m.h[0]==='p'||m.h[0]==='a');this.st.t+=dt;this.miss=ok?0:this.miss+dt;if(this.miss>1.1){this.stop();return;}
      const w=ok&&m.h[0]==='p'&&(m.h[5]||m.h[6]);this.want=w&&!this.kissAsk&&this.kiss<=0;if(this.kissAsk&&w&&this.st.t>.5){this.kissAsk=false;this.kiss=3.4;this.ctx.did('kiss');this.ctx.Snd.fx('kiss');this.hearts(9);this.n++;}if(this.kiss>0)this.kiss-=dt;if(this.st.t>1&&Math.random()<dt*.7)this.hearts(1);}else this.want=false;
    for(const q of this.h){if(q.t>=2.4){q.s.visible=false;continue;}q.t+=dt;const k=q.t/2.4;q.s.visible=q.t>0;q.s.position.set(q.x+Math.sin(q.t*3+q.a)*.07,q.y+k*.75,q.z);q.s.scale.setScalar(.10*(k<.12?k/.12:1)*q.k);q.s.material.opacity=k>.65?(1-k)/.35:1;}}
  mid(v){const m=this.st&&this.peer(this.st.id),a=this.slot!==null?this.place():[this.ctx.me.w.x,this.ctx.me.w.y,this.ctx.me.w.z];if(this.slot!==null){v.set(this.bed.x,this.bed.y+.28,this.bed.z+.35);if(!this.st)v.x=a[0];return v;}const h=body(this.ctx.prof.suit),d=this.st?this.st.d/2:0;v.set(a[0]-Math.sin(this.yaw)*d,a[1]+(this.st?Math.min(h.eye,m?body(m.c).eye:9)-.10:h.eye),a[2]-Math.cos(this.yaw)*d);return v;}
  hearts(n){const v=this.mid(new THREE.Vector3());for(let i=0;i<n;i++){const q=this.h.find(q=>q.t>=2.4);if(!q)return;q.t=-i*.12;q.a=Math.random()*7;q.k=.7+Math.random()*.7;q.x=v.x+(Math.random()-.5)*.4;q.y=v.y+.12+Math.random()*.1;q.z=v.z+(Math.random()-.5)*.4;}}
  // поза для своей фигуры и для фигуры второго игрока
  act(){const s=this.st;if(this.slot!==null)return s?{k:'cud',up:s.up,side:this.slot?1:-1,kiss:this.kiss>0}:{k:'lie'};return s?{k:this.kiss>0?'kiss':'hug',up:s.up,o:body(s.c),d:s.d}:null;}
  static of(m,suitOf){const h=m.h;if(m.l)return h&&h[0]==='p'&&h[1]==='cud'?{k:'cud',up:!!h[3],side:m.l===2?1:-1,kiss:!!h[6]}:{k:'lie'};if(h&&h[0]==='p'&&h[1]==='hug'){const c=suitOf(h[2]);return{k:h[6]?'kiss':'hug',up:!!h[3],o:body(c),d:h[4]};}return null;}
  static valid(h){if(!Array.isArray(h)||!/^[ap]$/.test(h[0])||!NAME[h[1]]||typeof h[2]!=='string')return null;const n=h.slice(3,7).map(Number);if(!n.every(isFinite))return null;if(h[0]==='a'){if(h[1]!=='cud'&&n.length<4)return null;return['a',h[1],h[2].slice(0,16),Math.max(B[0],Math.min(B[1],n[0]||0)),Math.max(B[2],Math.min(B[3],n[1]||0)),Math.max(B[4],Math.min(B[5],n[2]||0)),n[3]||0];}return['p',h[1],h[2].slice(0,16),n[0]?1:0,Math.max(.1,Math.min(.8,n[1]||.27)),n[2]?1:0,n[3]?1:0];}
}
export const ASK=NAME;
