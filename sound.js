// Звук. Правило: чисто и тихо. Музыка лежит готовыми записями (tools/music.py), остальное короткие мягкие звуки по делу.
// Ничего не шипит и не гудит само по себе, громкость и место меняются плавно, без скачков на каждом кадре.
let A=null,out,sfx,verb,main,mix,bed,vol=1,tail=null,tapIn,tapOut,farG,place='h',busy=false;const buf={},LOUD=2.6;
const now=()=>A.currentTime;
function noise(name,sec,f){const b=A.createBuffer(1,A.sampleRate*sec,A.sampleRate),d=b.getChannelData(0);let s=0;for(let i=0;i<d.length;i++){const w=Math.random()*2-1;s=f(w,s,i);d[i]=s;}if(name==='brown'){let m=0;for(const v of d)m=Math.max(m,Math.abs(v));for(let i=0;i<d.length;i++)d[i]/=m;}return buf[name]=b;}
// место звука считаем сами: громкость по расстоянию и лево-право. PannerNode в браузерах ведёт себя по-разному и мог заглушить всё сразу
let P0=[0,0,0],YAW=0;const LIVE=new Set();
const to=(p,v,k=.07)=>{if(isFinite(v))p.setTargetAtTime(v,now(),k);}; // плавно: прямая запись value каждый кадр слышна как треск
function spot(q,first){const x=q.p[0]-P0[0],y=q.p[1]-P0[1],z=q.p[2]-P0[2],d=Math.hypot(x,y,z),g=q.ref/(q.ref+q.roll*Math.max(0,d-q.ref)),f=Math.min(1,d/1.2),w=d>.01?(x*Math.cos(YAW)-z*Math.sin(YAW))/d*.8*f:0;if(!isFinite(g)||!isFinite(w))return;
  if(first){q.g.gain.value=q.gv=g;if(q.s)q.s.pan.value=q.wv=w;return;}if(Math.abs(g-q.gv)>.003){to(q.g.gain,g);q.gv=g;}if(q.s&&Math.abs(w-q.wv)>.01){to(q.s.pan,w);q.wv=w;}}
const pan=(p,ref=2.5,roll=1.2,keep=false,dst=sfx)=>{const i=A.createGain(),g=A.createGain(),q={p:[...p],ref,roll,g,s:null,end:keep===true?Infinity:now()+(keep||0)};i.connect(g);if(A.createStereoPanner){q.s=A.createStereoPanner();g.connect(q.s);q.s.connect(dst);}else g.connect(dst);const s=A.createGain();s.gain.value=.22;g.connect(s);s.connect(verb);spot(q,true);if(keep)LIVE.add(q);i.move=v=>{q.p=[...v];};i.drop=()=>LIVE.delete(q);return i;};
const gain=(v,to)=>{const g=A.createGain();g.gain.value=v;g.connect(to);return g;};
const filt=(t,f,q,to)=>{const b=A.createBiquadFilter();b.type=t;b.frequency.value=f;b.Q.value=q;b.connect(to);return b;};
const loop=(b,to,rate=1)=>{const s=A.createBufferSource();s.buffer=b;s.loop=true;s.playbackRate.value=rate;s.connect(to);s.start(0,Math.random()*b.duration);return s;};
// «пила» и «квадрат» на маленьких динамиках жужжат: вместо них волна из нескольких тихих гармоник
const WV={};const soft=t=>WV[t]||(WV[t]=(h=>{const im=new Float32Array(h);return A.createPeriodicWave(new Float32Array(h.length),im);})(t==='square'?[0,1,0,.16,0,.05]:[0,1,.30,.12,.05,.02]));
const osc=(t,f,to,a,b)=>{const o=A.createOscillator();if(t==='sawtooth'||t==='square')o.setPeriodicWave(soft(t));else o.type=t;o.frequency.value=f;o.connect(to);o.start(a??0);if(b)o.stop(b);return o;};
let shakeG,jukeG,track=3,on=true;
// телефон глушит звук, когда игру сворачивают: будим по возвращении и по касанию
export const wake=()=>{if(own&&own.want&&own.el.paused)own.el.play().catch(()=>{});if(A&&A.state!=='running'&&A.state!=='closed')A.resume().catch(()=>{});};
// на айфоне переключатель «без звука» глушит игры в браузере: просим считать нас музыкой, а с микрофоном разговором
export const talk=m=>{try{if(navigator.audioSession)navigator.audioSession.type=m?'play-and-record':'playback';}catch(e){}};
export const state=()=>A?A.state:'none';
// три громкие ноты мимо всех фильтров: слышно, даже если музыка в баре выключена
export async function probe(){if(!A)return'none';wake();await new Promise(r=>setTimeout(r,250));if(A.state!=='running')return A.state;[523,659,784].forEach((f,i)=>{const t=now()+.05+i*.24,g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.02);g.gain.exponentialRampToValueAtTime(1e-3,t+.42);g.connect(A.destination);osc('triangle',f,g,t,t+.45);});return'running';}
const tap=n=>{const a=A.createAnalyser();a.fftSize=2048;n.connect(a);return a;};
// «ватные» звуки, когда накурено: верх приглушается, 0 как обычно, 1 глухо
let hzF=null,hzK=0;export function haze(k){k=Math.round(k*50)/50;if(k===hzK)return;hzK=k;if(A&&hzF)hzF.frequency.setTargetAtTime(20000*Math.pow(.05,k),A.currentTime,.4);}
// общий выход: срез самого низа и один мягкий ограничитель, который ловит только редкие громкие удары
function chain(raw){if(tail)try{out.disconnect(tail);}catch(e){}if(raw){out.connect(tail=gain(.6,mix));return;}
  const lim=A.createDynamicsCompressor();lim.threshold.value=-10;lim.knee.value=10;lim.ratio.value=10;lim.attack.value=.003;lim.release.value=.22;lim.connect(gain(.70,mix));const hp=A.createBiquadFilter();hp.type='highpass';hp.frequency.value=45;hp.Q.value=.6;hzF=A.createBiquadFilter();hzF.type='lowpass';hzF.Q.value=.4;hzF.frequency.value=20000*Math.pow(.05,hzK);hp.connect(hzF);hzF.connect(lim);out.connect(tail=hp);}
let ir=null;function echo(){if(!ir){const L=Math.floor(A.sampleRate*1.0);ir=A.createBuffer(2,L,A.sampleRate);for(let c=0;c<2;c++){const d=ir.getChannelData(c);let s=0;for(let i=0;i<L;i++){s+=((Math.random()*2-1)-s)*.35;d[i]=s*Math.exp(-i/L*5.2)*Math.min(1,i/700)*Math.min(1,(L-i)/2000);}}}const v=A.createConvolver();v.buffer=ir;v.connect(gain(.22,out));if(!verb)verb=A.createGain();else verb.disconnect();verb.connect(v);}
// ── музыка: готовая запись по кругу. У автомата слышно ближе и шире, в комнатах тихо, из динамиков ──
const SONG=[[92,32],[112,32],[70,24]].map(([b,n])=>({bpm:b,len:n*240/b})),EDGE=.25; // удары в минуту и длина петли; по краям записи запас, чтобы стык не щёлкал
export const TITLES=['«Пыль и гамма»: Последняя смена','«Пыль и гамма»: Пинта до Сатурна','«Пыль и гамма»: Лунный блюз','клубный микс «Орбита» на весь корабль','ваша музыка на весь корабль'];
let J=null,cur=null,load=null,songB=null,bad=0,again=0;const FAR={h:.8,w:.85,b:.75,s:.75,c:.75,g:.75,a:.65,m:.75,d:.5,n:.65,e:.8,u:.65,k:.42,q:.5,y:.75,x:0};
function music(){const jp=pan(J,3.2,.9,true,out);farG=gain((FAR[place[0]]||.6)*.56,out);lastJ=-1;jukeG=gain(0,gain(.62,jp));jukeG.connect(farG);cur=null;}
async function song(){const k=track;if(!A||!on||k>2||cur&&cur.k===k||load===k||now()<again)return;load=k;try{
    if(!songB||songB.k!==k){const n=`tex/song${k}.mp3`,v=(window.TEXV||{})[n],r=await fetch(v?n+'?v='+v:n);if(!r.ok)throw Error(r.status);const d=await r.arrayBuffer();songB={k,b:await new Promise((ok,no)=>{const q=A.decodeAudioData(d,ok,no);if(q&&q.catch)q.catch(no);})};}
    load=null;if(track!==k||!on){song();return;}hush();const S=SONG[k],s=A.createBufferSource(),g=A.createGain(),t=now()+.03,at=(Date.now()/1000)%S.len; // по часам: у обоих играет одно и то же место
    s.buffer=songB.b;s.loop=true;s.loopStart=EDGE;s.loopEnd=EDGE+S.len;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.9);s.connect(g);g.connect(jukeG);s.start(t,EDGE+at);cur={k,s,g,t0:t-at};bad=0;
  }catch(e){load=null;again=now()+Math.min(30,3*++bad);console.warn('музыка не загрузилась',e);}}
function hush(){const c=cur;cur=null;if(!c)return;to(c.g.gain,0,.12);try{c.s.stop(now()+.8);}catch(e){}}
// сторож: раз в секунду слушает сам себя. Молчит выход, хотя звуки идут, или в тракт попал мусор: пересобирает; остановились часы: перезапускает
const D=new Float32Array(2048),rms=a=>{a.getFloatTimeDomainData(D);let e=0;for(const v of D)e+=v*v;return Math.sqrt(e/D.length);};let dead=0,fixes=0,clock=-1,stuck=0;
export const level=()=>A&&A.state==='running'?20*Math.log10(rms(tapOut)+1e-9):-180;
export const health=()=>({state:state(),level:level(),fixes,off,on,place});
// ── клуб: свои записи (tools/techno.py) идут по кругу, по часам, у обоих игроков одно и то же место. У сцены громко, к главному бару стихает, сквозь стены слышен только низ ──
const CLUB=[126,128,131].map(b=>({bpm:b,len:48*240/b})),SET=CLUB.reduce((a,c)=>a+c.len*2,0),THRU={g:.13,c:.09,m:.12,s:.06,e:.05,q:.05};let clG=null,clF,cc=null,clL=-1,clT=0,near=0,clV=0,lastF=0,lastJ=-1,cBad=0,cAgain=0,duckK=1,clB=null,spk=0;
// ── «Своя музыка»: файл с устройства игрока. Никуда не отправляется, лежит в памяти браузера и играет вместо клубного микса ──
let own=null,ownF=null;export const hasOwn=()=>!!ownF;export const ownPlays=()=>!!(own&&own.want);
export function setOwn(f){dropOwn();ownF=f||null;if(A&&clG)club();} // f: файл или null
function dropOwn(){if(!own)return;const o=own;own=null;try{o.el.pause();o.src.disconnect();o.g.disconnect();o.el.removeAttribute('src');o.el.load();}catch(e){}URL.revokeObjectURL(o.url);}
function mkOwn(){const el=new Audio(),url=URL.createObjectURL(ownF),g=gain(0,clF),src=A.createMediaElementSource(el),an=A.createAnalyser();an.fftSize=1024;an.smoothingTimeConstant=0;el.loop=true;el.preload='auto';el.setAttribute('playsinline','');src.connect(g);g.connect(an);own={el,url,g,src,an,d:new Uint8Array(512),want:false,b:0,hi:60,lo:0,at:-1,bad:false};
  el.onloadedmetadata=()=>align(true);el.onerror=()=>{if(!own||own.el!==el)return;own.bad=true;own.want=false;console.warn('свой файл не играет',el.error&&el.error.code);if(onBad)onBad();};el.src=url;}
let onBad=null;export const ownBad=f=>{onBad=f;};
// один и тот же файл у обоих играет с одного места: считаем по часам
function align(f){const e=own&&own.el;if(!e||!isFinite(e.duration)||e.duration<1)return;const w=(Date.now()/1000)%e.duration,d=Math.abs(e.currentTime-w);if(f||Math.min(d,e.duration-d)>.6)try{e.currentTime=w;}catch(x){}}
function ownRun(go){if(go&&!own)mkOwn();if(!own||own.want===go)return;own.want=go;to(own.g.gain,go?.85:0,.2);const e=own.el;if(go){align(true);e.play().catch(()=>{});}else setTimeout(()=>{if(own&&own.el===e&&!own.want)e.pause();},900);}
function ownBeat(){const o=own,n=now();if(n===o.at)return o.b;o.at=n;o.an.getByteFrequencyData(o.d);const v=(o.d[1]+o.d[2]+o.d[3])/3;o.hi=Math.max(v,o.hi-(o.hi-o.lo)*.004-.01);o.lo=Math.min(v,o.lo+(o.hi-o.lo)*.01+.01);return o.b=Math.max(0,Math.min(1,(v-o.lo)/Math.max(18,o.hi-o.lo)*1.5-.5));}
const spin=()=>{let u=(Date.now()/1000)%SET;for(let k=0;k<3;k++){const l=CLUB[k].len*2;if(u<l)return{k,at:u%CLUB[k].len};u-=l;}return{k:0,at:0};};
async function deck(k){if(clL>=0||now()<cAgain)return;clL=k;try{if(!clB||clB.k!==k){clB=null;const n=`tex/club${k}.mp3`,v=(window.TEXV||{})[n],r=await fetch(v?n+'?v='+v:n);if(!r.ok)throw Error(r.status);const d=await r.arrayBuffer();clB={k,b:await new Promise((ok,no)=>{const q=A.decodeAudioData(d,ok,no);if(q&&q.catch)q.catch(no);})};}
    clL=-1;const P=spin();if(P.k!==k||clT<.004){return;}eject();const s=A.createBufferSource(),g=A.createGain(),t=now()+.03,C=CLUB[k];s.buffer=clB.b;s.loop=true;s.loopStart=EDGE;s.loopEnd=EDGE+C.len;g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+.5);s.connect(g);g.connect(clF);s.start(t,EDGE+P.at);cc={k,s,g,t0:t-P.at};cBad=0;
  }catch(e){clL=-1;cAgain=now()+Math.min(30,3*++cBad);console.warn('клубная музыка не загрузилась',e);}}
function eject(){const c=cc;cc=null;if(!c)return;to(c.g.gain,0,.15);try{c.s.stop(now()+1);}catch(e){}}
// z: помещение, x y z камеры: насколько мы в клубе (0..1) и как громко его слышно
function club(){const p=place[0]==='r'?'w':place[0],u=p==='w'?1:p==='h'?Math.max(0,Math.min(1,(P0[2]-1.6)/5.6)):0;near=u*u*(3-2*u);const all=track>=3,lv=!on?0:all?Math.max(near,(FAR[p]||.6)*.62):p==='w'||p==='h'?Math.max(near,p==='h'?.05:0):THRU[p]||0,open=all||p==='w'?1:p==='h'?near:0,q=duckK*(now()<spk?.45:1),cv=lv*q*.80*Math.min(1,1.05/vol); // говорит второй игрок: музыка тише
  clT=lv;if(Math.abs(cv-clV)>.004||clV&&!cv){clV=cv;to(clG.gain,cv,.22);}const f=open>.98?18000:240*Math.pow(75,open),j=on&&!all?(1-near)*q:0;if(Math.abs(f/lastF-1)>.02||!lastF){lastF=f;to(clF.frequency,f,.2);}if(Math.abs(j-lastJ)>.004||j!==lastJ&&(!j||j===1)){lastJ=j;to(jukeG.gain,j,.25);} // пишем, только когда изменилось: иначе слышен треск
  
  if(track===4&&ownF&&!(own&&own.bad)){if(cc)eject();ownRun(lv>.004);return;}if(own&&own.want)ownRun(false);
  if(lv>.004){const k=spin().k;if(!cc||cc.k!==k)deck(k);}else if(cc&&p!=='w'&&p!=='h')eject();}
export const inClub=()=>on?near:0;
function guard(){if(document.hidden)return;if(A.state!=='running'){wake();return;}const n=now();if(n===clock){if(++stuck>1){stuck=0;A.suspend().then(()=>A.resume()).catch(()=>{});}}else stuck=0;clock=n;if(own&&own.want){if(own.el.paused)own.el.play().catch(()=>{});else align(false);}if(on&&!cur)song();
  const a=rms(tapIn),b=rms(tapOut),bad=!isFinite(a)||!isFinite(b);if(bad||a>1e-3&&b<1e-6){if(bad||++dead>1){dead=0;fixes++;if(bad){echo();try{jukeG.disconnect();}catch(e){}hush();music();song();}chain(fixes>3);}}else dead=0;}
export function start(M){
  if(A){A.resume();return;}talk(false);const AC=window.AudioContext||window.webkitAudioContext;
  try{A=new AC({latencyHint:'playback'});}catch(e){A=new AC();} // запас побольше: когда игра занята картинкой, звук не рвётся
  main=gain(vol,A.destination);mix=gain(1,main);out=A.createGain();out.gain.value=1;tapIn=tap(out);tapOut=tap(mix);chain();bed=gain(1,main);
  sfx=A.createBiquadFilter();sfx.type='lowpass';sfx.frequency.value=7500;sfx.Q.value=.3;sfx.connect(gain(LOUD,out));echo();
  noise('white',2,w=>w);noise('brown',5,(w,s)=>(s+.02*w)/1.02);
  loop(buf.brown,filt('lowpass',110,.5,gain(.035,bed))); // корпус гудит едва слышно
  shakeG=gain(0,bed);loop(buf.brown,filt('lowpass',95,.7,shakeG));
  if(M.fount){const p=pan([M.fount[0],.6,M.fount[2]],1.2,3,true);loop(buf.brown,filt('bandpass',620,.5,gain(.10,p)),1.3);} // вода, только рядом
  J=M.juke;music();clG=gain(0,mix);clF=filt('lowpass',240,.5,clG);song();setInterval(guard,900);A.onstatechange=()=>{if(A.state!=='running'&&!document.hidden)setTimeout(wake,300);};
  try{navigator.mediaDevices.addEventListener('devicechange',()=>setTimeout(wake,400));}catch(e){}
}
let lstT=-1;
export function listen(x,y,z,yaw){if(!A||!isFinite(x+y+z+yaw))return;P0=[x,y,z];YAW=yaw;const n=now();if(n-lstT<.045)return;lstT=n;for(const q of LIVE)if(n>q.end)LIVE.delete(q);else spot(q);}
// z: помещение, drv: игрок за рулём или в игре
let shk=0;export function frame(t,shake,z='h',drv=false){if(!A)return;club();if(z!==place||drv!==busy){place=z;busy=drv;to(farG.gain,(FAR[z[0]]||.6)*.56*(drv&&z==='d'?.6:1),.5);}if(Math.abs(shake-shk)>.03||!shake&&shk){shk=shake;to(shakeG.gain,shake*.5,.25);}}
function bell(p,f,v,at=0){const t=now()+at,o=pan(p,1.8,1.4);for(const[k,a,d]of[[1,1,.35],[2.76,.5,.16],[4.1,.22,.07]]){const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*a,t+.002);g.gain.exponentialRampToValueAtTime(1e-4,t+d);g.connect(o);osc('sine',f*k,g,t,t+d+.05);}setTimeout(()=>o.disconnect(),(at+2.5)*1000);}
export function clink(big){if(!A)return;const n=big?9:1;for(let i=0;i<n;i++)bell([11.6,1+Math.random()*1.7,-5.8+Math.random()*7],1700+Math.random()*1500,big?.03:.016,big?Math.pow(Math.random(),1.3)*2.4:0);}
export function stepSound(grate,v=1){if(!A)return;const t=now();thud(t,.075*v,grate?900+Math.random()*200:260+Math.random()*90,grate?1.6:.9,grate?.09:.08,sfx);beep(t,grate?230:96,grate?190:62,(grate?.030:.045)*v,.08,'sine',sfx);}
export function click(){if(!A)return;beep(now(),660,620,.05,.09,'sine',sfx);}

// удар: 1 в долю, дальше спадает. В клубе по клубной бочке, иначе по автомату
export const beat=()=>{if(!A||!on)return 0;if(ownPlays())return ownBeat();const c=cc&&(near>.5||track>=3)?cc:cur;return c?Math.max(0,1-(((now()-c.t0)*(c===cc?CLUB:SONG)[c.k].bpm/60)%1)*2.5):0;};
export const clubBeat=()=>A&&on&&ownPlays()?[ownBeat(),20,126]:A&&on&&cc?[Math.max(0,1-(((now()-cc.t0)*CLUB[cc.k].bpm/60)%1)*2.2),(now()-cc.t0)/(240/CLUB[cc.k].bpm)%48,CLUB[cc.k].bpm]:null;
export function juke(o,k){const was=on,wk=track;on=o;track=k;if(!A)return;if(clG)club();if(!o||k>=3){hush();if(!o)eject();return;}if(!was||wk!==k){again=0;song();}}
let off=false;export function mute(m){off=!!m;if(A)main.gain.setTargetAtTime(m?0:vol,now(),.03);}
// привет при входе: короткий корабельный колокол, чтобы сразу было понятно, что звук есть
export async function hello(){wake();for(let i=0;i<20&&A.state!=='running';i++)await new Promise(r=>setTimeout(r,150));if(A.state!=='running'||off)return;const t=now()+.15,o=gain(.5,main);thud(t,.5,900,.4,.7,o);for(const[k,f]of[[.18,523],[.36,659],[.54,988]])for(const[m,a,d]of[[1,.34,1.5],[2.01,.13,.9],[3.02,.05,.5]])beep(t+k,f*m,f*m,a,d,'sine',o);setTimeout(()=>o.disconnect(),3500);}
export function volume(v){vol=v;mute(off);}
// ── игры: шары, карты, выстрелы, монеты ──
function thud(t,v,f,q,d,to){v=v/(1+v*.5);const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+Math.min(.004,d*.2));g.gain.exponentialRampToValueAtTime(1e-4,t+d);g.connect(to);const s=A.createBufferSource();s.buffer=buf.white;s.connect(filt('bandpass',f,q,g));s.start(t,Math.random(),d+.05);}
function beep(t,f0,f1,v,d,ty,to){const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.004);g.gain.exponentialRampToValueAtTime(1e-4,t+d);g.connect(to);const o=osc(ty,f0,g,t,t+d+.03);o.frequency.setValueAtTime(f0,t);if(f1!==f0)o.frequency.exponentialRampToValueAtTime(Math.max(20,f1),t+d);}
export function crowd(){}
// мазок: щетина, карандаш, баллончик; громкость по скорости руки
// тяга корабля на мостике и гул прыжка
let thG=null,wpG;export function thrust(v,w=0){if(!A)return;if(!thG){if(!v&&!w)return;thG=gain(0,sfx);loop(buf.brown,filt('lowpass',150,.6,thG));wpG=gain(0,sfx);loop(buf.brown,filt('bandpass',300,.7,wpG),1.5);}to(thG.gain,v*.16,.25);to(wpG.gain,w*.14,.3);}
let brG=null,brF;export function brush(v,f=700){if(!A)return;if(!brG){if(!v)return;brG=gain(0,sfx);brF=filt('bandpass',f,.7,brG);loop(buf.white,brF,.9);}if(f)brF.frequency.setTargetAtTime(f,now(),.03);brG.gain.setTargetAtTime(v*.022,now(),v?.035:.07);}
const roar=(t,o,v,f)=>{for(const[q,a,d]of[[f,.42,2.6],[f*1.9,.25,2.1],[f*.6,.3,2.8]]){const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*v,t+.18);g.gain.exponentialRampToValueAtTime(1e-3,t+d);g.connect(o);const s=A.createBufferSource();s.buffer=buf.white;s.connect(filt('bandpass',q,1.1,g));s.start(t,Math.random(),d);}};
const NOP=()=>{},FX={
  sizz:(t,o,v)=>{for(let i=0;i<4;i++)thud(t+i*.2+Math.random()*.08,.022*v,2400+Math.random()*900,.8,.2,o);},blip:(t,o,v)=>{beep(t,880,1320,.07*v,.07,'triangle',o);beep(t+.07,1320,1760,.05*v,.09,'triangle',o);},ready:(t,o,v)=>{for(const[k,f]of[[0,660],[.12,880],[.24,1320]])beep(t+k,f,f,.09*v,.22,'triangle',o);},zap:(t,o,v)=>{beep(t,240,1500,.10*v,.12,'sawtooth',filt('lowpass',2400,1,o));thud(t,.10*v,2600,1.2,.09,o);},
  rynda:(t,o,v)=>{for(const k of[0,.42])for(const[f,a,d]of[[784,1,2.6],[1571,.5,1.7],[2360,.28,1.0],[3190,.16,.6],[4240,.08,.35]])beep(t+k,f,f*.999,.13*a*v,d,'sine',o);},
  jump:(t,o,v)=>{beep(t,60,420,.20*v,1.5,'sawtooth',filt('lowpass',900,2,o));beep(t,120,1700,.06*v,1.55,'triangle',o);thud(t+1.5,.75*v,130,.7,1.3,o);thud(t+1.5,.30*v,900,.5,.9,o);},arrive:(t,o,v)=>{thud(t,.70*v,110,.7,1.2,o);beep(t,900,70,.10*v,1.1,'sawtooth',filt('lowpass',1100,1.5,o));for(const[k,f]of[[.5,523],[.66,659],[.82,784],[.98,1046]])beep(t+k,f,f,.06*v,.5,'triangle',o);},
  knock:(t,o,v)=>{for(const k of[0,.17,.34]){thud(t+k,.34*v,340,1.1,.06,o);beep(t+k,240,120,.10*v,.05,'triangle',o);}},air:(t,o,v)=>{thud(t,.20*v,1800,.5,1.1,o);thud(t+.05,.12*v,520,.6,1.0,o);},
  crank:(t,o,v)=>{for(let i=0;i<4;i++){thud(t+i*.16,.10*v,240,.6,.12,o);beep(t+i*.16,92,70,.05*v,.12,'sawtooth',o);}thud(t+.68,.22*v,420,.6,.4,o);},
  roar:(t,o,v)=>{roar(t,o,v*.28,560);},ooh:(t,o,v)=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*v,t+.15);g.gain.exponentialRampToValueAtTime(1e-3,t+1.1);g.connect(o);const f=filt('bandpass',620,2.4,g),s=A.createBufferSource();f.frequency.linearRampToValueAtTime(330,t+1);s.buffer=buf.white;s.connect(f);s.start(t,Math.random(),1.2);},
  laugh:NOP,clap:(t,o,v)=>{for(let i=0;i<9;i++)thud(t+i*.13+Math.random()*.04,.10*v,1500+Math.random()*600,1.2,.05,o);},ovation:(t,o,v)=>{ // зал хлопает: каждый в своём темпе, сверху пара возгласов и свист
    for(let p=0;p<7;p++){const w=.17+Math.random()*.09,s=Math.random()*.35,f=1100+Math.random()*1300;for(let i=0;i<14;i++){const u=s+i*w+Math.random()*.03;if(u<2.9)thud(t+u,.055*v*Math.min(1,u/.3+.2)*Math.min(1,(3-u)/.9),f,1.1,.045,o);}}
    for(const[u,a,b]of[[.35,420,560],[.8,310,470]])beep(t+u,a,b,.035*v,.34,'sawtooth',filt('bandpass',900,1.4,o));beep(t+1.25,1500,2500,.022*v,.18,'sine',o);beep(t+1.46,2500,1700,.022*v,.26,'sine',o);},puff:(t,o,v)=>{thud(t,.03*v,700,.6,.7,o);},bubble:(t,o,v)=>{for(let u=.1;u<2.1;u+=.045+Math.random()*.10){const f=110+Math.random()*130;beep(t+u,f,f*1.9,.055*v*(.5+Math.random()*.6),.045+Math.random()*.03,'sine',o);}thud(t,.02*v,420,.7,2.1,o);},blow:(t,o,v)=>{thud(t,.045*v,900,.5,1.7,o);},gulp:(t,o)=>{beep(t,190,330,.10,.09,'sine',o);beep(t+.22,170,300,.10,.09,'sine',o);},clinkG:(t,o,v)=>{for(const[k,a]of[[1,.12],[2.7,.06],[4.2,.03]])beep(t,2100*k,2100*k,a*v,.5,'sine',o);},
  kiss:(t,o)=>{beep(t,900,1500,.05,.05,'sine',o);thud(t+.04,.12,2600,2,.04,o);[659,784,988].forEach((f,i)=>beep(t+.12+i*.1,f,f,.05,.6,'sine',o));},reel:(t,o,v)=>{thud(t,.09*v,1400,3,.03,o);},stop:(t,o,v)=>{thud(t,.22*v,420,1.5,.07,o);beep(t,180,120,.12*v,.07,'triangle',o);},lever:(t,o)=>{for(let i=0;i<5;i++)thud(t+i*.05,.12,900+i*120,3,.03,o);beep(t+.3,140,90,.14,.1,'triangle',o);},
  siren:(t,o)=>{for(let i=0;i<5;i++){beep(t+i*.5,620,1240,.10,.26,'square',filt('lowpass',2200,.6,o));beep(t+i*.5+.25,1240,620,.10,.26,'square',filt('lowpass',2200,.6,o));}},rain:(t,o)=>{for(let i=0;i<42;i++)beep(t+i*.065+Math.random()*.04,1500+Math.random()*1900,1400,.045,.11,'triangle',o);},tick:(t,o,v)=>{beep(t,1900,1500,.07*v,.025,'square',o);},rball:(t,o,v)=>{thud(t,.12*v,2900,2,.035,o);beep(t,1700,1300,.05*v,.04,'sine',o);},robo:(t,o,v)=>{for(let i=0;i<4;i++){const f=420+Math.random()*380;beep(t+i*.09,f,f*(.9+Math.random()*.25),.026*v,.08,'sine',o);}},servo:NOP,
  up:(t,o)=>{beep(t,330,660,.07,.12,'square',o);},boost:(t,o)=>{beep(t,160,900,.09,.5,'sawtooth',filt('lowpass',1500,.8,o));},bust:(t,o)=>{thud(t,.4,260,.5,.6,o);beep(t,300,40,.2,.6,'sawtooth',filt('lowpass',900,.6,o));},
  ball:(t,o,v)=>{beep(t,2300,1900,.16*v,.05,'sine',o);thud(t,.10*v,3800,1.2,.025,o);},cue:(t,o,v)=>{thud(t,.22*v,1500,1.5,.05,o);beep(t,420,260,.12*v,.06,'triangle',o);},rail:(t,o,v)=>{beep(t,150,90,.22*v,.11,'sine',o);thud(t,.05*v,500,1,.05,o);},pot:(t,o,v)=>{beep(t,210,80,.25*v,.16,'sine',o);for(let i=0;i<4;i++)thud(t+.09+i*.07,.08*v,700-i*90,2,.05,o);},
  card:(t,o)=>{thud(t,.16,2600,.8,.05,o);thud(t+.03,.08,900,1,.04,o);},shuf:(t,o)=>{for(let i=0;i<9;i++)thud(t+i*.035,.07+.03*Math.random(),2200+i*160,1,.03,o);},
  coin:(t,o)=>{for(const[i,f]of[1320,1760,2350].entries())beep(t+i*.07,f,f,.09,.22,'triangle',o);},lose:(t,o)=>{beep(t,330,220,.12,.3,'triangle',o);beep(t+.22,247,147,.12,.45,'triangle',o);},win:(t,o)=>{[523,659,784,1047].forEach((f,i)=>beep(t+i*.09,f,f,.11,.35,'triangle',o));},
  shot:(t,o)=>{thud(t,.42,190,.8,.16,o);thud(t,.24,2900,.7,.045,o);beep(t,980,70,.13,.17,'sawtooth',filt('lowpass',2400,.8,o));beep(t+.05,240,120,.05,.16,'triangle',o);},
  // кошка: мяу голосом с двумя призвуками, хруст, лакание, когти
  meow:(t,o,v)=>{const b=.9+Math.random()*.25,d=.55+Math.random()*.25,s=A.createOscillator(),g=A.createGain(),l=A.createOscillator(),lg=A.createGain();s.type='sawtooth';s.frequency.setValueAtTime(430*b,t);s.frequency.linearRampToValueAtTime(760*b,t+d*.32);s.frequency.exponentialRampToValueAtTime(390*b,t+d);l.frequency.value=6.5;lg.gain.value=9;l.connect(lg);lg.connect(s.frequency);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.34*v,t+.07);g.gain.setValueAtTime(.34*v,t+d*.5);g.gain.exponentialRampToValueAtTime(1e-3,t+d);for(const[f0,f1,q,k]of[[700,1150,5,1],[2100,1500,6,.55],[3300,2800,7,.22]]){const f=filt('bandpass',f0,q,g),m=A.createGain();f.frequency.setValueAtTime(f0,t);f.frequency.linearRampToValueAtTime(f1,t+d*.4);f.frequency.linearRampToValueAtTime(f0*.7,t+d);m.gain.value=k;s.connect(m);m.connect(f);}g.connect(o);s.start(t);l.start(t);s.stop(t+d+.05);l.stop(t+d+.05);},crunch:(t,o,v)=>{thud(t,.10*v,2600+Math.random()*900,2,.03,o);thud(t+.05,.05*v,1500,2,.03,o);},lap:(t,o,v)=>{beep(t,520,760,.03*v,.05,'sine',o);thud(t,.03*v,1800,2,.03,o);},scratch:(t,o,v)=>{for(let i=0;i<4;i++)thud(t+i*.028,.09*v,3100+i*160,1.2,.04,o);},paw:(t,o,v)=>{thud(t,.05*v,420,1,.03,o);},hop2:(t,o,v)=>{thud(t,.16*v,260,.9,.06,o);},punch:(t,o,v)=>{thud(t,.55*v,150,.8,.13,o);thud(t,.30*v,900,1.1,.05,o);thud(t+.004,.16*v,2600,1,.022,o);beep(t,170,60,.16*v,.12,'triangle',o);},glove:(t,o,v)=>{thud(t,.34*v,420,1,.07,o);thud(t,.10*v,1700,1,.03,o);},whoosh:(t,o,v)=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.09*v,t+.06);g.gain.exponentialRampToValueAtTime(1e-3,t+.2);g.connect(o);const s=A.createBufferSource(),f=filt('bandpass',500,1.2,g);f.frequency.setValueAtTime(420,t);f.frequency.exponentialRampToValueAtTime(1700,t+.13);s.buffer=buf.white;s.connect(f);s.start(t,Math.random());s.stop(t+.22);},fall:(t,o,v)=>{thud(t+.22,.6*v,95,.7,.3,o);thud(t+.24,.25*v,420,1,.12,o);thud(t+.46,.22*v,120,.8,.16,o);},bell:(t,o,v)=>{for(let i=0;i<3;i++)for(const[k,a]of[[1,.20],[2.41,.11],[4.2,.05]])beep(t+i*.26,740*k,740*k,a*v,1.1,'sine',o);},mark:(t,o,v)=>{thud(t,.12*v,2300,1.4,.05,o);beep(t,1900,700,.03*v,.06,'square',o);},tin:(t,o)=>{for(const f of[980,1610,2740])beep(t,f*(.96+Math.random()*.08),f,.07,.12,'square',o);thud(t,.15,3000,1,.05,o);},ding:(t,o)=>{for(const[k,a]of[[1,.2],[2.76,.09],[5.4,.04]])beep(t,880*k,880*k,a,1.2,'sine',o);},crash:(t,o)=>{for(let i=0;i<6;i++)beep(t+Math.random()*.12,2000+Math.random()*3500,1800,.05,.12,'sine',o);thud(t,.2,5200,.7,.12,o);},quack:(t,o)=>{beep(t,520,330,.13,.12,'sawtooth',o);},
  sip:(t,o)=>{for(let i=0;i<3;i++){beep(t+i*.28,300+i*30,520,.05,.12,'sine',o);thud(t+i*.28,.05,900,3,.12,o);}},pour:(t,o)=>{for(let i=0;i<12;i++)beep(t+i*.07,420+i*38,470+i*38,.035,.06,'sine',o);thud(t,.05,2600,.6,.9,o);},purr:(t,o)=>{const g=A.createGain(),m=gain(.5,g),l=gain(.45,m.gain),n=A.createBufferSource();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.5,t+.4);g.gain.linearRampToValueAtTime(0,t+2.6);g.connect(o);osc('sine',23,l,t,t+2.7);n.buffer=buf.brown;n.loop=true;n.connect(filt('lowpass',330,.5,m));n.start(t,Math.random()*3);n.stop(t+2.7);},meow:(t,o)=>{const g=filt('bandpass',1500,2,o);beep(t,620,880,.14,.22,'sawtooth',g);beep(t+.2,860,480,.14,.34,'sawtooth',g);},
  slide:(t,o,v)=>{const g=A.createGain();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(.16*v,t+.06);g.gain.linearRampToValueAtTime(.05*v,t+.3);g.gain.exponentialRampToValueAtTime(1e-3,t+.5);g.connect(o);const s=A.createBufferSource(),f=filt('bandpass',900,1.4,g);f.frequency.setValueAtTime(500,t);f.frequency.linearRampToValueAtTime(1900,t+.34);s.buffer=buf.white;s.connect(f);s.start(t,Math.random(),.55);thud(t+.36,.3*v,240,1.3,.09,o);},gate:(t,o,v)=>{thud(t,.5*v,120,1,.2,o);for(let i=0;i<26;i++)thud(t+.12+i*.085,.10*v,300+(i%2)*240,2.2,.05,o);roar(t,o,v*.18,220);thud(t+2.5,.5*v,90,1,.3,o);},
  hug:(t,o)=>{[392,494,587].forEach((f,i)=>beep(t+i*.12,f,f,.06,.7,'sine',o));},hop:(t,o)=>{beep(t,200,520,.08,.14,'sine',o);},tv:(t,o)=>{thud(t,.1,2000,.6,.12,o);beep(t,120,70,.1,.08,'square',o);}};
// планета: ветер снаружи (w) и дыхание в маске; tele: заряд луча
let wdG=null,wdF;export function wind(w){if(!A)return;if(!wdG){if(!w)return;wdG=gain(0,sfx);wdF=filt('bandpass',420,.55,wdG);loop(buf.brown,wdF,1.1);const l=A.createOscillator(),lg=gain(210,wdF.frequency),l2=A.createOscillator(),g2=gain(.05,wdG.gain);l.frequency.value=.13;l.connect(lg);l.start();l2.frequency.value=.21;l2.connect(g2);l2.start();}to(wdG.gain,w*.20,.5);}
FX.breath=(t,o,v)=>{for(const[k,f0,f1,d,a]of[[0,700,1250,1.05,.050],[1.45,1000,480,1.35,.062]]){const g=A.createGain(),f=filt('bandpass',f0,1.3,g),s=A.createBufferSource();g.gain.setValueAtTime(0,t+k);g.gain.linearRampToValueAtTime(a*v,t+k+d*.45);g.gain.linearRampToValueAtTime(0,t+k+d);g.connect(o);f.frequency.setValueAtTime(f0,t+k);f.frequency.linearRampToValueAtTime(f1,t+k+d);s.buffer=buf.white;s.connect(f);s.start(t+k,Math.random(),d);}thud(t+1.42,.05*v,1500,1.6,.05,o);};
FX.tele=(t,o,v)=>{beep(t,70,520,.13*v,1.75,'sawtooth',filt('lowpass',1100,1.4,o));beep(t,220,1760,.05*v,1.75,'triangle',o);for(let i=0;i<9;i++)beep(t+.12+i*.17,440*Math.pow(1.122,i),440*Math.pow(1.122,i),.035*v,.16,'triangle',o);thud(t+1.62,.42*v,900,.5,.5,o);};
FX.squeak=(t,o,v)=>{const k=.9+Math.random()*.3;beep(t,900*k,1500*k,.09*v,.09,'sine',o);beep(t+.12,1300*k,1900*k,.08*v,.12,'sine',o);beep(t+.27,1700*k,1100*k,.05*v,.16,'triangle',o);};
// арена: выстрелы пяти видов оружия, роботы, взрывы, гонг, трибуны
FX.g1=(t,o,v)=>{thud(t,.26*v,1500,.9,.05,o);beep(t,520,150,.10*v,.05,'square',filt('lowpass',2200,.8,o));};
FX.g2=(t,o,v)=>{thud(t,.62*v,420,.6,.20,o);thud(t,.34*v,2100,.7,.09,o);beep(t,170,48,.30*v,.16,'sine',o);thud(t+.34,.12*v,1700,2.4,.05,o);thud(t+.44,.14*v,1100,2.4,.05,o);};
FX.g3=(t,o,v)=>{beep(t,1900,210,.16*v,.26,'sawtooth',filt('lowpass',3600,1.6,o));beep(t,940,120,.14*v,.34,'triangle',o);thud(t,.40*v,3000,.6,.10,o);};
FX.g4=(t,o,v)=>{beep(t,190,520,.24*v,.11,'sine',o);thud(t,.30*v,600,.8,.10,o);beep(t+.05,880,1320,.05*v,.10,'triangle',o);};
// новые пушки: выстрелы
FX.g5=(t,o,v)=>{thud(t,.80*v,210,.6,.34,o);thud(t,.42*v,2600,.6,.07,o);beep(t,210,42,.36*v,.24,'sine',o);beep(t+.02,1250,1180,.06*v,.30,'triangle',o);for(let i=0;i<3;i++)thud(t+.20+i*.05,.07*v,2100+i*300,3,.03,o);};
FX.g6=(t,o,v)=>{thud(t,.30*v,760,.7,.055,o);thud(t,.16*v,3200,.8,.03,o);beep(t,240,90,.13*v,.05,'square',filt('lowpass',1400,.8,o));};
FX.g7=(t,o,v)=>{for(let i=0;i<3;i++){const k=t+i*.09;thud(k,.26*v,900,.5,.26,o);beep(k,340,900,.08*v,.20,'sawtooth',filt('bandpass',900,2,o));beep(k+.02,210,260,.07*v,.34,'sawtooth',filt('lowpass',900,2,o));}};
FX.g8=(t,o,v)=>{thud(t,.20*v,420,.35,.20,o);thud(t+.02,.10*v,1500,.5,.14,o);};
FX.g9=(t,o,v)=>{beep(t,520,1150,.16*v,.07,'sine',o);thud(t,.24*v,1100,.8,.07,o);beep(t+.06,1900,2500,.05*v,.10,'sine',o);};
FX.g10=(t,o,v)=>{thud(t,.44*v,360,.7,.14,o);beep(t,1800,2700,.09*v,.34,'triangle',o);beep(t,905,1340,.05*v,.30,'sawtooth',filt('bandpass',2000,3,o));};
FX.g11=(t,o,v)=>{for(let i=0;i<3;i++)thud(t+i*.022,.20*v,2400+Math.random()*2600,1.6,.03,o);beep(t,420+Math.random()*200,90,.09*v,.09,'sawtooth',filt('bandpass',1500,1.4,o));};
FX.g12=(t,o,v)=>{beep(t,150,420,.26*v,.09,'sine',o);thud(t,.26*v,520,.9,.08,o);beep(t+.05,700,1400,.05*v,.07,'sine',o);};
FX.g13=(t,o,v)=>{const f=filt('lowpass',1900,1.2,o);for(const[q,a]of[[185,.20],[233,.16],[277,.15],[370,.10]])beep(t,q,q*.93,a*v,.55,'sawtooth',f);thud(t,.5*v,260,.5,.30,o);};
FX.g14=(t,o,v)=>{beep(t,1500,120,.22*v,.5,'sawtooth',filt('lowpass',2600,1.6,o));beep(t,760,60,.30*v,.6,'sine',o);thud(t,.6*v,420,.5,.35,o);[1318,1976,2637].forEach((q,i)=>beep(t+.04+i*.04,q,q*.5,.06*v,.5,'triangle',o));};
// что с ними бывает: серия, отскок, пар, лёд, пила, конфета, звезда, гильза
FX.seven=(t,o,v)=>{thud(t,.5*v,300,.6,.25,o);[880,1320,1760].forEach((f,i)=>beep(t+i*.03,f,f*1.01,.11*v,.22,'triangle',o));};
FX.ping=(t,o,v)=>{const f=2100+Math.random()*900;beep(t,f,f*.62,.13*v,.22,'sine',o);beep(t,f*1.5,f*1.1,.05*v,.12,'triangle',o);thud(t,.14*v,3400,2,.03,o);};
FX.steam=(t,o,v)=>{thud(t,.40*v,3200,.4,1.3,o);thud(t,.18*v,900,.5,.9,o);beep(t,900,300,.06*v,.4,'sine',o);};FX.spin=(t,o,v)=>{beep(t,60,210,.10*v,.7,'sawtooth',filt('lowpass',700,2,o));for(let i=0;i<9;i++)thud(t+.55*Math.sqrt(i/9),.07*v,1500,2.5,.03,o);};
FX.freeze=(t,o,v)=>{[2093,2637,3136,3951].forEach((f,i)=>beep(t+i*.035,f,f*.98,.08*v,.34,'triangle',o));for(let i=0;i<6;i++)thud(t+i*.03,.12*v,3800+Math.random()*2200,2.5,.05,o);};
FX.crackle=(t,o,v)=>{for(let i=0;i<7;i++)thud(t+i*.03+Math.random()*.02,.12*v,2600+Math.random()*3000,3,.04,o);};FX.shatter=(t,o,v)=>{thud(t,.4*v,2600,.5,.22,o);for(let i=0;i<14;i++){const f=2400+Math.random()*3800;beep(t+.01+i*.025+Math.random()*.02,f,f*.96,.055*v,.14,'sine',o);}};
FX.splat=(t,o,v)=>{thud(t,.32*v,620,.8,.10,o);beep(t,420,140,.14*v,.09,'sine',o);beep(t+.03,2400,2900,.04*v,.12,'sine',o);};FX.stick=(t,o,v)=>{beep(t,300,120,.16*v,.06,'sine',o);thud(t,.16*v,900,1.4,.05,o);};
FX.pop=(t,o,v)=>{beep(t,260,980,.16*v,.08,'sine',o);for(let i=0;i<5;i++)beep(t+.05+i*.04,900+Math.random()*900,1500,.05*v,.07,'triangle',o);};FX.cut=(t,o,v)=>{thud(t,.34*v,3000,1.1,.10,o);beep(t,1500,900,.12*v,.12,'sawtooth',filt('bandpass',2400,2,o));};
FX.nova=(t,o,v)=>{beep(t,70,30,.5*v,.9,'sine',o);thud(t,.85*v,150,.5,.75,o);thud(t,.4*v,1900,.4,.5,o);[523,784,1046,1568].forEach((f,i)=>beep(t+.05+i*.05,f*2,f,.09*v,.7,'triangle',o));};FX.shell=(t,o,v)=>{const f=3600+Math.random()*1200;beep(t,f,f*.97,.10*v,.07,'sine',o);beep(t+.06,f*1.1,f,.05*v,.05,'sine',o);};
FX.pump=(t,o,v)=>{thud(t,.30*v,1100,1.8,.06,o);thud(t+.13,.34*v,1600,2,.06,o);};FX.crate=(t,o,v)=>{beep(t,1400,260,.10*v,.42,'sine',o);thud(t+.42,.6*v,200,.6,.3,o);[659,880,1175].forEach((f,i)=>beep(t+.5+i*.08,f,f,.09*v,.25,'triangle',o));};
// перезарядка у каждой своя: щелчки по времени [секунда, высота, сила, звон]
const CL=L=>(t,o,v)=>{for(const[u,f,a,b]of L){thud(t+u,a*v,f,2.2,.05,o);if(b)beep(t+u,b,b*.8,a*.4*v,.09,'triangle',o);}};
Object.assign(FX,{r_blaster:CL([[.14,1300,.20],[.60,900,.26],[.66,2200,.14,900],[.86,1700,.22]]),r_gun1:CL([[.15,800,.24],[.95,600,.34],[1.02,1900,.16],[1.28,1500,.24],[1.38,2000,.2]]),r_gun2:CL([[.20,1200,.22,420],[.25,1900,.14]]),
  r_gun3:(t,o,v)=>{CL([[.18,1500,.18],[1.14,1100,.26],[1.5,2100,.18]])(t,o,v);beep(t+1.2,200,1500,.08*v,.5,'sawtooth',filt('lowpass',2600,2,o));},r_gun4:(t,o,v)=>{CL([[.1,700,.14],[1.2,500,.22]])(t,o,v);FX.squeak(t+1.15,o,.9*v);},
  r_gun5:CL([[.10,1500,.22],[.45,2600,.10,2100],[.52,2900,.09,2500],[.58,2400,.10,1900],[.92,900,.24],[1.26,700,.34],[1.40,2300,.10],[1.46,2300,.09],[1.52,2300,.08],[1.58,2300,.07]]),r_gun6:CL([[.26,700,.26],[1.60,480,.40],[1.72,1500,.2],[2.0,1900,.12],[2.1,1900,.12],[2.2,1900,.12],[2.3,1900,.12],[2.42,1400,.22]]),
  r_gun7:(t,o,v)=>{CL([[.2,800,.2],[1.26,600,.3],[1.6,1800,.2]])(t,o,v);for(let i=0;i<7;i++)beep(t+1.3+i*.06,180+i*26,200+i*26,.05*v,.05,'sawtooth',filt('lowpass',900,2,o));},r_gun8:(t,o,v)=>{CL([[.16,1100,.16],[.3,1100,.16],[1.1,700,.26],[1.2,1100,.14],[1.3,1100,.14]])(t,o,v);thud(t+1.32,.22*v,2600,.5,.4,o);beep(t+1.5,160,420,.10*v,.2,'sawtooth',filt('lowpass',900,2,o));},
  r_gun9:(t,o,v)=>{CL([[.1,1900,.12,1400],[1.3,1600,.16,1100]])(t,o,v);for(let i=0;i<3;i++)beep(t+.95+i*.09,420-i*40,240,.13*v,.08,'sine',o);},r_gun10:(t,o,v)=>{CL([[.5,1700,.26,1500]])(t,o,v);for(const u of[.95,1.35])beep(t+u,70,u>1?260:130,.20*v,.28,'sawtooth',filt('lowpass',900,2,o));beep(t+1.6,110,150,.12*v,.4,'sawtooth',filt('lowpass',700,2,o));},
  r_gun11:(t,o,v)=>{CL([[.16,1300,.14],[1.12,900,.22,700]])(t,o,v);FX.bubble&&beep(t+1.2,180,520,.10*v,.14,'sine',o);beep(t+1.34,220,640,.09*v,.14,'sine',o);beep(t+1.45,300,1200,.06*v,.25,'sawtooth',filt('bandpass',1500,2,o));},r_gun12:(t,o,v)=>{CL([[.1,1500,.12],[1.08,800,.24]])(t,o,v);for(let i=0;i<7;i++)thud(t+.62+i*.05+Math.random()*.02,.10*v,1700+Math.random()*900,3,.03,o);},
  r_gun13:(t,o,v)=>{for(const[u,f]of[[.25,233],[.62,262],[1.0,311]]){thud(t+u,.24*v,600,.5,.26,o);beep(t+u,f,f*1.04,.10*v,.24,'sawtooth',filt('lowpass',1100,1,o));}},r_gun14:(t,o,v)=>{CL([[.2,1600,.12,1800],[1.4,900,.18,1200]])(t,o,v);[392,523,659,988].forEach((f,i)=>beep(t+1.42+i*.10,f,f,.08*v,.5,'sine',o));}});
FX.reload=(t,o,v)=>{thud(t,.16*v,1500,2.6,.05,o);thud(t+.16,.10*v,700,2,.06,o);};FX.loaded=(t,o,v)=>{thud(t,.22*v,1900,2.4,.045,o);beep(t+.03,700,900,.05*v,.06,'triangle',o);};FX.dry=(t,o,v)=>{thud(t,.12*v,2600,3,.03,o);};
// движения в бою: двойной прыжок, кувырок, рывок, замах, кулак, удар о землю
FX.hop2=(t,o,v)=>{beep(t,260,620,.10*v,.13,'sine',o);thud(t,.20*v,900,.6,.12,o);};
FX.roll=(t,o,v)=>{thud(t,.20*v,620,.7,.22,o);thud(t+.16,.24*v,240,.7,.14,o);thud(t+.30,.12*v,900,.9,.10,o);};
FX.star=(t,o,v)=>{[1318,1568,2093,2637].forEach((f,i)=>beep(t+i*.045,f,f*1.02,.10*v,.26,'triangle',o));thud(t,.12*v,5200,.7,.30,o);beep(t,420,900,.07*v,.22,'sine',o);};
FX.starhit=(t,o,v)=>{beep(t,1760+Math.random()*500,1100,.13*v,.16,'triangle',o);thud(t,.20*v,1900,.6,.07,o);};
FX.hole=(t,o,v)=>{const f=filt('lowpass',260,3,o);f.frequency.setValueAtTime(180,t);f.frequency.linearRampToValueAtTime(900,t+2.9);beep(t,46,92,.34*v,3,'sawtooth',f);beep(t,49,97,.28*v,3,'sawtooth',f);for(let i=0;i<9;i++)thud(t+i*.32,.10*v,300+i*90,1.4,.34,o);};
FX.implode=(t,o,v)=>{beep(t,90,760,.16*v,.10,'sine',o);thud(t+.09,.8*v,150,.6,.55,o);beep(t+.09,130,32,.4*v,.5,'sine',o);beep(t+.10,1400,300,.08*v,.4,'triangle',o);};
FX.mete=(t,o,v)=>{beep(t,1900,300,.09*v,.75,'sine',o);thud(t,.14*v,900,.5,.7,o);};
FX.ram=(t,o,v)=>{thud(t,.5*v,520,.5,.42,o);beep(t,110,260,.26*v,.34,'sawtooth',filt('lowpass',700,2,o));thud(t+.05,.24*v,2100,.5,.34,o);};
FX.quake=(t,o,v)=>{beep(t,70,24,.5*v,.9,'sine',o);thud(t,.8*v,90,.5,.8,o);for(let i=0;i<9;i++)thud(t+.08+i*.07,.14*v,240+Math.random()*900,1,.14,o);};
FX.over=(t,o,v)=>{beep(t,110,440,.20*v,.5,'sawtooth',filt('lowpass',1600,2,o));beep(t+.10,220,880,.10*v,.5,'square',filt('lowpass',1900,1,o));thud(t+.42,.4*v,260,.6,.4,o);beep(t+.45,880,880,.10*v,.6,'triangle',o);};
FX.ready=(t,o,v)=>{beep(t,784,784,.12*v,.16,'triangle',o);beep(t+.11,1175,1175,.14*v,.34,'triangle',o);};
FX.dash=(t,o,v)=>{thud(t,.34*v,1700,.45,.20,o);beep(t,900,210,.06*v,.20,'sawtooth',filt('lowpass',1500,1,o));};
FX.swing=(t,o,v)=>{thud(t+.02,.20*v,1250,.55,.13,o);};
FX.fist=(t,o,v)=>{thud(t,.62*v,210,.7,.16,o);thud(t,.30*v,1500,.8,.06,o);beep(t,150,60,.22*v,.12,'sine',o);beep(t+.01,1700,1500,.05*v,.10,'triangle',o);};
FX.pound=(t,o,v)=>{thud(t,.95*v,120,.6,.48,o);beep(t,92,30,.46*v,.46,'sine',o);thud(t,.34*v,800,.5,.24,o);for(let i=0;i<6;i++)thud(t+.10+i*.06+Math.random()*.05,.06*v,1000+Math.random()*2200,2,.05,o);};
FX.pew=(t,o,v)=>{beep(t,760,250,.12*v,.16,'triangle',o);thud(t,.08*v,1800,1.2,.06,o);};FX.lob=(t,o,v)=>{thud(t,.34*v,260,.8,.16,o);beep(t,240,420,.10*v,.22,'sine',o);};
FX.bang=(t,o,v)=>{thud(t,.85*v,170,.6,.55,o);thud(t,.42*v,900,.5,.28,o);beep(t,120,34,.34*v,.42,'sine',o);for(let i=0;i<4;i++)thud(t+.12+i*.07+Math.random()*.04,.07*v,1600+Math.random()*1800,2.5,.05,o);};
FX.wreck=(t,o,v)=>{thud(t,.44*v,360,.7,.20,o);for(let i=0;i<7;i++){const f=1100+Math.random()*2400;beep(t+.02+i*.045+Math.random()*.03,f,f*.94,.055*v,.13,'triangle',o);}beep(t,620,110,.10*v,.30,'square',filt('lowpass',1500,1,o));};
FX.dent=(t,o,v)=>{const f=1500+Math.random()*900;beep(t,f,f*.9,.07*v,.07,'triangle',o);thud(t,.10*v,2300,1.6,.03,o);};FX.crit=(t,o,v)=>{beep(t,1320,1980,.12*v,.10,'triangle',o);thud(t,.16*v,2600,1.4,.05,o);};FX.block=(t,o,v)=>{beep(t,2400,2200,.07*v,.12,'sine',o);thud(t,.12*v,3200,2,.03,o);};
FX.ouch=(t,o,v)=>{thud(t,.50*v,230,.7,.16,o);beep(t,210,120,.14*v,.13,'triangle',o);};FX.shdown=(t,o,v)=>{beep(t,980,190,.13*v,.30,'sawtooth',filt('lowpass',1800,1,o));};FX.shup=(t,o,v)=>{beep(t,420,1040,.08*v,.32,'triangle',o);};
FX.heart=(t,o,v)=>{[659,880,1175].forEach((f,i)=>beep(t+i*.07,f,f,.11*v,.20,'sine',o));};FX.pad=(t,o,v)=>{beep(t,180,760,.18*v,.24,'triangle',o);thud(t,.22*v,500,.8,.10,o);};
// капсула: сирена, замки, удар, вылет стенок, взлёт
FX.siren=(t,o,v)=>{for(let i=0;i<2;i++)beep(t+i*.5,430,640,.10*v,.42,'sawtooth',filt('lowpass',1500,1.2,o));};FX.unlock=(t,o,v)=>{thud(t,.7*v,260,.8,.22,o);thud(t+.03,.3*v,1900,2.2,.06,o);beep(t,140,60,.24*v,.5,'sine',o);};
FX.slam=(t,o,v)=>{thud(t,1.0*v,90,.6,1.1,o);beep(t,70,26,.5*v,.9,'sine',o);for(let i=0;i<9;i++)thud(t+.15+i*.09+Math.random()*.06,.06*v,900+Math.random()*2400,2,.06,o);};FX.blowout=(t,o,v)=>{for(let i=0;i<3;i++){thud(t+i*.045,.5*v,520+i*140,.7,.14,o);thud(t+.36+i*.05,.34*v,240,.9,.18,o);}thud(t,.22*v,3600,.5,.7,o);};
FX.lift=(t,o,v)=>{thud(t,.5*v,180,.4,2.6,o);thud(t,.2*v,1300,.4,2.2,o);beep(t,60,190,.12*v,2.4,'sawtooth',filt('lowpass',500,1,o));};
FX.gong=(t,o,v)=>{for(const[f,a,d]of[[196,1,2.6],[294,.6,2.1],[523,.35,1.5],[1240,.12,.8]])beep(t,f,f*.995,.22*a*v,d,'sine',o);thud(t,.36*v,700,.5,.30,o);};
FX.foe=(t,o,v)=>{for(let i=0;i<4;i++)beep(t+i*.10,[300,420,260,520][i],[340,360,310,300][i],.10*v,.09,'square',filt('lowpass',1300,1.2,o));};
FX.bossin=(t,o,v)=>{beep(t,64,52,.40*v,1.5,'sawtooth',filt('lowpass',420,1.6,o));beep(t+.1,97,72,.28*v,1.3,'sawtooth',filt('lowpass',520,1.4,o));thud(t,.6*v,150,.6,.9,o);thud(t+.75,.6*v,130,.6,.7,o);};
FX.cheer=(t,o,v)=>{for(const[f,a,at,d]of[[820,.17,.5,3.0],[1500,.10,.8,2.6],[2600,.05,1.1,2.0]]){const g=A.createGain(),s=A.createBufferSource();g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(a*v,t+at);g.gain.linearRampToValueAtTime(a*v*.7,t+at+.8);g.gain.linearRampToValueAtTime(0,t+d);s.buffer=buf.white;s.connect(filt('bandpass',f,.9,g));g.connect(o);s.start(t,Math.random()*.5,d);}for(let i=0;i<5;i++)beep(t+.3+Math.random()*1.5,1300+Math.random()*500,2100+Math.random()*500,.028*v,.28,'sine',o);};
export function fx(n,p,v=1){if(!A||A.state!=='running')return;const o=p?pan(p,1.6,1.4):gain(1,sfx);(FX[n]||NOP)(now()+.001,o,v);setTimeout(()=>o.disconnect(),3200);}
export const has=k=>!!FX[k];
// долгий звук пушки в руках: раскрутка, заряд, мотор, огонь. k какой, v насколько
let guG=null,guA,guB,guF,guN,guK='';export function gun(k,v){if(!A||A.state!=='running')return;if(!guG){if(!k)return;guG=gain(0,sfx);guF=filt('lowpass',900,1.5,guG);guA=A.createOscillator();guB=gain(0,guF);guA.type='sawtooth';guA.connect(guB);guA.start();guN=gain(0,filt('bandpass',1000,.6,guG));loop(buf.white,guN,1);}if(k)guK=k;const on=k?v:0,T=.05,q=guK;to(guG.gain,on,k==='chg'||!k?.03:.07);if(!k)return;
  const[f,a,n,c]=q==='spin'?[40+130*v,.055,.016,500+700*v]:q==='chg'?[120+700*v*v,.045+.05*v,.010*v,700+2600*v]:q==='saw'?[62+70*v,.050,.010,420+600*v]:[70,.03,.13,500];to(guA.frequency,f,T);to(guB.gain,a,T);to(guN.gain,n,T);to(guF.frequency,c,T);}
export function blip(f0,f1,d,v=.05,ty='square'){if(!A||A.state!=='running')return;beep(now(),f0,f1,v,d,ty,sfx);}
export function boom(d=.3,v=.12,f=500){if(!A||A.state!=='running')return;thud(now(),v,f,.6,d,sfx);}
export const ctxA=()=>A;export const voiceOut=()=>main;
export const duck=k=>{duckK=k;};export const speech=()=>{if(A)spk=now()+.9;};
export const panAt=(p,ref=2,roll=1)=>pan(p,ref,roll,14);

// ── машина: мотор, шины, ветер, гудок. set({r обороты/мин, l нагрузка 0..1, sk скольжение 0..1, v скорость, h гудок, p место}) ──
// волна мотора: восемь цилиндров дают ровный тон, слабые гармоники между ними делают его живым, а не «пилой»
let EW=null;const engine=()=>{if(EW)return EW;const n=60,re=new Float32Array(n),im=new Float32Array(n);let q=7;const r=()=>(q=q*16807%2147483647)/2147483647;for(let k=1;k<n;k++){const h=k/4,a=k%4?.085/Math.max(1,h):1/Math.pow(h,1.25),p=r()*6.283;re[k]=a*Math.cos(p);im[k]=a*Math.sin(p);}return EW=A.createPeriodicWave(re,im);};
export function motor(o){if(!A)return null;const near=!o.pos,p=gain(near?.5:.7,near?sfx:pan(o.pos,3.0,1.3,true)),far=near?null:[...LIVE].pop(),nodes=[],T=o.tone,g=gain(0,p),lp=filt('lowpass',500,.5,g),pk=A.createBiquadFilter();pk.type='peaking';pk.frequency.value=260;pk.Q.value=.9;pk.gain.value=5;pk.connect(lp);
  const E=[[1,.62],[1.004,.38]].map(([k,v])=>{const e=A.createOscillator();e.setPeriodicWave(engine());e.frequency.value=15*k;e.connect(gain(v,pk));e.start();nodes.push(e);return[e,k];});
  const nz=gain(0,filt('bandpass',420,.6,g));nodes.push(loop(buf.brown,nz,1.4)); // впуск
  const sq=gain(0,p);for(const[f,q,v]of[[980,6,1],[1420,8,.5]])nodes.push(loop(buf.white,filt('bandpass',f,q,gain(v,sq)),.8)); // шины
  const wd=gain(0,filt('lowpass',420,.4,p));nodes.push(loop(buf.brown,wd,1.2));const hg=gain(0,p);for(const f of o.horn||[392,494])nodes.push(osc('square',f,gain(.5,hg)));
  let jet=null;if(o.jet){const wg=gain(0,p),w1=osc('sine',700,wg),rg=gain(0,p),rf=filt('lowpass',420,.5,rg);nodes.push(w1,loop(buf.brown,rf,1.5));jet={wg,w1,rg,rf,b:0};}
  let last=-1;return{set(q){if(q.p&&far)far.p=[...q.p];const n=now(),hot=jet&&q.b&&!jet.b;if(n-last<.03&&!hot)return;last=n;const V=(o.vol||1)*(q.on?1:0),u=Math.min(1,q.r/8000),l=q.l;
    if(jet){to(jet.w1.frequency,520+900*u+q.b*120,.15);to(jet.wg.gain,V*(.002+.006*u),.12);to(jet.rg.gain,V*(q.b?.24:.03*u*l),q.b?.08:.2);to(jet.rf.frequency,q.b?620:360,.12);if(hot)thud(n,.22*V,150,.6,.45,p);jet.b=q.b;}
    const f=Math.max(11,q.r/60*T*.92);for(const[e,k]of E)to(e.frequency,f*k,.035);to(g.gain,V*(.055+.055*l+.02*u),.06);to(lp.frequency,(300+q.r*.16*(.4+.9*l))*(T>1?1.2:1),.06);to(nz.gain,.05+.12*l,.08);
    to(sq.gain,Math.max(0,Math.min(1,q.sk)-.12)*.16*(o.vol||1),.07);to(wd.gain,Math.min(.07,q.v*q.v*.00005)*(near?1:.2),.2);to(hg.gain,q.h?.09:0,.02);},
    stop(){for(const a of[g,sq,wd,hg,...(jet?[jet.wg,jet.rg]:[])])to(a.gain,0,.08);setTimeout(()=>{for(const n of nodes)try{n.stop();}catch(e){}p.disconnect();if(far)LIVE.delete(far);},600);}};}
