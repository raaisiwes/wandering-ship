// Карта корабля: рисуется по настоящему плану (tex/plan.webp, см. tools/plan.mjs), по ней можно сразу перенестись в любую комнату.
import {P,el,btn} from './play.js';
const S=14,X0=-37,DECK=[[0,-9],[434,-21]],W=1092,H=994; // точек на метр, левый край, для каждой палубы: сдвиг вниз и верхний край
// n: название, p: куда встать и куда смотреть, l: где на карте номер (если не там же)
export const PLACES=[
  {n:'Бар',p:[6.2,0,-1.6,-1.57],l:[3,0,0]},{n:'Клуб, сцены',p:[-2.8,0,4.7,3.14],l:[-1.2,-1,10.4]},{n:'Казино',p:[-17.0,0,1.5,0],l:[-17.2,0,-1.6]},{n:'Бильярд, тир',p:[-17,0,6.9,3.14],l:[-17,0,9.4]},{n:'Ринг',p:[-24,0,4.2,1.57],l:[-29,0,6.5]},
  {n:'Магазины',p:[18.6,0,6.4,-1.75],l:[20.6,0,8.8]},{n:'Автодром',p:[31.4,0,21.6,3.14],l:[31.4,0,17.2]},{n:'Мостик',p:[14.6,3.8,-4.1,-1.0],l:[16.2,3.8,-6.2]},{n:'Кафе',p:[-13.3,3.8,.6,1.57],l:[-14.2,3.8,-.4]},{n:'Мастерская',p:[-21.2,3.8,-.5,1.57],l:[-24.4,3.8,-2.6]},
  {n:'Наша каюта',p:[-11.1,3.8,-4.2,1.57],l:[-15.6,3.8,-5.3]},{n:'Комнаты экипажа',p:[-15.0,3.8,11,1.57],l:[-17.3,3.8,9]},{n:'Диваны наверху',p:[-6.2,3.8,15.7,3.14],l:[-7.2,3.8,16.6]},{n:'Бар «Пасть»',p:[-7.2,-1,14.6,3.14],l:[-7.2,-1,16.4]},{n:'Бар «Затмение»',p:[7.95,-1,14.4,3.14],l:[7.95,-1,16.6]},{n:'Бар «Выше некуда»',p:[9.6,3.8,-2.6,.35],l:[8.4,3.8,-3.9]},{n:'Кальянная',p:[-4.55,4.4,-1.9,.1],l:[-4.55,3.8,-3.6]},{n:'Портал',p:[22.75,3.8,-5.85,-2.09],l:[24.9,3.8,-4.6]},{n:'Карточный стол',p:[-7.9,0,-3.9,.85],l:[-9.7,0,-5.6]}];
export const PX=(x,y,z)=>{const d=y>2.6?1:0;return[(x-X0)*S/W,(DECK[d][0]+(z-DECK[d][1])*S)/H];};
let img=null;const plan=()=>img=img||new Promise((r,j)=>{const i=new Image();i.onload=()=>r(i);i.onerror=()=>{img=null;j(new Error('plan'));};i.src='tex/plan.webp'+(window.TEXV&&TEXV['tex/plan.webp']?'?v='+TEXV['tex/plan.webp']:'');});
const num=(g,x,y,r,n)=>{g.fillStyle='#fff3d6';g.beginPath();g.arc(x,y,r,0,7);g.fill();g.lineWidth=r*.18;g.strokeStyle='#17110f';g.stroke();g.fillStyle='#17110f';g.font=`700 ${r*1.25}px Rubik,Arial,sans-serif`;g.textAlign='center';g.textBaseline='middle';g.fillText(n,x,y+r*.08);g.textBaseline='alphabetic';};
// c: холст; title: с заголовком и списком мест справа (для досок на стенах)
export async function drawPlan(c,{title}={}){const g=c.getContext('2d'),h=c.height,k=h/H;g.fillStyle='#07181d';g.fillRect(0,0,c.width,h);g.strokeStyle='#0d2c33';g.lineWidth=1;g.beginPath();for(let a=0;a<c.width;a+=28*k){g.moveTo(a,0);g.lineTo(a,h);}for(let a=0;a<h;a+=28*k){g.moveTo(0,a);g.lineTo(c.width,a);}g.stroke();
  let i=null;try{await (document.fonts&&document.fonts.ready);i=await plan();}catch(e){}if(i)g.drawImage(i,0,0,W,H,0,0,W*k,H*k);g.font=`600 ${20*k}px Rubik,Arial,sans-serif`;g.textAlign='left';g.fillStyle='#7ff0dc';g.fillText('ПЕРВАЯ ПАЛУБА',14*k,26*k);g.fillText('ВТОРАЯ ПАЛУБА',14*k,478*k);PLACES.forEach((p,n)=>{const[x,y]=PX(...p.l);num(g,x*W*k,y*H*k,(title?17:15)*k,n+1);});
  if(title){const x=(W+26)*k;g.textAlign='left';g.fillStyle='#ffc24a';g.font=`800 ${38*k}px Rubik,Arial,sans-serif`;g.fillText('КАРТА КОРАБЛЯ',x,74*k);PLACES.forEach((p,n)=>{const y=(126+n*43.5)*k;num(g,x+20*k,y,17*k,n+1);g.textAlign='left';g.fillStyle='#eafff8';g.font=`600 ${26*k}px Rubik,Arial,sans-serif`;g.fillText(p.n,x+50*k,y+9*k);});g.fillStyle='#58b8b0';g.font=`500 ${24*k}px Rubik,Arial,sans-serif`;g.fillText('Подойдите и выберите,',x,948*k);g.fillText('куда перенестись',x,977*k);}}
export class ShipMap{
  constructor(ctx){Object.assign(this,{ctx,k:'z',kind:'map',lock:false});}
  get title(){const p=this.ctx.planet;return p&&p.k?'Карта планеты':'Карта корабля';}
  // на планете та же карта показывает её окрестности (planet.js, map)
  open(body){const A=this.alt=this.ctx.planet&&this.ctx.planet.k?this.ctx.planet.map:null,L0=A?A.places:PLACES,X=A?A.px:PX;const o=el('div','smap'),m=el('div','smp'),c=document.createElement('canvas');c.width=W;c.height=H;m.append(c);if(A){A.draw(c);L0.forEach((p,n)=>{const[x,y]=X(...p.l);num(c.getContext('2d'),x*W,y*H,17,n+1);});}else drawPlan(c);L0.forEach((p,n)=>{const b=btn('',()=>this.go(p));b.className='spn';b.title=p.n;b.setAttribute('aria-label',p.n);const[x,y]=X(...p.l);b.style.left=x*100+'%';b.style.top=y*100+'%';m.append(b);void n;});
    this.me=el('i','sme');this.fr=el('i','sfr');m.append(this.fr,this.me);const L=el('div','sls');L0.forEach((p,n)=>{const b=btn('',()=>this.go(p));b.append(el('em','',n+1),el('span','',p.n));L.append(b);});o.append(m,L);body.append(o);}
  close(){}
  go(p){const C=this.ctx;C.leave();if(this.alt&&p.out)C.planet.wear(true);C.travel(p.p);}
  update(){if(P.mode!==this)return;P.eph={k:'z'};const C=this.ctx,put=(e,p)=>{const A=this.alt,ok=p&&(A?p[0]>300:p[0]<40.5&&p[2]<21.5);e.hidden=!ok;if(ok){const[x,y]=(A?A.px:PX)(p[0],p[1],p[2]);e.style.left=x*100+'%';e.style.top=y*100+'%';}};put(this.me,[C.me.w.x,C.me.w.y,C.me.w.z]);const f=C.peers()[0];put(this.fr,f&&f.p);}
  peer(){return{a:{k:'use',R:{p:[-.10,1.16,.36],n:[0,.6,-1],f:[.3,.6,.6],grip:'flat'},hp:.2}};}
}
