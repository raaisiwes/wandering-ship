// Двери: комнаты жителей и шлюз открываются сами, когда кто-то подходит; каюту игроки открывают и закрывают рукой, оба видят одно и то же.
import {P,pub} from './play.js';import {roomGate} from './zones.js';
const cl=(x,a=0,b=1)=>Math.max(a,Math.min(b,x));
export class Doors{
  constructor(ctx,K){this.ctx=ctx;const M=K.marks,w=ctx.world;this.L=[];this.by={};
    const add=(id,g,o)=>{const d={id,g,k:0,to:0,...o};this.L.push(d);this.by[id]=d;return d;};
    M.doors.forEach((q,i)=>{const g=ctx.grp('qdoor');g.scale.set(1,1.04,1.10);g.position.set(...q.p);g.rotation.y=q.yaw;w.add(g);add('r'+i,[g],{p:q.p,r:1.5,dir:[0,1],len:1.1,who:q.id,half:.52});roomGate(i,q.p);});
    {const g=ctx.grp('cdoor');g.scale.set(1,1.05,1.26);g.position.set(M.cabdoor[0],M.cabdoor[1],M.cabdoor[2]);w.add(g);add('cab',[g],{p:M.cabdoor,hand:true,dir:[0,1],len:1.24,half:.54,to:0});}
    {const p=M.gate,l=ctx.grp('gateL'),r=ctx.grp('gateR');for(const g of[l,r]){g.rotation.y=Math.PI;w.add(g);}add('gate',[l,r],{p,r:5.2,big:true,len:1.8,half:1.8});}
    // коробки для столкновений: у открытой двери уходят под потолок
    this.col=this.L.map(d=>{const c={x:d.p[0],z:d.p[2],hx:d.big?1.8:.06,hz:d.big?.16:.54,c:1,s:0,y0:99,y1:99,r:3,d};d.c=c;return c;});
    P.hooks.d=v=>{if(v!==0&&v!==1)return false;this.set(!!v,true);return true;};if(ctx.LS.get('cabdoor',1)){this.by.cab.to=1;this.by.cab.k=1;}}
  open(id){const d=this.by[id];return d?d.k:1;}
  set(v,quiet){const d=this.by.cab,t=v?1:0;if(d.to===t)return;d.to=t;this.ctx.LS.set('cabdoor',t);this.ctx.Snd.fx('slide',d.p,.8);if(!quiet)pub('d',t);}
  toggle(){this.set(!this.by.cab.to);}
  // people: [[x,y,z],…] все, перед кем двери должны открыться
  update(dt,Z,people){for(const d of this.L){if(!d.hand){let near=false;for(const q of people){if(Math.abs(q[1]-d.p[1])>1.6)continue;const dx=q[0]-d.p[0],dz=q[2]-d.p[2];if(d.big?Math.abs(dx)<4&&Math.abs(dz)<(q[3]||d.r):Math.hypot(dx,dz)<d.r){near=true;break;}}if(near)d.hold=1.1;else d.hold=(d.hold||0)-dt;const t=d.hold>0?1:0;if(t!==d.to){d.to=t;this.ctx.Snd.fx(d.big?'gate':'slide',d.p,d.big?1:.55);}}
      const v=d.big?.95:2.6,o=d.k;d.k=cl(d.k+Math.sign(d.to-d.k)*Math.min(Math.abs(d.to-d.k),dt*v));const e=d.k*d.k*(3-2*d.k);
      if(d.big){d.g[0].position.set(d.p[0]+.975+e*d.len,d.p[1],d.p[2]);d.g[1].position.set(d.p[0]-.975-e*d.len,d.p[1],d.p[2]);for(const g of d.g)g.visible=Z.m||Z.d;}
      else{d.g[0].position.z=d.p[2]+e*d.len;d.g[0].visible=d.hand?Z.k||Z.h:Z.q||Z['q'+d.id[1]];}
      const shut=d.k<(d.big?.55:.6);d.c.y0=shut?d.p[1]:99;d.c.y1=shut?d.p[1]+(d.big?3.7:2.05):99;void o;}}
}
