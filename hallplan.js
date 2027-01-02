// Размеры главного холла: круглый бар вокруг колонны, подиумы, балкон по кругу, кольцо экранов. Общие для постройки, жителей, барменов и экранов.
const PI=Math.PI;
export const HALL={x:0,z:-4,        // середина круга
  y:3.8,gal:8.6,band:10.2,          // балкон: высота настила, внутренний край, внешний край южной дуги
  top:11,north:-16,cut:24.2,        // потолок, северная стена, срезанные углы: |x|−z=cut
  col:.95,bar:{out:3.3,in:2.32,man:1.94,seat:3.92,y:1.17,n:16}, // колонна; стойка: край к гостям, край к бармену, где ходит бармен, табуреты
  pods:[225,315,135,45].map(d=>[Math.cos(d*PI/180)*6.75,-4+Math.sin(d*PI/180)*6.75]),podR:1.55,podY:.42,podTop:10.2,
  scr:{r:7.5,y0:6.55,y1:9.05,n:10}};
// угол считаем от +x к +z: 0 восток, 90° юг (вход из клуба), 180° запад, 270° север (окно)
export const pol=(a,r)=>[HALL.x+Math.cos(a)*r,HALL.z+Math.sin(a)*r];
export const deg=d=>d*PI/180;
// где луч из середины упирается в стену
export function reach(a){const c=Math.cos(a),s=Math.sin(a),T=[];if(Math.abs(c)>1e-6)T.push(12/Math.abs(c));if(s<-1e-6)T.push((HALL.north-HALL.z)/s);if(s>1e-6)T.push((8-HALL.z)/s);const k=Math.abs(c)-s;if(k>1e-6)T.push((HALL.cut+HALL.z)/k);return Math.min(...T);}
// гости, которые всегда сидят в холле: модель и номер места
export const GUESTS=[['rave1',205],['rave5',207],['rave2',208],['rave3',214],['rave4',216],['rave5',210],['rave2',215],['rave1',211],['rave2',213],['rave3',15],['rave4',18],['rave2',217],['rave3',11],['rave4',14],['rave2',218],['rave3',219],['rave4',221]];
