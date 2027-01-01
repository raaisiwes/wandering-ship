// Трасса «Каньон» под открытым небом, на другой планете: плато, спуск, прыжок через лаву, волны, рёбра древнего зверя, подъём серпантином, кристальная пещера, мост с качающимися шарами.
// Без three.js: дорога, стены, рельеф под колёсами, ускорители и шары нужны и физике, и проверке. Картинку строит canyonview.js.
import {Track} from './track.js';
const PI=Math.PI,cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,sm=(a,b,x)=>{const t=cl((x-a)/(b-a));return t*t*(3-2*t);};
export const CX=1000,ZONE={x0:CX,x1:CX+480,z0:0,z1:460};
export const inCanyon=x=>x>900;
// полукруг разворота: середина, радиус, от какого угла и куда, высоты в начале и в конце
const arc=(x,z,R,a0,a1,y0,y1)=>[0,1,2,3,4].map(i=>{const a=(a0+(a1-a0)*i/4)*PI/180;return[x+Math.cos(a)*R,z+Math.sin(a)*R,y0+(y1-y0)*i/4];});
const P=[[105,60,24],[150,60,24],[195,60,24],[235,60,24],[276,61,24],[320,66,23.4],[362,82,21],[396,112,17],[414,150,12.5],[418,188,9.2],[418,222,8],[418,262,5.2],[418,296,3.2],[418,330,2.4],[427,358,2.2],[438,384,2.2],[430,410,2.2],[404,422,2.4],[374,414,2.6],[346,402,2.8],[314,399,2.8],[284,405,2.6],[250,409,2.6],[215,409,2.6],[178,407,3],...arc(140,351,54,90,270,3.6,9),[178,297,10.4],[222,297,12.2],...arc(268,271.5,25.5,90,-90,13.8,17),[225,246,18.2],[180,246,19.4],...arc(126,221,25,90,270,21,23.2),[165,196,23.8],[205,196,24],[240,195,24],...arc(272,156.5,38.5,90,-90,24,25.2),[235,118,25.4],[195,118,25.4],[155,118,25.4],[112,118,25.2],...arc(72,89,29,90,270,24.8,24)];
export const TR=new Track({hg:{...ZONE,h:90},road:13,lx:CX+128,cp:P.map(p=>[p[0]+CX,p[1],p[2]]),smooth:90,rd:27,bw:15,bank:(x,z,k)=>cl(k*6.2,-.27,.27)});
export const{LEN,HW,SH,at,near}=TR,sAt=(x,z)=>near(CX+x,z,true).s;
// ── места на круге ──
export const S={lip:sAt(418,234),land:sAt(418,254),who0:sAt(330,400),who1:sAt(243,409),rib0:sAt(222,409),rib1:sAt(126,404),cave0:sAt(166,196),cave1:sAt(302,172),br0:sAt(236,118),br1:sAt(128,118)};
export const LAVA=-6.2; // высота лавы в разломе
const btw=(s,a,b)=>s>=a&&s<=b,wrap=s=>((s%LEN)+LEN)%LEN;
// стены коридора: насколько далеко от середины дороги стоит скала или ограждение. Сторона q: -1 слева, 1 справа
export const wallK=(s,q)=>{let w=HW+3.1;const g=(a,b,v)=>{const f=sm(a-16,a+6,s)*(1-sm(b-6,b+16,s));w+=(v-w)*f;};g(S.land+30,S.who1-10,HW+7);g(S.rib0-6,S.rib1+4,HW+1.5);g(S.cave0-4,S.cave1+2,HW+2.1);g(S.br0,S.br1,HW+.9);return w;};
// добавки к высоте дороги: трамплин перед лавой, волны в долине, горб после серпантина
const rise=s=>{let h=0;const d=s-(S.lip-20);if(d>0&&s<S.lip+.01){const u=d/20;h+=1.5*u*u;}if(s>S.who0&&s<S.who1){const e=Math.min(1,(s-S.who0)/5,(S.who1-s)/5);h+=.30*(.5-.5*Math.cos((s-S.who0)*PI*2/11))*e;}return h;};
export const inGap=s=>s>S.lip&&s<S.land;
// высота в точке дороги: s вдоль, k поперёк. За стеной всё равно что: туда не попасть; в разломе лава
export function surf(s,k){s=wrap(s);if(inGap(s))return LAVA-3;const a=at(s),b=a.b,q=cl(k,-SH,SH);let h=a.y+Math.abs(b)*(b>0?SH-q:SH+q)+rise(s);const o=Math.abs(k)-SH;if(o>0)h+=o*.10;return h;}
export function cground(x,z){const o=near(x,z);return o?surf(o.s,o.k):-30;}
// ускорители: [s, поперёк, полширины, полдлины]
export const PADS=[[S.lip-58,0,2.9,4],[sAt(190,60),-3,2,3],[sAt(132,404),0,2.2,3],[sAt(190,297),2.6,2,3],[sAt(205,246),-2.6,2,3],[S.br1+18,0,2.2,3]];
export const padAt=(x,z)=>{const o=near(x,z);if(!o)return-1;for(let i=0;i<PADS.length;i++){const p=PADS[i];if(Math.abs(o.s-p[0])<p[3]&&Math.abs(o.k-p[1])<p[2])return i;}return-1;};
// качающиеся шары на мосту: висят над дорогой, ходят поперёк. t: общие для всех секунды
const B0=(S.br0+S.br1)/2;export const BALLS=[-34,-12,12,34].map((d,i)=>({s:B0+d,L:10.5,A:.72,w:PI*2/4.4,ph:i*1.35,r:1.5}));
export const ballAt=(b,t,o={})=>{const a=at(b.s),q=b.A*Math.sin(t*b.w+b.ph),dq=b.A*b.w*Math.cos(t*b.w+b.ph),k=Math.sin(q)*b.L,y=a.y+b.L+1.75-Math.cos(q)*b.L,v=dq*b.L;o.x=a.x-a.tz*k;o.z=a.z+a.tx*k;o.y=y;o.q=q;o.vx=-a.tz*v*Math.cos(q);o.vz=a.tx*v*Math.cos(q);o.r=b.r;return o;};
export const clock=()=>Date.now()/1000%1e7;
// болты на дороге: змейкой и в прыжке. [s,k,поверх дороги]
export const BOLTS=[];{const row=(s0,n,st,f,h=0)=>{for(let i=0;i<n;i++)BOLTS.push([wrap(s0+i*st),f(i),h]);};row(sAt(230,60),6,5,i=>3*Math.sin(i*1.1));row(S.lip+3,4,5,()=>0,3.6);row(sAt(437,376),7,5,i=>3-i);row(S.rib0+8,7,8,i=>i%2?2:-2);row(sAt(240,297),5,5,i=>-2+i);row(S.cave0+20,8,8,i=>2.6*Math.sin(i*.9));row(sAt(74,112),5,5,()=>-2.5);}
