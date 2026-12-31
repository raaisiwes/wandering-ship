// Настроение света: в барах, клубе и коридорах темно, белые лампы еле тлеют янтарём, цвет дают вывески и трубки.
// Светло там, где живут, торгуют и рисуют. Применяется ко всем лампам корабля разом: и к посчитанному свету, и к свету на людях.
import {zoneOf} from './zones.js';
// [белые и тёплые лампы, цветной неон]
const Z={h:[.34,2.3],w:[.28,2.4],g:[.46,2.2],s:[.42,2.2],e:[.48,1.9],c:[.55,1.6],a:[.60,1.5],q:[.48,1.7],m:[.46,2.0],n:[.72,1.15],d:[.72,1.2]};
export const hsv=([r,g,b])=>{const a=Math.max(r,g,b),d=a-Math.min(r,g,b);let h=0;if(d)h=a===r?((g-b)/d+6)%6:a===g?(b-r)/d+2:(r-g)/d+4;return[h*60,a?d/a:0,a];};
export const neon=c=>{const[h,s]=hsv(c);return s>.42&&(h<14||h>62)||s>.72&&h<=62&&h>48;};
export function mood(K){for(const l of K.lights){if(l.mood)continue;l.mood=1;const z=zoneOf(...l.p);let k=Z[z];if(!k)continue;if(z==='h'&&l.p[1]>4.2&&l.p[1]<7&&Math.abs(l.p[0])>5)k=[.62,k[1]]; // второй этаж дальше от вывесок: лампам там чуть больше силы
    if(neon(l.c)){l.w*=k[1];l.sat=1;}
    else{const T=K.marks.pool||[],C=K.marks.cards,near=[...T,...(C?[C]:[])].some(t=>Math.hypot(t.x-l.p[0],t.z-l.p[2])<1.1&&l.p[1]>1.2&&l.p[1]<3.4);l.w*=near?Math.max(.72,k[0]):k[0];if(k[0]<.65)l.c=l.c.map((v,i)=>Math.max(0,Math.min(1,v*[1,.89,.72][i])));}}return K;}
