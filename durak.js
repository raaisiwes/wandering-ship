// Подкидной дурак на 2-4 игрока, 36 карт. Чистые правила: проверяются в Node (tools/games-test.mjs).
// Карта: масть*9+достоинство (0 шестёрка … 8 туз). Масти: 0 пики, 1 трефы, 2 бубны, 3 червы.
export const SUIT='♠♣♦♥',RANK=['6','7','8','9','10','В','Д','К','Т'];
export const su=c=>Math.floor(c/9),rk=c=>c%9;
export const beats=(a,b,t)=>su(a)===su(b)?rk(a)>rk(b):su(a)===t; // a бьёт b при козыре t
const shuffle=(a,r)=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
// s: d колода (последняя карта сверху, первая лежит козырем), h руки, t пары [атака, защита|-1], k козырь, a ходит, f отбивается, p кто спасовал, take берёт, ph 'play'|'over', loser
export function deal(names,rnd=Math.random,first=-1){
  const d=shuffle([...Array(36).keys()],rnd),n=names.length,h=names.map(()=>d.splice(-6));const k=su(d[0]);
  let a=first;if(a<0){let b=99;h.forEach((q,i)=>q.forEach(c=>{if(su(c)===k&&rk(c)<b){b=rk(c);a=i;}}));if(a<0)a=0;}
  const s={names,d,h,t:[],k,a,f:0,p:names.map(()=>0),take:0,ph:'play',loser:-1,last:'',r:0};s.f=next(s,a);return s;}
const alive=(s,i)=>s.h[i].length>0||s.d.length>0;
const next=(s,i)=>{for(let k=1;k<=s.h.length;k++){const j=(i+k)%s.h.length;if(alive(s,j))return j;}return i;};
export const ranks=s=>new Set(s.t.flatMap(([a,b])=>b<0?[rk(a)]:[rk(a),rk(b)]));
const open=s=>s.t.filter(q=>q[1]<0).length;
export const canAdd=(s,i,c)=>s.ph==='play'&&i!==s.f&&s.h[i].includes(c)&&s.t.length<6&&(s.take||open(s)<s.h[s.f].length)&&(s.take?s.t.length-0<Math.min(6,s.h[s.f].length+s.t.filter(q=>q[1]>=0).length):true)&&(s.t.length===0?i===s.a:ranks(s).has(rk(c)));
export const canBeat=(s,i,c)=>s.ph==='play'&&i===s.f&&!s.take&&s.h[i].includes(c)?s.t.findIndex(([a,b])=>b<0&&beats(c,a,s.k)):-1;
// ход: act 'c' карта (сам решает, подкинуть или побить), 'take' взять, 'pass' бито/больше не подкину. Возвращает новое состояние или null
export function play(s0,i,act,c,at=-1){
  const s=structuredClone(s0);if(s.ph!=='play'||i<0||i>=s.h.length)return null;
  if(act==='c'){
    if(i===s.f){let j=at>=0&&s.t[at]&&s.t[at][1]<0&&s.h[i].includes(c)&&!s.take&&beats(c,s.t[at][0],s.k)?at:canBeat(s,i,c);if(j<0)return null;s.t[j][1]=c;s.h[i]=s.h[i].filter(x=>x!==c);s.p.fill(0);}
    else{if(!canAdd(s,i,c))return null;s.t.push([c,-1]);s.h[i]=s.h[i].filter(x=>x!==c);s.p.fill(0);}
  }else if(act==='take'){if(i!==s.f||!s.t.length||s.take||!open(s))return null;s.take=1;s.p.fill(0);}
  else if(act==='pass'){if(i===s.f||!s.t.length||(!s.take&&open(s)))return null;s.p[i]=1;}else return null;
  return settle(s);}
function settle(s){
  if(!s.t.length)return s;const full=!s.take&&open(s)===0&&(s.t.length===6||s.h[s.f].length===0),n=s.h.length;
  const quiet=[...Array(n).keys()].every(i=>i===s.f||s.p[i]||!s.h[i].some(c=>canAdd(s,i,c)));
  const all=[...Array(n).keys()].every(i=>i===s.f||s.p[i]||!s.h[i].length);
  // пасуют сами только те, у кого пустая рука: иначе по паузе видно, что подкинуть нечего
  if(!(full||all&&(s.take||open(s)===0)))return s;void quiet;
  const f=s.f,a=s.a;if(s.take){s.h[f].push(...s.t.flat().filter(c=>c>=0));s.last='take';}else s.last='beat';s.t=[];
  const fill=i=>{while(s.h[i].length<6&&s.d.length)s.h[i].push(s.d.pop());};for(let k=0;k<n;k++){const i=(a+k)%n;if(i!==f)fill(i);}fill(f);
  const has=[...Array(n).keys()].filter(i=>s.h[i].length);s.r++;
  if(!s.d.length&&has.length<=1){s.ph='over';s.loser=has.length?has[0]:-1;s.p.fill(0);s.take=0;return s;}
  s.a=s.last==='take'?next(s,f):alive(s,f)?f:next(s,f);s.f=next(s,s.a);s.take=0;s.p.fill(0);return s;}
const cost=(c,k)=>rk(c)+(su(c)===k?9:0);
// ход соперника-капитана; null, если ждать
export function think(s,i,rnd=Math.random){
  if(s.ph!=='play'||!s.h[i].length)return null;const h=[...s.h[i]].sort((a,b)=>cost(a,s.k)-cost(b,s.k)),late=s.d.length<4;
  if(i===s.f){if(s.take||!open(s))return null;const need=s.t.map((q,j)=>[q,j]).filter(([q])=>q[1]<0),used=[],pl=[];for(const[q,j]of need.sort((a,b)=>cost(b[0][0],s.k)-cost(a[0][0],s.k))){const c=h.find(x=>!used.includes(x)&&beats(x,q[0],s.k));if(c===undefined)return['take'];used.push(c);pl.push([c,j]);}
    const pain=pl.reduce((v,[c])=>v+(su(c)===s.k?rk(c)*.9+3:0),0);if(!late&&pain>13&&rnd()<.6)return['take'];return['c',pl[0][0],pl[0][1]];}
  if(!s.t.length){if(i!==s.a)return null;const cnt={};h.forEach(c=>cnt[rk(c)]=(cnt[rk(c)]||0)+(su(c)===s.k?0:1));const b=h.slice().sort((x,y)=>(cost(x,s.k)-(cnt[rk(x)]>1?2.5:0))-(cost(y,s.k)-(cnt[rk(y)]>1?2.5:0)))[0];return['c',b];}
  if(s.p[i])return null;const c=h.find(x=>canAdd(s,i,x)&&(cost(x,s.k)<(s.take?8:6)||late&&cost(x,s.k)<12));if(c!==undefined)return['c',c];return s.take||open(s)===0?['pass']:null;}
// компактная запись для сети
const A='0123456789abcdefghijklmnopqrstuvwxyz',en=a=>a.map(c=>A[c]).join(''),de=s=>typeof s==='string'?[...s].map(c=>A.indexOf(c)):[];
export const packS=s=>[s.names,en(s.d),s.h.map(en),s.t.map(([a,b])=>A[a]+(b<0?'-':A[b])),s.k,s.a,s.f,s.p.join(''),s.take,s.ph==='over'?1:0,s.loser,s.last,s.r];
export function unpackS(q){try{if(!Array.isArray(q)||q.length<13)return null;const n=q[0].length;if(n<2||n>4||q[2].length!==n)return null;const s={names:q[0].map(x=>String(x).slice(0,14)),d:de(q[1]),h:q[2].map(de),t:q[3].slice(0,6).map(x=>[A.indexOf(x[0]),x[1]==='-'?-1:A.indexOf(x[1])]),k:q[4]&3,a:q[5]%n,f:q[6]%n,p:[...q[7]].map(Number),take:q[8]?1:0,ph:q[9]?'over':'play',loser:q[10],last:String(q[11]),r:+q[12]||0};
  const all=[...s.d,...s.h.flat(),...s.t.flat().filter(c=>c>=0)];if(all.some(c=>c<0||c>35)||new Set(all).size!==all.length)return null;return s;}catch(e){return null;}}
