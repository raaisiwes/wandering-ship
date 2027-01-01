// Оружие арены: пятнадцать пушек, прокачка за болты, пять мест в снаряжении и бонусы от напитков. Модели в arsenal1-3.js, как каждая стреляет, в shots.js, как двигаются части, в gunanim.js.
import './arsenal1.js';import './arsenal2.js';import './arsenal3.js';
// dmg урон, rate выстрелов в секунду, mag обойма, rel перезарядка, sp разброс, pel дробин, kick отдача, zoom приближение, cost цена, lz: где левая рука
// x: чем стреляет (пусто: пуля сразу в цель). up, sd: увод ствола вверх и вбок; ku, kb: подброс и откат в руках; kd: как быстро проходит; air: толчок назад, если стрелять в прыжке
export const GUNS=[
  {k:'blaster',n:'БОЛТ-7',s:'Точный и надёжный. Каждое седьмое попадание подряд бьёт втрое',dmg:16,rate:5.4,mag:14,rel:1.0,sp:.004,pel:1,kick:1,zoom:.36,fx:'shot',cost:0,lz:.112,c:'#ff8a3a',b:.72},
  {k:'gun1',n:'Трещотка',s:'Чем дольше жмёте, тем быстрее сыплет',dmg:7.5,rate:10,mag:45,rel:1.5,sp:.018,pel:1,kick:.5,zoom:.24,fx:'g1',cost:150,lz:.175,c:'#5ff0dc',sd:.9,kb:.7,b:.75},
  {k:'gun2',n:'Хлопушка',s:'Девять дробин отбрасывают врага, а в прыжке и вас. Патроны вставляются по одному',dmg:10.5,rate:1.3,mag:6,rel:.40,one:1,sp:.062,pel:9,kick:2.2,zoom:.18,fx:'g2',cost:260,lz:.225,c:'#ffd25a',far:9,ku:1.2,kb:1.7,kd:4,air:6,b:.95},
  {k:'gun3',n:'Молния',s:'Один луч сквозь всех, кто стоит в ряд',dmg:85,rate:1.1,mag:5,rel:1.8,sp:0,pel:1,kick:2,zoom:.66,fx:'g3',cost:420,lz:.215,c:'#7ab8ff',pierce:1,ku:.9,kb:1.5,kd:3.4,air:3,b:.95},
  {k:'gun4',n:'Плюшемёт',s:'Стреляет игрушками. Они взрываются объятиями',dmg:92,rate:1.15,mag:4,rel:1.9,sp:.004,pel:1,kick:1.6,zoom:.20,fx:'g4',cost:600,lz:.20,c:'#ff8ad0',x:'toy',lob:17,rad:3.1,air:3,b:.90},
  {k:'gun5',n:'Шестерня',s:'Тяжёлая пуля отскакивает от цели к следующей',dmg:58,rate:1.9,mag:6,rel:1.7,sp:.003,pel:1,kick:2.4,zoom:.40,fx:'g5',cost:340,lz:.045,c:'#ffb35a',ric:2,ku:2.6,kb:1.2,kd:4.2,air:2.4,b:.85},
  {k:'gun6',n:'Карусель',s:'Раскручивается и поливает. Долго держать нельзя: перегреется',dmg:7.5,rate:17,mag:120,rel:2.6,sp:.030,pel:1,kick:.34,zoom:.16,fx:'g6',cost:500,lz:.19,c:'#ffd25a',sd:1.5,kb:.8,heavy:1,b:.78},
  {k:'gun7',n:'Пчёлка',s:'Три ракеты сами летят к тем, на кого вы смотрите',dmg:30,rate:1.5,mag:21,rel:2.0,sp:.03,pel:1,kick:1.1,zoom:.20,fx:'g7',cost:520,lz:.12,c:'#ffcf3a',x:'bee',use:3,rad:1.5,b:.62},
  {k:'gun8',n:'Дракоша',s:'Огонь вблизи. Враги горят ещё три секунды',dmg:8.5,rate:12,mag:60,rel:1.8,sp:.05,pel:1,kick:.16,zoom:.10,fx:'g8',cost:450,lz:.17,c:'#ff7a1e',x:'fire',b:.82},
  {k:'gun9',n:'Пломбир',s:'Три шарика подряд, и враг ледяной. Лёд раскалывается',dmg:23,rate:3.2,mag:12,rel:1.6,sp:.008,pel:1,kick:.9,zoom:.24,fx:'g9',cost:480,lz:.17,c:'#a8f0ff',x:'ice',rad:1.0,b:.70},
  {k:'gun10',n:'Люся',s:'Пилы скачут от стен и режут всех по пути',dmg:36,rate:1.7,mag:6,rel:1.9,sp:.004,pel:1,kick:1.3,zoom:.16,fx:'g10',cost:550,lz:.16,c:'#ffe2a0',x:'saw',b:.72},
  {k:'gun11',n:'Медуза',s:'Молния сама прыгает ещё на троих',dmg:13,rate:7.5,mag:40,rel:1.8,sp:.01,pel:1,kick:.4,zoom:.14,fx:'g11',cost:700,lz:.18,c:'#d88aff',x:'arc',b:.72},
  {k:'gun12',n:'Липучка',s:'Конфеты прилипают и взрываются. Чем больше на одном, тем сильнее',dmg:62,rate:2.5,mag:6,rel:1.7,sp:.006,pel:1,kick:1,zoom:.20,fx:'g12',cost:650,lz:.16,c:'#ff5a8a',x:'gum',rad:2.3,b:.55},
  {k:'gun13',n:'Гудок',s:'Звуковая волна сдувает роботов и их пули. Дуньте под ноги, чтобы взлететь',dmg:44,rate:1.1,mag:5,rel:1.5,sp:0,pel:1,kick:2,zoom:.08,fx:'g13',cost:380,lz:.15,c:'#8affe0',x:'horn',ku:1.1,kb:1.6,kd:3.6,air:8,b:.75},
  {k:'gun14',n:'Сверхновая',s:'Держите, чтобы зажечь звезду, отпустите, чтобы бросить',dmg:250,rate:1.4,mag:3,rel:2.2,sp:0,pel:1,kick:2.6,zoom:.22,fx:'g14',cost:1000,lz:.16,c:'#b88aff',x:'nova',rad:3.9,ku:.9,kb:2,kd:3,air:6,b:.36}];
// где левая рука от первого лица: дальше руке не дотянуться
export const near=g=>g.lz<.09?g.lz:.09+g.lz*.35;
// что подходит для боя команд, пока своих пушек нет
const START=[0,1,2,3,4];
// ── что куплено, насколько усилено, что взято с собой; хранится в этом браузере ──
export class Arms{
  constructor(ctx){this.ctx=ctx;const s=ctx.LS.get('arms',null)||{},n=v=>Number.isInteger(v)&&v>=-1&&v<1e5?v:null;this.g=GUNS.map((_,i)=>n(s.g&&s.g[i])??(i?-1:0));if(this.g[0]<0)this.g[0]=0;this.hp=Math.max(0,n(s.hp)??0);this.sh=Math.max(0,n(s.sh)??0);this.boost=s.boost&&BOOST[s.boost]?s.boost:null;
    const gun=v=>Number.isInteger(v)&&v>=0&&v<GUNS.length;this.loan=gun(s.loan)&&this.g[s.loan]<0?s.loan:-1;const five=(L,ok)=>{const o=[];for(let i=0;i<5;i++){const v=Array.isArray(L)?L[i]:-1;o.push(gun(v)&&ok(v)&&!o.includes(v)?v:-1);}return o;};
    this.sl=five(s.sl,i=>this.own(i));if(this.sl.every(v=>v<0)){const L=GUNS.map((_,i)=>i).filter(i=>this.own(i));this.sl=this.sl.map((_,i)=>L[i]??-1);}this.ts=five(s.ts,()=>true);if(this.ts.some(v=>v<0))this.ts=[...START];this.cur=gun(s.cur)&&this.sl.includes(s.cur)?s.cur:this.sl.find(v=>v>=0);}
  save(){this.ctx.LS.set('arms',{g:this.g,hp:this.hp,sh:this.sh,cur:this.cur,boost:this.boost,sl:this.sl,ts:this.ts,loan:this.loan});}
  // своя или взятая на один бой
  own(i){return this.g[i]>=0||i===this.loan;}
  dmg(i,l=this.g[i]){return GUNS[i].dmg*(1+.15*Math.max(0,l));}
  get maxHp(){return 100+15*this.hp;}get maxSh(){return 40+10*this.sh;}
  // положить пушку i на место s; если она уже лежит в другом месте, меняются
  put(i,s,L=this.sl){const j=L.indexOf(i),o=L[s];L[s]=i;if(j>=0&&j!==s)L[j]=o;if(L===this.sl&&!L.includes(this.cur))this.cur=i;this.save();}
  // новая пушка сама ложится на свободное место
  add(i){if(this.sl.includes(i))return;const s=this.sl.indexOf(-1);if(s>=0)this.sl[s]=i;}
  // взять любую на один бой
  lend(i,s=-1){if(this.g[i]>=0)return;this.back();this.loan=i;if(s>=0)this.sl[s]=i;else{this.add(i);if(!this.sl.includes(i))this.sl[4]=i;}this.cur=i;this.save();}
  back(){const i=this.loan;if(i<0)return;this.loan=-1;if(this.g[i]>=0)return;this.sl=this.sl.map(v=>v===i?-1:v);if(this.sl.every(v=>v<0))this.sl[0]=0;if(!this.sl.includes(this.cur))this.cur=this.sl.find(v=>v>=0);}
  give(i){if(this.g[i]>=0)return;this.g[i]=0;if(this.loan===i)this.loan=-1;this.add(i);this.save();}
  // цена следующего шага: k номер оружия, 'hp' или 'sh'
  cost(k){return typeof k==='number'?this.g[k]<0?GUNS[k].cost:40+20*this.g[k]:45+20*this[k];}
  up(k){const c=this.cost(k);if(this.ctx.bolts()<c)return false;this.ctx.spend(c);if(typeof k==='number'){if(this.g[k]<0){this.give(k);if(this.sl.includes(k))this.cur=k;}else this.g[k]++;}else this[k]++;this.save();return true;}
}
// ── напиток перед боем даёт бонус на один бой ──
export const BOOST={dmg:{n:'Кураж',s:'урон +20%'},hp:{n:'Сытость',s:'здоровья на 30 больше'},run:{n:'Бодрость',s:'бег быстрее на 15%'},loot:{n:'Удача',s:'болтов вдвое больше'}};
export const boostOf=d=>/^(eat|hug)$/.test(d.fx)||/cocoa|soup|cake|donut|corn/.test(d.k||'')?'hp':/coffee|tea|zap|ice/.test((d.k||'')+(d.fx||''))?'run':(d.p||0)%3===0?'loot':'dmg';
