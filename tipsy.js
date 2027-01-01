// Опьянение и «накуренность»: сколько выпито и выкурено, как от этого плывёт картинка, качает камеру и заносит походку.
// dr: хмель, hi: дым, оба от 0 до 1. Нарастает не сразу, проходит само; какао и еда помогают быстрее.
const cl=(x,a=0,b=1)=>x<a?a:x>b?b:x,S=Math.sin;
const SIP={beer:.075,warm:.10,neb:.10,float:.10,nova:.11,hole:.14},PUFF={cig:.10,cigar:.14,hook:.20};
const SAY_D=[[.22,'В голове приятно шумит'],[.50,'Пол слегка покачивается. Или это корабль?'],[.80,'Ноги живут своей жизнью. Какао или еда помогут']],SAY_H=[[.18,'Мир стал мягче'],[.48,'Всё медленное и красивое'],[.80,'Звуки стали ватными, цвета поплыли. Посидите немного']];
export class Tipsy{
  constructor(say){this.say=say;this.dr=this.hi=this.d=this.h=0;this.sd=this.sh=0;this.t=0;this.lurch=0;this.lt=7;this.r=this.p=this.y=this.x=this.f=0;}
  // глоток или затяжка: q строка меню, sweet: безалкогольный «Млечный»
  sip(q){const k=q.fx;if(k==='smoke')this.hi=cl(this.hi+(PUFF[q.k]||.1),0,1.1);else if(k==='cocoa'){this.dr*=.72;this.hi*=.80;}else if(k==='eat')this.dr*=.88;else if(SIP[k]&&!q.cafe)this.dr=cl(this.dr+SIP[k],0,1.15);}
  get on(){return this.d>.01||this.h>.01;}
  note(a,L,i){let n=0;for(const[v]of L)if(a>v)n++;if(n>i)this.say(L[n-1][1]);return a<.1?0:Math.max(n,a<(L[i-1]||[0])[0]-.18?i-1:i);}
  // soft: «спокойный режим» или бой, где сильно качать нельзя
  update(dt,soft){this.dr=Math.max(0,this.dr-dt/130);this.hi=Math.max(0,this.hi-dt/110);const k=1-Math.exp(-dt*.7);this.d+=(cl(this.dr)-this.d)*k;this.h+=(cl(this.hi)-this.h)*k;if(!this.on){this.r=this.p=this.y=this.x=this.f=0;this.lurch=0;return;}
    this.sd=this.note(this.d,SAY_D,this.sd);this.sh=this.note(this.h,SAY_H,this.sh);const t=this.t+=dt*(1-.45*this.h),d=Math.pow(this.d,.8)*(soft?.3:1),h=Math.pow(this.h,.8)*(soft?.3:1);
    if((this.lt-=dt)<0){this.lt=5+Math.random()*6;if(this.d>.55)this.lurch=(Math.random()<.5?-1:1)*d;}this.lurch*=Math.exp(-dt*1.3);
    this.r=(S(t*.83)*.050+S(t*1.37+1)*.026)*d+S(t*.45)*.022*h+this.lurch*.10*S(Math.min(3.14,(1-Math.abs(this.lurch))*3.14));this.p=(S(t*.71+2)*.022+S(t*1.9)*.007)*d+S(t*.38)*.012*h;this.y=(S(t*.53)*.040+S(t*1.11+.7)*.014)*d;this.x=S(t*.83+.4)*.055*d;this.f=S(t*.62)*3.4*d+S(t*.5+1)*3.0*h;}
  // куда несёт при ходьбе: поворот направления и замедление
  drift(){return[(S(this.t*.95)*.42+S(this.t*.41+2)*.25)*Math.pow(this.d,1.2)+this.lurch*.5,1-.16*this.d-.22*this.h];}
  shader(u){const s=this.soft?.35:1;u.set(Math.pow(this.d,.8)*s,Math.pow(this.h,.8)*s,this.t%1000,0);}
}
