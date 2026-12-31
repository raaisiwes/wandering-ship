// Правила машин и рулетки без рисования. Проверяются в Node: tools/casino-test.mjs. Всё на местные «болты», настоящих денег здесь нет.
export const rng=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296;};
export const BETS=[10,25,50];
// ── «Три болта»: 0 семёрка, 1 кот, 2 ракета, 3 планета, 4 болт
export const STRIP=[[0,4,3,2,0,4,3,1,4,2,3,0,4,2,3,1],[3,0,4,2,1,3,4,0,2,3,4,1,2,0,3,4],[4,2,0,3,4,1,3,2,0,4,3,2,1,4,0,3]];
export function pay3(a,b,c){const n=k=>(a===k)+(b===k)+(c===k);if(n(0)===3)return 5;if(n(1)===3)return 20;if(n(2)===3)return 12;if(n(3)===3)return 6;if(n(4)===3)return 5;if(n(1)===2)return 3;if(n(0)===2)return 2;if(n(1)===1)return 1;return 0;}
export function slot3(seed){const r=rng(seed),s=[0,1,2].map(()=>Math.floor(r()*16)),v=s.map((q,i)=>STRIP[i][q]);return{s,v,x:pay3(...v),jack:v.every(q=>q===0)};}
// ── «Туманность»: 5×3, десять линий, 0 дикая, 1 звезда-бонус, дальше по убыванию цены
export const LINES=[[1,1,1,1,1],[0,0,0,0,0],[2,2,2,2,2],[0,1,2,1,0],[2,1,0,1,2],[0,0,1,2,2],[2,2,1,0,0],[1,0,0,0,1],[1,2,2,2,1],[1,0,1,2,1]];
const W5=[3,3,5,7,9,11,13],S5=W5.reduce((a,b)=>a+b),T5=[[0,0,0],[0,0,0],[12,50,200],[8,24,80],[5,12,36],[3,7,18],[2,5,12]];
const pick5=r=>{let q=r()*S5;for(let i=0;i<7;i++)if((q-=W5[i])<0)return i;return 6;};
export function slot5(seed){const r=rng(seed),spins=[];let left=1,free=0,x=0,jack=false;while(left>0&&spins.length<26){left--;const g=[...Array(5)].map(()=>[pick5(r),pick5(r),pick5(r)]);const win=[];let sum=0;LINES.forEach((L,li)=>{let k=-1,n=0;for(;n<5;n++){const s=g[n][L[n]];if(s===1)break;if(s===0)continue;if(k<0)k=s;else if(k!==s)break;}if(k<0&&n>=3)k=2;if(n>=3&&k>1){const p=T5[k][n-3];sum+=p;win.push([li,n,p]);}});
    const sc=g.flat().filter(q=>q===1).length;let add=0;if(sc>=3){add=free?3:sc>3?10:6;left+=add;}if(sc>=6)jack=true;const mul=free?2:1;sum=sum*mul/10;x+=sum;spins.push({g,win,sum,add,free:!!free});free=1;}
  if(!jack&&r()<1/190)jack=true;return{spins,x:Math.round(x*10)/10,jack};}
// ── «Колесо удачи»: секторы [множитель, ширина]
export const WH=[0,2,0,1,0,3,0,1,0,2,0,5,0,1,0,2,0,1,0,2,0,1,0];export const JW=1/170;
export function wheel(seed){const r=rng(seed),u=r();if(u<JW)return{i:-1,x:2,jack:true,f:r()};const q=(u-JW)/(1-JW)*WH.length,i=Math.min(WH.length-1,Math.floor(q));return{i,x:WH[i],jack:false,f:.15+.7*r()};}
// ── «Ракета»: летит, пока не взорвётся; успел забрать, выиграл
export const crash=seed=>Math.min(100,Math.max(1,Math.floor(95/(1-rng(seed)()))/100));export const RATE=.17;export const flight=t=>Math.floor(Math.exp(RATE*t)*100)/100;
// ── «Плинко»
export const PL=[10,4,2,1,.3,.3,1,2,4,10];export function plinko(seed){const r=rng(seed),d=[...Array(9)].map(()=>r()<.5?0:1),i=d.reduce((a,b)=>a+b,0);return{d,i,x:PL[i],jack:i===0||i===9};}
// ── рулетка: европейская, один зеро
export const ORDER=[0,32,15,19,4,21,2,25,17,34,6,27,13,36,11,30,8,23,10,5,24,16,33,1,20,14,31,9,22,18,29,7,28,12,35,3,26];
export const RED=n=>[1,3,5,7,9,12,14,16,18,19,21,23,25,27,30,32,34,36].includes(n);
// ставки: 0..36 число, r b красное чёрное, e o чёт нечет, l h половины, d0..2 дюжины, c0..2 колонки
export function wins(k,n){if(/^\d+$/.test(k))return+k===n?36:0;if(!n)return 0;switch(k){case'r':return RED(n)?2:0;case'b':return RED(n)?0:2;case'e':return n%2?0:2;case'o':return n%2?2:0;case'l':return n<19?2:0;case'h':return n>18?2:0;}const q=+k[1];if(k[0]==='d')return Math.floor((n-1)/12)===q?3:0;if(k[0]==='c')return(n-1)%3===q?3:0;return 0;}
export const BET=/^(\d|[12]\d|3[0-6]|[rbeolh]|[dc][012])$/;
