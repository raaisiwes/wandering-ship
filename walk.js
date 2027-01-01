// Ходьба: круг радиусом 28 см против повёрнутых коробок, наклонная лестница, вертикальная лестница.
// Не зависит от three.js, поэтому проверяется в Node (tools/walk-test.mjs).
import {LOW,inClub} from './zones.js';
export const RAD=.28,TALL=1.72,EYE=1.62,STEP=.36;
export class Walker{
  constructor(K,spawn,extra=[]){this.C=K.col.map(([x,z,hx,hz,q,y0,y1])=>({x,z,hx,hz,c:Math.cos(q),s:Math.sin(q),y0,y1,r:Math.hypot(hx,hz)+RAD})).concat(extra);this.ramps=K.ramps;this.gnd=K.gnd;this.all=K.open;this.lad=K.marks.ladder;
    [this.x,this.y,this.z]=spawn;this.vx=this.vz=this.vy=0;this.ground=true;this.climb=false;this.dist=0;this.landed=0;}
  local(b,x,z){const dx=x-b.x,dz=z-b.z;return[dx*b.c+dz*b.s,-dx*b.s+dz*b.c];}
  // лестница: подъём от a0 до a1, поперёк от b0 до b1; ax: 0 вдоль x, 1 вдоль z
  rampY(r,x,z,m=0){const a=r.ax?z:x,b=r.ax?x:z;if(b<r.b0-m||b>r.b1+m)return null;const t=(a-r.a0)/(r.a1-r.a0);if(t<0||t>1)return null;return r.y0+(r.y1-r.y0)*t;}
  // голый пол без ступеней и крылец: в клубе он на метр ниже
  base(x,z){return inClub(x,z)?LOW.y:0;}
  // пол вместе со ступенями между залом и клубом: ниже него камере нельзя
  groundY(x,z){let g=this.base(x,z);for(const r of this.ramps)if(r.well){const h=this.rampY(r,x,z);if(h!==null&&h>g)g=h;}return g;}
  floor(x,z,y){let g=this.all?this.gnd(x,z):this.base(x,z);if(!this.all&&y<g-.45)g=-9; // под открытым небом (K.open) земля неровная везде
    for(const b of this.C){if(b.y1>y+STEP||b.y1<=g)continue;const[u,v]=this.local(b,x,z);if(Math.abs(u)<b.hx+.1&&Math.abs(v)<b.hz+.1)g=b.y1;}
    for(const r of this.ramps){const h=this.rampY(r,x,z,.05);if(h!==null&&h<=y+STEP+.1&&h>g)g=h;}if(z>19.6&&this.gnd&&!this.all){const h=this.gnd(x,z);if(h>g&&h<=y+STEP+.1)g=h;}return g;}
  under(x,z,y){for(const r of this.ramps){const h=this.rampY(r,x,z,RAD*.6);if(h!==null&&h>y+STEP+.1&&h<y+TALL+.15)return true;}return false;}
  ceil(x,z,y){let c=99;for(const b of this.C){if(b.y0<y+1||b.y0>=c)continue;const[u,v]=this.local(b,x,z);if(Math.abs(u)<b.hx+.1&&Math.abs(v)<b.hz+.1)c=b.y0;}return c;}
  push(){for(let k=0;k<3;k++){let hit=false;for(const b of this.C){if(b.y1<=this.y+STEP||b.y0>=this.y+TALL)continue;const dx=this.x-b.x,dz=this.z-b.z;if(dx*dx+dz*dz>b.r*b.r)continue;
      const[u,v]=this.local(b,this.x,this.z),cu=Math.max(-b.hx,Math.min(b.hx,u)),cv=Math.max(-b.hz,Math.min(b.hz,v));let nu=u-cu,nv=v-cv,d=Math.hypot(nu,nv);if(d>=RAD)continue;hit=true;let k2;
      if(d>1e-5)k2=(RAD-d)/d;else{const eu=b.hx-Math.abs(u),ev=b.hz-Math.abs(v);if(eu<ev){nu=Math.sign(u)||1;nv=0;k2=eu+RAD;}else{nu=0;nv=Math.sign(v)||1;k2=ev+RAD;}}
      this.x+=(nu*b.c-nv*b.s)*k2;this.z+=(nu*b.s+nv*b.c)*k2;}if(!hit)break;}}
  // прошла ли середина игрока за этот шаг сквозь коробку, в которой её до шага не было
  cross(ox,oz){for(const b of this.C){if(b.y1<=this.y+STEP||b.y0>=this.y+TALL)continue;const dx=this.x-b.x,dz=this.z-b.z;if(dx*dx+dz*dz>b.r*b.r+1)continue;const[u,v]=this.local(b,ox,oz);if(Math.abs(u)<b.hx&&Math.abs(v)<b.hz)continue;const[p,q]=this.local(b,this.x,this.z);let a=0,c=1;
      for(const[f,t,h]of[[u,p,b.hx],[v,q,b.hz]]){const d=t-f;if(Math.abs(d)<1e-9){if(Math.abs(f)>=h){a=2;break;}continue;}const i=(-h-f)/d,j=(h-f)/d;a=Math.max(a,Math.min(i,j));c=Math.min(c,Math.max(i,j));}if(a<c-1e-6)return true;}return false;}
  // mx, mz: желаемое направление в мире (длина до 1)
  step(dt,mx,mz,run,jump){const n=Math.max(1,Math.ceil(dt/.016));dt/=n;this.landed=0;for(let i=0;i<n;i++)this.sub(dt,mx,mz,run,jump&&i===0);}
  sub(dt,mx,mz,run,jump){
    const L=this.lad,sp=(run?4.4:2.1)*(this.fast||1);
    if(L){const near=Math.abs(this.z-L.z)<.42&&this.y>-.3&&this.x>L.x-.62&&this.x<L.x+(this.climb?.34:.02)&&this.y<L.y+.1;
      if(near&&(this.climb||(mx>.35&&this.y<L.y-.1)||(this.y>.3&&mx<-.1))){
        if(this.y>=L.y-.03&&mx>.1){this.climb=true;this.y=L.y;this.vy=0;this.x+=mx*sp*dt;this.push();return;}
        if(this.y<=.02&&mx<=.1&&this.climb){this.climb=false;}
        else{this.climb=true;this.vy=0;this.ground=false;this.vx=this.vz=0;const o=this.y;this.y=Math.max(0,Math.min(L.y+.02,this.y+Math.max(-1,Math.min(1,mx*1.3))*1.9*dt));this.x+=(L.x-.34-this.x)*Math.min(1,dt*10);this.z+=(L.z-this.z)*Math.min(1,dt*6);this.dist+=Math.abs(this.y-o)*1.4;return;}
      }else if(this.climb)this.climb=false;}
    const a=Math.min(1,dt*(this.ground?12:this.airk||3));if(this.drive){this.vx=this.drive[0];this.vz=this.drive[1];}else{this.vx+=(mx*sp-this.vx)*a;this.vz+=(mz*sp-this.vz)*a;} // drive: рывок, кувырок или подкат в бою ведёт сам (moves.js)
    if(jump&&this.ground){this.vy=3.5*(this.light?1.05:1);this.ground=false;this.jumped=1;}
    const ox=this.x,oz=this.z;let nx=ox+this.vx*dt,nz=oz+this.vz*dt;
    if(this.under(nx,nz,this.y)&&!this.under(ox,oz,this.y)){if(!this.under(nx,oz,this.y))nz=oz;else if(!this.under(ox,nz,this.y))nx=ox;else{nx=ox;nz=oz;}}
    for(const r of this.ramps){const h=this.rampY(r,ox,oz,.05);if(h!==null&&Math.abs(h-this.y)<.7&&h>(r.y0<0?r.y0:0)+.35&&!r.well){const l=v=>Math.max(r.b0+RAD*.75,Math.min(r.b1-RAD*.75,v));if(r.ax)nx=l(nx);else nz=l(nz);}}
    if(this.all){const o=this.all,d=Math.hypot(nx-o[0],nz-o[1]);if(d>o[2]){nx=o[0]+(nx-o[0])*o[2]/d;nz=o[1]+(nz-o[1])*o[2]/d;this.edge=1;}}
    if(this.gnd&&(nz>19.6||this.all)){const G=this.gnd,m=this.y+STEP;if(G(nx,nz)>m){if(G(nx,oz)<=m)nz=oz;else if(G(ox,nz)<=m)nx=ox;else{nx=ox;nz=oz;}}} // на бортик трамплина с пола не шагнуть
    this.x=nx;this.z=nz;this.push();if(this.cross(ox,oz)){this.x=ox;this.z=oz;this.vx=this.vz=0;} // зажало между двумя вещами: сквозь стену не выталкиваем
    this.dist+=this.ground?Math.hypot(this.x-ox,this.z-oz):0;
    const g=this.floor(this.x,this.z,this.y);
    if(this.ground){if(this.y-g<=STEP+.02){const d=g-this.y;this.y+=Math.abs(d)<.004?d:d*Math.min(1,dt*18);}else{this.ground=false;this.vy=0;}}
    if(!this.ground){this.vy-=(this.light?3.4:11)*dt;this.y+=this.vy*dt;if(this.vy>0){const c=this.ceil(this.x,this.z,this.y);if(this.y+TALL>c){this.y=c-TALL;this.vy=0;}}if(this.y<=g&&this.vy<=0){this.landed=Math.max(this.landed,-this.vy);this.y=g;this.vy=0;this.ground=true;}}
  }
}
