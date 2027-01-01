// Где можно пройти: сетка по полу всех помещений и путь по ней. Не зависит от three.js, поэтому проверяется в Node.
import {Walker} from './walk.js';import {LOW} from './zones.js';
const S=.32,NX=512,H=4; // шаг сетки, ширина ключа, этажей в одной клетке
export class Nav{
  // seed: точки, откуда растёт сетка; ban(x,y,z): куда жителям нельзя; box: границы
  constructor(K,seed,ban=()=>false,box=[-23,60,-9,20]){this.K=K;this.ban=ban;this.box=box;this.w=new Walker(K,[0,0,0]);this.x0=box[0];this.z0=box[2];this.nx=Math.ceil((box[1]-box[0])/S);this.nz=Math.ceil((box[3]-box[2])/S);
    this.cell=new Map();this.N=[];this.ready=false;this.memo=new Map();
    // колайдеры по клеткам 2 м, чтобы не перебирать все
    this.hash=new Map();for(const b of this.w.C){const r=b.r+.1;for(let i=Math.floor((b.x-r)/2);i<=Math.floor((b.x+r)/2);i++)for(let j=Math.floor((b.z-r)/2);j<=Math.floor((b.z+r)/2);j++){const k=i*1000+j;let a=this.hash.get(k);if(!a)this.hash.set(k,a=[]);a.push(b);}}
    this.all=this.w.C;this.q=[];for(const p of seed){const n=this.add(p[0],p[1],p[2]);if(n)this.q.push(n);}}
  near(x,z){return this.hash.get(Math.floor(x/2)*1000+Math.floor(z/2))||[];}
  free(x,y,z,R=.21){for(const b of this.near(x,z)){if(b.y1<=y+.36||b.y0>=y+1.75)continue;const dx=x-b.x,dz=z-b.z,u=dx*b.c+dz*b.s,v=-dx*b.s+dz*b.c,du=Math.max(0,Math.abs(u)-b.hx),dv=Math.max(0,Math.abs(v)-b.hz);if(du*du+dv*dv<R*R)return false;}return true;}
  add(x,y,z){const i=Math.round((x-this.x0)/S),j=Math.round((z-this.z0)/S);if(i<0||j<0||i>=this.nx||j>=this.nz)return null;const cx=this.x0+i*S,cz=this.z0+j*S;this.w.C=this.near(cx,cz);const g=this.w.floor(cx,cz,y);this.w.C=this.all;if(g<LOW.y-.1||Math.abs(g-y)>.27)return null;
    const k=i+j*NX;let a=this.cell.get(k);if(a)for(const n of a)if(Math.abs(n.y-g)<.5)return n.v||!n.ok?null:n;const wide=this.free(cx,g,cz),ok=(wide||this.free(cx,g,cz,.08))&&!this.w.under(cx,cz,g)&&!this.ban(cx,g,cz),n={i,j,x:cx,y:g,z:cz,v:0,ok,t:wide?0:5,w:0,id:this.N.length};if(!a)this.cell.set(k,a=[]);if(a.length<H)a.push(n);this.N.push(n);return ok?n:null;}
  at(i,j,y){const a=this.cell.get(i+j*NX);if(a)for(const n of a)if(n.ok&&Math.abs(n.y-y)<.5)return n;return null;}
  // растит сетку не дольше ms за раз; true, когда готова
  grow(ms=4,clock=()=>performance.now()){if(this.ready)return true;const t=clock();while(this.q.length){const n=this.q.pop();if(n.v)continue;n.v=1;for(const[a,b]of[[1,0],[-1,0],[0,1],[0,-1]]){const m=this.add(n.x+a*S,n.y,n.z+b*S);if(m&&!m.v)this.q.push(m);}if((this.N.length&15)===0&&clock()-t>ms)return false;}
    // у стен идти дороже: путь держится середины прохода
    for(const n of this.N){if(!n.ok)continue;let c=0;for(let a=-1;a<2;a++)for(let b=-1;b<2;b++)if((a||b)&&!this.at(n.i+a,n.j+b,n.y))c++;n.w=c*.22+n.t;for(const a of this.avoid||[])if(n.y<.3&&n.x>a[0]&&n.x<a[1]&&n.z>a[2]&&n.z<a[3])n.w+=a[4];}
    this.ready=true;return true;}
  // ближайшая проходимая клетка
  closest(x,y,z,r=1.6){let b=null,bd=r*r;const R=Math.ceil(r/S),i=Math.round((x-this.x0)/S),j=Math.round((z-this.z0)/S);for(let a=-R;a<=R;a++)for(let c=-R;c<=R;c++){const n=this.at(i+a,j+c,y);if(n&&n.v){const d=(n.x-x)**2+(n.z-z)**2;if(d<bd){bd=d;b=n;}}}return b;}
  clear(a,b){const d=Math.hypot(b.x-a.x,b.z-a.z),n=Math.ceil(d/.16);if(d<.01)return true;let y=a.y;for(let i=1;i<=n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n,c=this.at(Math.round((x-this.x0)/S),Math.round((z-this.z0)/S),y);if(!c||c.w>1.2||Math.abs(c.y-(a.y+(b.y-a.y)*i/n))>.10)return false;y=c.y;}return true;}
  // путь: [[x,y,z],…] вместе с длиной; null, если не дойти
  path(A,B){const key=[...A,...B].map(v=>v.toFixed(2)).join();if(this.memo.has(key))return this.memo.get(key);const a=this.closest(...A),b=this.closest(...B);let out=null;if(a&&b){const g=new Float32Array(this.N.length).fill(1e9),from=new Int32Array(this.N.length).fill(-1),done=new Uint8Array(this.N.length),hq=[],h=n=>Math.hypot(n.x-b.x,n.z-b.z)+Math.abs(n.y-b.y)*2.2;
      const push=(f,n)=>{let i=hq.length;hq.push([f,n]);while(i){const p=(i-1)>>1;if(hq[p][0]<=hq[i][0])break;[hq[p],hq[i]]=[hq[i],hq[p]];i=p;}},pop=()=>{const r=hq[0],l=hq.pop();if(hq.length){hq[0]=l;let i=0;for(;;){let c=i*2+1;if(c>=hq.length)break;if(c+1<hq.length&&hq[c+1][0]<hq[c][0])c++;if(hq[i][0]<=hq[c][0])break;[hq[c],hq[i]]=[hq[i],hq[c]];i=c;}}return r[1];};
      g[a.id]=0;push(h(a),a);let ok=false;while(hq.length){const n=pop();if(done[n.id])continue;done[n.id]=1;if(n===b){ok=true;break;}for(let p=-1;p<2;p++)for(let q=-1;q<2;q++){if(!p&&!q)continue;const m=this.at(n.i+p,n.j+q,n.y);if(!m||done[m.id])continue;if(p&&q&&(!this.at(n.i+p,n.j,n.y)||!this.at(n.i,n.j+q,n.y)))continue;const c=g[n.id]+S*(p&&q?1.414:1)*(1+m.w)+Math.abs(m.y-n.y)*.5;if(c<g[m.id]){g[m.id]=c;from[m.id]=n.id;push(c+h(m),m);}}}
      if(ok){const L=[];for(let k=b.id;k>=0;k=from[k])L.push(this.N[k]);L.reverse();const P=[L[0]];let i=0;while(i<L.length-1){let j=Math.min(L.length-1,i+26);while(j>i+1&&!this.clear(L[i],L[j]))j--;P.push(L[j]);i=j;}
        // углы срезаются дугой
        const Q=[];P.forEach((p,k)=>{const o=[p.x,p.y,p.z];if(k&&k<P.length-1){const u=P[k-1],v=P[k+1],d1=Math.hypot(p.x-u.x,p.z-u.z),d2=Math.hypot(v.x-p.x,v.z-p.z),r=Math.min(.34,d1*.45,d2*.45);if(r>.08){const s=[p.x+(u.x-p.x)/d1*r,p.y+(u.y-p.y)/d1*r,p.z+(u.z-p.z)/d1*r],e=[p.x+(v.x-p.x)/d2*r,p.y+(v.y-p.y)/d2*r,p.z+(v.z-p.z)/d2*r];Q.push(s,[(s[0]+e[0]+2*o[0])/4,(s[1]+e[1]+2*o[1])/4,(s[2]+e[2]+2*o[2])/4],e);return;}}Q.push(o);});
        const D=[0];for(let k=1;k<Q.length;k++)D.push(D[k-1]+Math.hypot(Q[k][0]-Q[k-1][0],Q[k][1]-Q[k-1][1],Q[k][2]-Q[k-1][2]));out={p:Q,d:D,len:D[D.length-1]};}}
    if(this.memo.size>400)this.memo.clear();this.memo.set(key,out);return out;}
}
// точка на пути через s метров: [x,y,z,куда идёт]
export function along(P,s,o=[0,0,0,0]){const{p,d}=P;if(p.length<2){o[0]=p[0][0];o[1]=p[0][1];o[2]=p[0][2];return o;}s=Math.max(0,Math.min(P.len,s));let i=1;while(i<d.length-1&&d[i]<s)i++;const a=p[i-1],b=p[i],k=(s-d[i-1])/Math.max(1e-6,d[i]-d[i-1]);o[0]=a[0]+(b[0]-a[0])*k;o[1]=a[1]+(b[1]-a[1])*k;o[2]=a[2]+(b[2]-a[2])*k;o[3]=Math.atan2(-(b[0]-a[0]),-(b[2]-a[2]));return o;}
