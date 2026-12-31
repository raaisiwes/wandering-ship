// Надёжная линия поверх «последнего сообщения»: события доходят до второго игрока все и по порядку.
// Сообщение: {id, s номер захода, n номер первого события, o события, k {чей: [заход, сколько получил]}}.
// Отправитель повторяет кусок, пока его не подтвердят; что подтвердили все, забывает.
const LIM=3300;
export class Stream{
  // chan: {send,get}; on(событие, чей id, заход); hello(id): появился новый собеседник
  constructor(chan,id,on,hello){Object.assign(this,{chan,id,on,hello,L:[],b:0,s:Math.random().toString(36).slice(2,8),got:new Map(),ack:new Map(),nx:0,last:'',seen:0,cur:0});}
  get end(){return this.b+this.L.length;}
  // размер очереди в знаках: большие вещи (картины) подкладывают по мере ухода старых
  get load(){let n=0;for(const q of this.L)n+=q.n;return n;}
  push(o){if(!this.ack.size)return;const s=JSON.stringify(o);this.L.push({o,n:s.length+1});this.nx=Math.min(this.nx,this.t0+.03||0);}
  tick(t,busy=false){this.t0=t;const live=new Set();for(const m of this.chan.get()){if(!m||typeof m.id!=='string'||m.id===this.id||typeof m.s!=='string'||m.s.length>8||live.size>7)continue;const id=m.id.slice(0,16);live.add(id);this.read(m,id,t);}
    for(const[id,a]of this.ack)if(!live.has(id)&&t-a.at>9){this.ack.delete(id);this.got.delete(id);this.bye&&this.bye(id);}
    if(!this.ack.size){this.b=this.end;this.L=[];}else{let lo=1e15;for(const a of this.ack.values())lo=Math.min(lo,a.n);while(this.b<lo&&this.L.length){this.L.shift();this.b++;}}
    if(t<this.nx)return;const o=[];let n=0;for(const q of this.L){if(o.length&&n+q.n>LIM)break;n+=q.n;o.push(q.o);}
    const k={};for(const[id,g]of this.got)k[id]=[g.s,g.n];const m={id:this.id,s:this.s,n:this.b,o,k},j=this.b+'|'+o.length+'|'+JSON.stringify(k);if(j===this.last&&t<this.rep){this.nx=t+.06;return;}
    this.last=j;this.rep=t+(o.length?.6:1.2);this.nx=t+(o.length||busy?.09:.3);this.sent=(this.sent||0)+1;this.chan.send(m);}
  read(m,id,t){let g=this.got.get(id);const a=this.ack.get(id),k=m.k&&m.k[this.id],mine=Array.isArray(k)&&k[0]===this.s&&Number.isInteger(k[1])?k[1]:null;
    if(!g||g.s!==m.s){g={s:m.s,n:Number.isInteger(m.n)?m.n:0};this.got.set(id,g);this.ack.set(id,{n:this.end,at:t,s:m.s});this.hello&&this.hello(id);}
    else{a.at=t;if(mine!==null&&mine>a.n&&mine<=this.end)a.n=mine;}
    if(!Array.isArray(m.o)||!Number.isInteger(m.n))return;for(let i=Math.max(0,g.n-m.n);i<m.o.length&&i<900;i++){if(m.n+i!==g.n)break;g.n++;try{this.on(m.o[i],id);}catch(e){console.warn('событие не разобрано',e);}}}
}
