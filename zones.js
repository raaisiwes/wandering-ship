// Помещения корабля и проёмы между ними. Рисуется только то, что видно сквозь проёмы из точки, где стоит камера.
export const BOUND=[-36,1500,-20,60,-110,470]; // x от/до, y от/до, z от/до: дальше этого никто не бывает
// клуб на метр ниже главного зала. y: его пол; edge: верхняя кромка ступеней за решёткой; foot: где они кончаются; x1: справа от неё остаётся верхняя площадка
// west, east: крыльцо у двери в игровую и у проёма к магазинам [где кончается площадка, где кончаются ступени, z0, z1]
export const LOW={y:-1,edge:5.6,foot:6.95,x0:-12,x1:8.35,west:[-11.05,-9.97,9.05,10.3],east:[10.55,9.47,10.3,12.9]};
// где пол ниже: всё, что за верхней кромкой ступеней и стеной справа от них
export const inClub=(x,z)=>x>-12&&x<11.5&&z>(x<LOW.x1?LOW.edge-.13:8)&&z<18.8;
const SHOP=(x,z)=>{const i=Math.max(0,Math.min(3,Math.floor((x-12.6)/5.4)));return x>34.15?(z<8.8?'m4':z<14.2?'m9':'m8'):z<3.45?'m'+i:z>14.15&&i<3?'m'+(i+5):'m';};
export function zoneOf(x,y,z){
  if(x>900)return't';if(x>300)return z>75?'r':x>412.7&&x<427.2&&z>-4.8&&z<4.8&&y<4.15||x>=427.2&&x<429.5&&z>-1.45&&z<1.45&&y<2.9?'y':'x'; // планета: 'y' база, 'x' снаружи (colony.js), 'r' арена (pit.js)
  if(x<-12.2){if(z>1.1&&(x<-22.75||x<-22.1&&y<3.7))return'a';if(y>3.55&&z<2.87&&(x<-20.3||z>-2.86))return x<-20.3?'u':'e';if(y>3.7&&z>2.8){if(x<-18.15)return'q'+(z<6.9?0:z<10.78?1:z<14.65?2:3);if(x>-16.45){if(z<6.6)return'q4';if(z<10.27)return'q5';if(z>15.16)return'q7';if(z>11.73)return'q6';}return'q';}return y>3.55&&z<0?'k':z<2.62?'s':z>5.9?'g':'c';}
  if(z>19.33&&!(z<19.57&&x>28.7&&x<39.4))return'd';if(x>12.07&&z<-2.7&&y>3.3)return'n';if(x>12.1&&z>-1.7)return SHOP(x,z);
  return z>8.2?'w':'h';}
// ключ куска сетки: помещение и клетка внутри него
export function cellOf(x,y,z,s){const o=zoneOf(x,y,z),big=s>9;
  if(o==='x')return'x|'+(big?Math.floor((x-420)/44+.5)+'_'+Math.floor(z/44+.5):Math.floor((x-420)/22+.5)+'_'+Math.floor(z/22+.5));if(o==='y')return'y|';if(o==='r'){const a=Math.floor((Math.atan2(z-120,x-500)/Math.PI+1)*(big?2:4)),q=Math.hypot(x-500,z-120)<16.9;return'r|'+(q?big?'f':'f'+(a>>1):'o'+a);}if(o==='h')return'h|'+Math.floor((x+12)/s)+'_'+Math.floor((z+8.4)/s);if(o==='g')return'g|'+(big?'':(x<-17?0:1)+'_'+(z<12.5?0:1));
  if(o==='w')return'w|'+(big?(x<-2.4?0:1):(x<-7.2?0:x<-2.4?1:x<4.4?2:3)+'_'+(z<13?0:1)+(y>3.7&&x<-2.35?'u':''));if(o==='m')return'm|'+Math.floor((x-12)/(big?20:9));if(o==='d')return'd|'+Math.floor((x+1)/(big?39:20))+'_'+Math.floor((z-19)/(big?29:19));return o+'|';}
// точки треугольника, по которым видно, в каких он помещениях: углы, а у большого ещё и середина (длинный настил проходит под несколькими комнатами)
export function samples(p,a,b,c,f){a*=3;b*=3;c*=3;f(p[a],p[a+1],p[a+2]);f(p[b],p[b+1],p[b+2]);f(p[c],p[c+1],p[c+2]);const L=Math.max(Math.hypot(p[a]-p[b],p[a+1]-p[b+1],p[a+2]-p[b+2]),Math.hypot(p[c]-p[b],p[c+1]-p[b+1],p[c+2]-p[b+2]),Math.hypot(p[a]-p[c],p[a+1]-p[c+1],p[a+2]-p[c+2]));if(L<2.6)return;const n=Math.min(12,Math.ceil(L/1.6));
  for(let i=0;i<=n;i++)for(let j=0;i+j<=n;j++){const u=i/n,v=j/n,w=1-u-v;f(p[a]*u+p[b]*v+p[c]*w,p[a+1]*u+p[b+1]*v+p[c+1]*w,p[a+2]*u+p[b+2]*v+p[c+2]*w);}}
// проёмы: откуда, куда, коробка [x0,x1,y0,y1,z0,z1], дверь (если закрыта, сквозь неё не видно)
export const GATES=[['h','w',[-11.7,8.5,-1,6,7.7,8.7]],['h','m',[11.8,12.5,0,2.7,4.9,7]],['h','c',[-12.4,-11.8,0,2.9,2.7,5.7]],['h','k',[-12.6,-11.8,3.7,6,-4.85,-3.55],'cab'],
  ['h','s',[-12.75,-11.8,0,2.35,1,2.3]],['w','g',[-12.65,-11.8,0,2.4,9,10.35]],['h','e',[-12.55,-11.8,3.7,6.4,-1.8,2.15]],['e','u',[-20.55,-20.05,3.7,6.1,-1.35,.35]],['h','n',[11.8,13.25,3.7,6.1,-5,-3.2]],['c','a',[-23,-21.8,0,2.7,3.2,5.2]],
  ['c','s',[-19.8,-18.1,0,2.4,2.4,3]],['c','g',[-18,-16,0,2.4,5.5,6.2]],['w','m',[11.3,12.5,0,3.1,10.2,13]],['m','d',[29.3,33.5,0,3.8,18.9,20.1],'gate'],['w','q',[-12.6,-11.8,3.7,6,10.4,11.6]],['x','y',[418.5,424.5,.9,3,-5,-4.55]],['x','y',[429.3,429.7,0,2.25,-.8,.8],'lock']];
for(let i=0;i<10;i++){const e=i%5===4,x=12.6+(i%5)*5.4,z=i<5?3.4:8.8;GATES.push(['m','m'+i,i===8?[33.7,34.7,0,5.4,14.2,19.6]:e?[33.7,34.7,0,5.4,z,z+5.4]:i<4?[x,x+5.4,0,5.4,2.9,3.9]:[x,x+5.4,0,5.4,13.7,14.7]]);}
// двери комнат добавляет doors.js: у каждой своя координата
export const roomGate=(i,p)=>{GATES.push(['q','q'+i,[p[0]-.35,p[0]+.35,p[1],p[1]+2.15,p[2]-.55,p[2]+.55],'r'+i]);index();};
let BY={};function index(){BY={};for(const g of GATES)for(const[a,b]of[[g[0],g[1]],[g[1],g[0]]])(BY[a]=BY[a]||[]).push([b,g[2],g[3]]);}index();
export const ZN={};export const ALL=[...new Set(GATES.flatMap(g=>[g[0],g[1]])),'r','t'];for(let i=0;i<8;i++)ALL.push('q'+i);
const E=new Float64Array(16);
// прямоугольник проёма на экране; null: проём не виден
function rect(b,p,R){const dx=Math.max(b[0]-p.x,0,p.x-b[1]),dy=Math.max(b[2]-p.y,0,p.y-b[3]),dz=Math.max(b[4]-p.z,0,p.z-b[5]);if(dx*dx+dy*dy+dz*dz<.16)return R;
  let x0=9,x1=-9,y0=9,y1=-9,n=0;for(let i=0;i<8;i++){const x=b[i&1],y=b[2+(i>>1&1)],z=b[4+(i>>2)],w=E[3]*x+E[7]*y+E[11]*z+E[15];if(w<.05){n++;continue;}const u=(E[0]*x+E[4]*y+E[8]*z+E[12])/w,v=(E[1]*x+E[5]*y+E[9]*z+E[13])/w;if(u<x0)x0=u;if(u>x1)x1=u;if(v<y0)y0=v;if(v>y1)y1=v;}
  if(n===8)return null;if(n)return R;const r=[Math.max(x0,R[0]),Math.max(y0,R[1]),Math.min(x1,R[2]),Math.min(y1,R[3])];return r[0]<r[2]&&r[1]<r[3]?r:null;}
const FULL=[-1.02,-1.02,1.02,1.02],way=[];
function walk(z,p,R,open,depth){ZN[z]=true;way.push(z);for(const[to,b,door]of BY[z]||[]){if(way.includes(to)||door&&!(open(door)>.004))continue;const r=rect(b,p,R);if(r&&depth<7)walk(to,p,r,open,depth+1);}way.pop();}
// p: где камера, m: матрица «мир в экран» (проекция на вид), open(дверь): насколько открыта 0..1
export function seen(p,m,open){for(const z of ALL)ZN[z]=false;for(let i=0;i<16;i++)E[i]=m[i];walk(zoneOf(p.x,p.y,p.z),p,FULL,open,0);return ZN;}
