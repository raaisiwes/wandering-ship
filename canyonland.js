// Каньон: рельеф и стены вокруг дороги. Только числа, без three.js: вершины, затенение в складках и свет от лавы и кристаллов.
import {TR,S,LAVA,CX,surf,wallK,inGap,sAt} from './canyon.js';
const{N,STEP,LEN,PX,PZ,TX,TZ,PY,KV,HW,SH}=TR,PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);},mix=(a,b,t)=>a+(b-a)*t;
const h2=(i,j)=>{let h=(i*374761393+j*668265263)|0;h=Math.imul(h^h>>>13,1274126177);return((h^h>>>16)>>>0)/4294967296;};
export const n2=(x,z)=>{const i=Math.floor(x),j=Math.floor(z),f=x-i,g=z-j,u=f*f*(3-2*f),v=g*g*(3-2*g);return mix(mix(h2(i,j),h2(i+1,j),u),mix(h2(i,j+1),h2(i+1,j+1),u),v);};
export const fb=(x,z)=>.55*n2(x,z)+.28*n2(x*2.03+7,z*2.03+3)+.17*n2(x*4.1+1,z*4.1+9);
// ближайшая точка дороги на любом расстоянии
export function nr(x,z){let b=0,d=1e12;for(let i=0;i<N;i+=6){const a=PX[i]-x,c=PZ[i]-z,q=a*a+c*c;if(q<d){d=q;b=i;}}for(let j=b-6,e=b+6;j<=e;j++){const i=(j+N)%N,a=PX[i]-x,c=PZ[i]-z,q=a*a+c*c;if(q<d){d=q;b=i;}}return{i:b,s:b*STEP,d:Math.sqrt(d),q:(z-PZ[b])*TX[b]-(x-PX[b])*TZ[b]>=0?1:-1};}
// насколько край каньона выше дороги: [s, слева, справа]. Минус: обрыв вниз и ограждение
const RIM=[[0,-15,5],[sAt(238,60),-15,5],[sAt(292,62),8,6],[sAt(370,86),13,9],[S.lip-30,15,14],[S.land+40,15,13],[sAt(418,322),16,11],[sAt(437,384),18,11],[sAt(404,421),17,9],[S.who0,14,8],[S.who1,13,8],[S.rib0,9,8],[S.rib1,10,8],[sAt(87,351),15,6],[sAt(150,298),6,5],[sAt(176,297),5,-5],[sAt(238,297),5,-5],[sAt(293,271),4,12],[sAt(240,246),-4,11],[sAt(176,246),-4,11],[sAt(101,221),13,5],[S.cave0-16,12,9],[S.cave0-4,15,15],[S.cave1+4,15,15],[S.cave1+18,12,8],[S.br0-5,8,6],[S.br0+4,-26,-26],[S.br1-4,-26,-26],[S.br1+6,8,6],[sAt(43,89),12,5],[sAt(98,60),8,5],[sAt(116,60),-15,5]].sort((a,b)=>a[0]-b[0]);
export function rim(s,q){s=((s%LEN)+LEN)%LEN;let i=RIM.length-1;while(i>0&&RIM[i][0]>s)i--;const a=RIM[i],n=i+1<RIM.length,b=n?RIM[i+1]:RIM[0],e=n?b[0]:LEN+b[0],t=sm(0,1,(s-a[0])/Math.max(.01,e-a[0]));return mix(a[q>0?2:1],b[q>0?2:1],t);}
const AV=[];for(let i=0;i<N;i+=18)AV.push([PX[i],PZ[i],PY[i]]);
const inCave=(s,e)=>s>S.cave0+e&&s<S.cave1-e,onBr=(s,e)=>s>S.br0+e&&s<S.br1-e;
// земля вне дороги. sink: под самой дорогой провалить вниз, её рисует отдельная лента
export function land(x,z,sink){const o=nr(x,z),wk=wallK(o.s,o.q),ry=PY[o.i],rm=ry+rim(o.s,o.q);let a=0,b=0;for(const[u,v,y]of AV){const q=(u-x)**2+(v-z)**2+60,w=1/(q*q);a+=w*y;b+=w;}
  const far=mix(a/b,5,sm(60,230,o.d)),r=fb(x/88+3,z/88),g=sm(wk+12,wk+46,o.d);let h=mix(rm,far+g*(9*sm(.50,.535,r)+10*sm(.60,.635,r)+8*(fb(x/30,z/30)-.5)),sm(wk+9,wk+25,o.d))+1.5*(fb(x/8,z/8)-.5);
  {const t=cl(x,CX+143,CX+224),d=Math.hypot(x-t,z-118)+9*(fb(x/17,z/17)-.5);h=mix(-5+3*n2(x/9,z/9),h,sm(14,25,d));} // пропасть под мостом
  if(sink&&o.d<wk+4.6&&!inCave(o.s,7)){const y=(inGap(o.s)?LAVA-2:ry)-4;if(h>y)h=y;o.sunk=true;}o.h=h;o.wk=wk;return o;}
// огни, которые красят камень: кристаллы в пещере и лава
export const CRYS=[];{const C=[[.10,.85,.75],[1,.22,.55],[.50,.28,1]];let k=0;for(let s=S.cave0+9;s<S.cave1-5;s+=7.4){const q=k%2?1:-1,a=TR.at(s),hi=k%3===2,w=wallK(s,q)+(hi?-5:-.2),y=a.y+(hi?8.2:1.2+2.2*h2(k,5));CRYS.push({x:a.x-a.tz*q*w,z:a.z+a.tx*q*w,y,q,hi,s,c:C[k%3],R:8.5,k:k++});}}
const LV=[S.lip+4,S.lip+10,S.land-4].map(s=>{const a=TR.at(s);return{x:a.x,z:a.z,y:LAVA+1.5,c:[1.5,.40,.06],R:8};});
const LT=[...CRYS.map(c=>({...c,c:c.c.map(v=>v*1.25)})),...LV];
export const ext=(x,y,z)=>{let r=0,g=0,b=0;for(const l of LT){const d=(x-l.x)**2+(y-l.y)**2+(z-l.z)**2,w=1/(1+d/(l.R*l.R));if(w<.03)continue;const v=w*w;r+=l.c[0]*v;g+=l.c[1]*v;b+=l.c[2]*v;}return[r,g,b];};
// сетка в общий буфер; куски по индексам, чтобы не рисовать то, что за спиной
class Buf{constructor(){this.p=[];this.a=[];this.e=[];this.t=[];this.ch=[];}
  grid(nu,nv,fn,flip,per=1e9,skip){const b=this.p.length/3,W=nu+1;for(let j=0;j<=nv;j++)for(let i=0;i<=nu;i++){const q=fn(i,j);this.p.push(q[0],q[1],q[2]);this.a.push(q[3]);if(q.length>4)this.t.push(q[4],q[5],q[6]);this.e.push(...ext(q[0],q[1],q[2]));}
    for(let c=0;c<nu;c+=per){const ix=[];for(let j=0;j<nv;j++)for(let i=c;i<Math.min(nu,c+per);i++){if(skip&&skip(i,j))continue;const k=b+j*W+i;flip?ix.push(k,k+W,k+1,k+1,k+W,k+W+1):ix.push(k,k+1,k+W,k+1,k+W+1,k+W);}if(ix.length)this.ch.push(ix);}}}
const fr=(s,k,y)=>{const a=TR.at(((s%LEN)+LEN)%LEN);return[a.x-a.tz*k,y,a.z+a.tx*k,a.y];};
export function build(low){const R=new Buf(),D=new Buf();
  // ── рельеф: в середине ровная сетка, дальше клетки растут до горизонта ──
  const ax=(a,b,st)=>{const o=[];for(let x=a;x<=b+.01;x+=st)o.push(x);let d=st,l=a,r=b;while(a-l<760){d*=1.28;l-=d;r+=d;o.unshift(l);o.push(r);}return o;},st=low?7:5,X=ax(CX-30,CX+510,st),Z=ax(-35,495,st),V=[];
  for(let j=0;j<Z.length;j++)for(let i=0;i<X.length;i++){const jx=(h2(i,j)-.5)*st*.5,jz=(h2(j+99,i)-.5)*st*.5,x=X[i]+jx,z=Z[j]+jz,o=land(x,z,true);V.push([x,o.h,z,1,o]);}
  const nx=X.length;{const A=(i,j)=>V[cl(j,0,Z.length-1)*nx+cl(i,0,nx-1)][1],q=V.map((v,k)=>{const i=k%nx,j=(k-i)/nx;let m=0;for(const[a,b]of[[3,0],[-3,0],[0,3],[0,-3],[2,2],[-2,2],[2,-2],[-2,-2]])m+=cl((A(i+a,j+b)-v[1])/16);return 1-.62*m/8;});V.forEach((v,k)=>{v[3]=q[k];});}
  const hole=(i,j)=>{const q=[V[j*nx+i],V[j*nx+i+1],V[j*nx+nx+i],V[j*nx+nx+i+1]].map(v=>v[4]),n=q.filter(o=>o.sunk).length;return n===4?!q.some(o=>onBr(o.s,-20)):n>0&&q.some(o=>o.d<o.wk+5&&!o.sunk&&inCave(o.s,0));};
  const sx=Math.ceil((nx-1)/4);for(let c=0;c<nx-1;c+=sx)R.grid(Math.min(sx,nx-1-c),Z.length-1,(i,j)=>V[j*nx+c+i].slice(0,4),true,1e9,(i,j)=>hole(c+i,j));
  // ── стены и обрывы вдоль дороги ──
  const ds=low?3:2,seg=(a,b,q)=>{const n=Math.round((b-a)/ds);R.grid(n,10,(i,j)=>{const s=a+(b-a)*i/n,w=wallK(s,q),c=TR.at(((s%LEN)+LEN)%LEN),gp=inGap(((s%LEN)+LEN)%LEN),y0=gp?LAVA-1.5:surf(s,q*w)-.6,yT=c.y+rim(s,q)+1.2*(fb(s/11,q*9)-.5),h=yT-y0,H=Math.abs(h),f=Math.min(1,j/8),kv=c.k??TR.KV[Math.round(s/STEP)%N],lim=kv*q>.004?.86/Math.abs(kv):1e9;
      let o=h>1?H*(.07*f+.13*f*f)+1.5*Math.floor(f*3.01)/3*cl(H/8)+1.7*n2(s/6+q*40,j*.9)*sm(0,.3,f):1.1*f+.16*H*f+1.9*n2(s/6+q*40,j*.9)*f,y=y0+h*f,ao=h>1?.42+.58*Math.pow(f,.8):1-.45*f;
      if(j>0&&j<8)y+=.7*(n2(s/5,j*3+q)-.5);let k=w+o;if(j>=9)k=Math.max(k+(j===9?2.4:5.2),j===9?0:w+11.5);k=Math.min(k,lim);const p=fr(s,q*k,y);if(j>=9){const l=land(p[0],p[2]);p[1]=j===9?Math.max(h>1?yT-.2:-99,l.h)+.35:l.h-1.6;ao=1;}return[p[0],p[1],p[2],ao];},q>0,Math.round(70/ds));};
  for(const q of[-1,1]){seg(0,S.lip,q);seg(S.lip,S.land,q);seg(S.land,S.cave0+3,q);seg(S.cave1-3,S.br0+5,q);seg(S.br1-5,LEN,q);}
  // ── устои моста, край трамплина и берег за лавой ──
  const cap=(s,dir,y1)=>{const w=Math.max(wallK(s,-1),wallK(s,1))+3;R.grid(10,6,(i,j)=>{const k=-w+2*w*i/10,y0=surf(s,cl(k,-SH,SH))-.02,f=j/6,b=(j?1.2*n2(i*1.3,j*1.1+s)*f+.8*f:0)*dir,p=fr(s+b,k,mix(y0,y1,f));return[p[0],p[1],p[2],1-.5*f];},dir<0);};
  cap(S.lip,1,LAVA-3);cap(S.land,-1,LAVA-3);cap(S.br0+5,1,-9);cap(S.br1-5,-1,-9);
  // ── пещера: свод и порталы ──
  {const a=S.cave0,b=S.cave1,n=Math.round((b-a)/ds),J=14,arch=(s,j,g=0)=>{const t=PI*j/J,q=Math.cos(t)>0?-1:1,w=wallK(s,q)+.5,no=n2(s/5+j*7,j*.8);return[-Math.cos(t)*(w+g+1.5*no*Math.sin(t)),Math.pow(Math.sin(t),.72)*(9.0+g+1.6*no)-.5];};
    R.grid(n,J,(i,j)=>{const s=a+(b-a)*i/n,[k,y]=arch(s,j),p=fr(s,k,0);return[p[0],p[3]+y,p[2],.16+.14*n2(s/3,j)];},false,Math.round(70/ds));
    for(const[s,d]of[[a,1],[b,-1]])R.grid(J,5,(j,r)=>{const t=PI*j/J,[k0,y0]=arch(s,j),W=wallK(s,1)+12.5,no=n2(j*.9,r*1.7+s),f=[0,.34,.7,1,1,1][r],k=mix(k0,-Math.cos(t)*W,f),y=mix(y0,Math.pow(Math.sin(t),.6)*17.5-1,f)+(r>0&&r<4?1.2*(no-.5):0),l=[0,-1.2,-.7,.6,8,16][r]*d+(r&&r<4?-.9*no*d:0),p=fr(s+l,k,0);return[p[0],r>3?Math.max(p[3]+y-(r-3)*.5,r===5?-99:land(p[0],p[2]).h+.3):p[3]+y,p[2],r<1?.5:r<2?.75:1];},d<0);}
  // ── природные арки над дорогой ──
  for(const[s0,H0,w0,sd]of[[sAt(330,68),13,3.4,1],[sAt(419,340),14,4.2,5]]){const J=18,M=10;R.grid(J,M,(j,m)=>{const t=PI*j/J,W=wallK(s0,1)+5,r=w0*(1+.35*Math.abs(Math.cos(t)))*(.78+.5*n2(j*.7+sd,m%M*.9)),u=2*PI*(m%M)/M,k=-Math.cos(t)*(W+Math.cos(u)*r),y=Math.sin(t)*(H0+Math.cos(u)*r)-2,p=fr(s0+Math.sin(u)*r*1.15,k,0);return[p[0],p[3]+y,p[2],.62+.38*sm(-1,.6,Math.cos(u))];},false);}
  // ── дорога ──
  const road=(a,b)=>{const n=Math.round((b-a)/(low?1.5:1));D.grid(n,10,(i,j)=>{const s=a+(b-a)*i/n,wl=wallK(s,-1),wr=wallK(s,1),k=[-wl-.9,-SH-.7,-SH,-HW,-HW/2,0,HW/2,HW,SH,SH+.7,wr+.9][j],p=fr(s,k,surf(cl(s,a+.001,b-.001),k)),q=k<0?-1:1,w=k<0?wl:wr,cv=inCave(s,0),ro=cv?6:rim(s,q),ao=mix(1,.55+.45*sm(-1,4.5,w-Math.abs(k)),sm(1,6,ro))*(cv?.34:1),kv=TR.KV[Math.round(((s%LEN)+LEN)%LEN/STEP)%N];return[p[0],p[1],p[2],ao,s,k,cv?-1:kv*q<-.012?1:0];},true,Math.round(70/(low?1.5:1)));};
  road(0,S.lip);road(S.land,LEN);
  const f=a=>new Float32Array(a),out=(b,t)=>({p:f(b.p),a:f(b.a),e:f(b.e),...(t?{t:f(b.t)}:{}),ch:b.ch.map(i=>new Uint32Array(i))});return{rock:out(R),road:out(D,true)};}
