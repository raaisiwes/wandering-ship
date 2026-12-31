// Общее для всех игр в баре: режимы (стол, автомат, тир), состояние столов на двоих, болты (местные деньги) и панель сверху.
export const P={mode:null,S:{},eph:{},bolts:50,best:{},ctx:null,modes:[],hooks:{}};
const $=i=>document.getElementById(i);
export const el=(t,c,x)=>{const e=document.createElement(t);if(c)e.className=c;if(x!==undefined)e.textContent=x;return e;};
export const btn=(x,f,c='')=>{const b=el('button',c,x);b.type='button';b.onclick=f;return b;};
export function setup(ctx){P.ctx=ctx;P.bolts=Math.max(0,Math.round(+ctx.LS.get('bolts',50)||0));P.best=ctx.LS.get('best',{})||{};money();$('pexit').onclick=()=>leave();}
// ── столы: состояние с номером; у кого номер больше, тот и прав. Каждый хранит и повторяет все столы, поэтому пришедший позже видит партию
export function pub(k,d){const c=P.S[k];P.S[k]={n:(c?c.n:0)+1,id:P.ctx.myId,d};return P.S[k];}
export function merge(peers){for(const m of peers){const g=m.g;if(!g||typeof g!=='object')continue;for(const k in g){const q=g[k];if(!/^[a-z]\d?$/.test(k)||!Array.isArray(q)||!Number.isInteger(q[0])||q[0]<1||q[0]>1e9||typeof q[1]!=='string'||!P.hooks[k])continue;const c=P.S[k];if(c&&(c.n>q[0]||c.n===q[0]&&c.id>=q[1]))continue;const d=P.hooks[k](q[2],m);if(d)P.S[k]={n:q[0],id:q[1].slice(0,16),d:q[2]};}}}
export const wire=()=>{const o={};for(const k in P.S)o[k]=[P.S[k].n,P.S[k].id,P.S[k].d];return o;};
// кто сейчас занят игрой k (не считая меня)
export const at=(k)=>P.ctx.peers().filter(m=>m.x&&m.x.k===k);
export const nameOf=id=>{if(id===P.ctx.myId)return P.ctx.prof.name||'Вы';const m=P.ctx.peers().find(q=>q.id===id);return m?m.n||'Гость':'';};
// ── болты ──
export function money(){$('bolts').lastElementChild.textContent=P.bolts;}
export function earn(n,why){if(!n)return;P.bolts=Math.max(0,P.bolts+n);P.ctx.LS.set('bolts',P.bolts);money();const b=$('bolts');b.classList.remove('up');void b.offsetWidth;b.classList.add('up');if(why)P.ctx.toast((n>0?'+':'−')+Math.abs(n)+' болтов. '+why);if(n>0)P.ctx.Snd.fx('coin');}
export function record(k,v){if(v>(P.best[k]||0)){P.best[k]=v;P.ctx.LS.set('best',P.best);return true;}return false;}
// ── режимы ──
export function enter(m){if(P.mode)leave();P.mode=m;P.eph={k:m.k};document.body.classList.add('playing');document.body.classList.toggle('free',!m.lock);const p=$('play');p.hidden=false;p.dataset.k=m.kind;$('ptitle').textContent=m.title;$('pmsg').textContent='';$('pbody').replaceChildren();$('ptools').replaceChildren();if(!m.lock&&document.pointerLockElement)document.exitPointerLock();m.open($('pbody'),$('ptools'));P.ctx.onMode();}
export function leave(){const m=P.mode;if(!m)return;P.mode=null;P.eph={};document.body.classList.remove('playing','free');$('play').hidden=true;m.close&&m.close();$('pbody').replaceChildren();$('ptools').replaceChildren();P.ctx.onMode();}
export const say=s=>{const e=$('pmsg');if(e.textContent!==s)e.textContent=s;};
