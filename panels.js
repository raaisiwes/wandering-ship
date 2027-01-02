// Обшивка из разноцветных панелей с заклёпками, жалюзи и заплатками, и системы координат стен. Общая для корабля и базы на планете.
import {chain,T,RX,RY} from './kit.js';
const PI=Math.PI,H=PI/2;
export const C={org:'#b4633a',teal:'#47817b',cream:'#beb397',grey:'#6d7378',dark:'#3a3f43',yel:'#c4922a',red:'#96352a',steel:'#8d8b86',brass:'#b98a3e',copper:'#b5653a',black:'#1b1c1e',rub:'#232426'};
export function panelsOf(K){const{at,box,boxAt,quad,tube,on,rivets,pick,rr,R}=K,range=(n,f)=>{for(let i=0;i<n;i++)f(i);};
return function panels(w,h,holes=[],o={}){
  quad&&at(T(w/2,h/2,0),()=>{});
  let rs=[[0,0,w,h]];for(const[a,b,c,d]of holes)rs=rs.flatMap(([x0,y0,x1,y1])=>{if(c<=x0||a>=x1||d<=y0||b>=y1)return[[x0,y0,x1,y1]];const q=[];if(a>x0)q.push([x0,y0,a,y1]);if(c<x1)q.push([c,y0,x1,y1]);const l=Math.max(a,x0),r=Math.min(c,x1);if(b>y0)q.push([l,y0,r,b]);if(d<y1)q.push([l,d,r,y1]);return q;});
  for(const[a,b,c,d]of rs)at(T((a+c)/2,(b+d)/2,0),()=>quad('hull',c-a,d-b,{c:'#2a2826',a:.95,d:.25}));
  const mx=o.mx||2.5,my=o.my||2.1,out=[];
  const cut=([a,b,c,d])=>{const W=c-a,Hh=d-b;if(W>mx||W>1.5&&W>=Hh&&R()<.35){const m=a+W*rr(.36,.64);cut([a,b,m,d]);cut([m,b,c,d]);}else if(Hh>my||Hh>1.5&&R()<.3){const m=b+Hh*rr(.36,.64);cut([a,b,c,m]);cut([a,m,c,d]);}else out.push([a,b,c,d]);};
  rs.forEach(cut);
  const pal=o.pal||[C.org,C.org,C.teal,C.teal,C.teal,C.grey,C.cream];
  for(const[a,b,c,d]of out){const W=c-a,Hh=d-b;if(W<.08||Hh<.08)continue;const far=b>=(o.hi??99);const t=rr(.03,.085),big=W>.7&&Hh>.7,rnd=R(),col=pick(pal),wear=Math.min(.7,.05+.42*Math.pow(R(),2)+(b<.6?.09:0))*(o.clean||1);
    at(T((a+c)/2,(b+d)/2,t/2),()=>{
      const F=box('hull',[W-.02,Hh-.02,t],{b:o.f||far?0:.012,f:o.f||'xXyYZ',c:col,a:wear,d:o.d??1}).Z;if(!F)return;
      if(big&&rnd<.62)rivets(F,.055,far?Math.max(1.1,o.rs||0):o.rs||.32,far?.022:.015);
      if(big&&rnd>.86)on(F,0,0,0,()=>{const vw=Math.min(W*.7,1.1),vh=Math.min(Hh*.6,.7);boxAt('hull',0,0,.01,[vw+.08,vh+.08,.03],{b:.006,c:C.dark,a:.5,f:'xXyYZ'});range(6,i=>at(chain(T(0,(i-2.5)*vh/6,.035),RX(.7)),()=>box('metal',[vw,.055,.008],{b:0,c:C.steel,a:.5})));});
      else if(big&&rnd>.7)range(Math.floor((W-.3)/.16),i=>on(F,-W/2+.2+i*.16+.03,0,0,()=>box('hull',[.07,Hh-.25,.05],{b:far?0:.012,c:col,a:wear+.1,f:'xXyYZ'})));
      else if(big&&rnd>.42&&rnd<.62&&!o.plain){ // заплатка со сварным швом
        const pw=W*rr(.25,.5),ph=Hh*rr(.25,.5),u=rr(-.2,.2)*W,v=rr(-.2,.2)*Hh,q=rr(-.13,.13);
        on(F,u,v,q,()=>{at(T(0,0,.008),()=>box('hull',[pw,ph,.016],{b:.004,c:pick([C.grey,C.dark,C.org,C.teal,C.yel]),a:rr(.3,.8),f:'xXyYZ'}));
          for(const s of[-1,1]){for(const[l,ax]of[[pw,0],[ph,1]]){const n=Math.ceil(l/.05),P=[];for(let i=0;i<=n;i++){const e=-l/2+l*i/n,z=.004+R()*.004,w=(ax?pw:ph)/2*s+(R()-.5)*.008;P.push(ax?[w,e,z]:[e,w,z]);}tube('metal',P,.011,4,{c:'#5d5148',a:.6});}}});
      }
    });}
}
}
export const wall={ // система координат: x вдоль стены, y вверх, z внутрь помещения
  N:(x,y,z)=>T(x,y,z),S:(x,y,z)=>chain(T(x,y,z),RY(PI)),E:(x,y,z)=>chain(T(x,y,z),RY(-H)),W:(x,y,z)=>chain(T(x,y,z),RY(H))};
