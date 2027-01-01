// Портал на мостике: окно выбора, куда лететь. Две карточки: планета «Синька» и арена. Перелёт делает teleport.js, бой начинает combat.js.
import {P,el,btn,leave} from './play.js';import {BOSSES} from './foes.js';import {MODES,lastSet} from './teams.js';
const pic=n=>{const i=el('img'),p='tex/'+n+'.webp';i.alt='';i.decoding='async';i.src=p+(window.TEXV&&TEXV[p]?'?v='+TEXV[p]:'');return i;};
export class Choose{
  constructor(ctx){Object.assign(this,{ctx,k:'q1',kind:'choose',title:'Портал: куда летим?',lock:false});}
  open(body){this.root=el('div','tlp');body.append(this.root);this.key0='';this.fill();const C=this.ctx;C.tele.o.land().catch(()=>{});C.pitLand().catch(()=>{});}
  close(){this.root=null;}
  planet(){const T=this.ctx.tele;leave();T.go(0);}
  arena(){leave();this.ctx.jobs.fight();}
  set(){leave();this.ctx.enter2(this.ctx.jobs);}
  state(){const C=this.ctx,i=C.combat.invite();return[!!C.tele.mate(0),C.peers().length>0,i?i.id:'',C.jobs.lv].join();}
  card(n,c,name,lines,acts){const s=el('section','tlc '+c),p=pic(n),b=el('div');p.onclick=acts[0][1];b.append(el('h3','',name),...lines.map(([t,q])=>el('p',q||'',t)));const a=el('div','tla');acts.forEach(([t,f,k],j)=>{const e=btn('',f,j?'':'go');e.append(t);if(k&&!this.ctx.TOUCH)e.append(el('kbd','',k));a.append(e);});s.append(p,b,a);return s;}
  fill(){const o=this.root,C=this.ctx;if(!o||P.mode!==this)return;this.key0=this.state();const two=!!C.tele.mate(0),inv=C.combat.invite(),J=C.jobs,lv=J.lv,set=lastSet(C.LS),md=inv?(Array.isArray(inv.x.M)?inv.x.M[0]?2:1:0):set.md;
    const a=this.card('to_planet','pl','Планета «Синька»',[['Синие пески, бар «Выдох» и пушистые пыльники. Здесь не воюют.'],[two?'Второй игрок стоит в портале: полетите вместе':C.peers().length?'Чтобы полететь вдвоём, встаньте в портал оба':'Снаружи дышат в маске, она висит у выхода','n']],[[two?'Лететь вдвоём':'Лететь на планету',()=>this.planet(),'1']]);
    const b=this.card('to_arena','ar','Арена',[[md?MODES[md].n+'. '+(inv?'':'Роботы займут свободные места.'):'Бой '+(lv+1)+': четыре волны роботов и босс '+BOSSES[lv%BOSSES.length].n+'.'],[inv?(inv.n||'Второй игрок')+' уже там и ждёт вас':md?'Кто первым наберёт очки, тот и победил':'Победа: болты, новая игрушка и следующая планета','n']],[[inv?'Присоединиться':'В бой!',()=>this.arena(),'2'],...(inv?[]:[['Режим и оружие',()=>this.set(),'3']])]);
    const w=el('div','tlw');w.append(a,b);o.replaceChildren(w);}
  update(){if(P.mode!==this)return;P.eph={k:this.k};if(this.state()!==this.key0)this.fill();}
  key(c,on){if(!on)return;if(c==='Digit1'||c==='Numpad1')this.planet();else if(c==='Digit2'||c==='Numpad2')this.arena();else if(c==='Digit3'||c==='Numpad3'){if(!this.ctx.combat.invite())this.set();}else if(c==='KeyE')leave();}
  peer(){return{a:{k:'use',R:{p:[-.10,1.16,.36],n:[0,.6,-1],f:[.3,.6,.6],grip:'flat'},hp:.2}};}
}
