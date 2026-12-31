// Связь игроков (та же, что в «Плюшевом космосе»). Каждый транспорт умеет: send(объект) и peers() -> список последних сообщений.
// Net.chan(имя) -> отдельная линия: последнее сообщение каждого игрока, голос и рисование друг друга не затирают.
const Net={kind:'none',state:'wait',send(){},peers(){return[];},chan:async()=>null};

async function netRoom(){ // страница открыта внутри Claude
  Net.kind='room';
  const room=await window.claude.use('room');
  if(!room){Net.state='off';return;}Net.room=room;
  const off=()=>{Net.state='off';};
  room.onConnection(c=>{Net.state=c?'on':'wait';},off);
  room.onPeers(()=>{},off);
  Net.send=m=>{room.presence({d:m}).catch(()=>{});};
  Net.peers=()=>room.peers().filter(p=>!p.sameTab&&p.kind==='viewer'&&p.presence.d&&p.presence.d.v===1).map(p=>p.presence.d);
  Net.chan=async name=>{const r=await room.join(name);return{send:m=>{r.presence({a:m}).catch(()=>{});},get:()=>r.peers().filter(p=>!p.sameTab&&p.presence&&p.presence.a).map(p=>p.presence.a)};};
}

// Обычный сайт: крошечный MQTT-клиент поверх WebSocket, через публичные ретрансляторы.
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
function mqtt(url,topic,onMsg,onState){
  let ws,ping,wait=1000,dead=false,buf=new Uint8Array(0);const E=new TextEncoder(),D=new TextDecoder();
  const str=s=>{const b=E.encode(s);return[b.length>>8,b.length&255,...b];};
  const pack=(h,body)=>{const l=[];let n=body.length;do{let d=n%128;n=n>>7;l.push(n?d|128:d);}while(n);const o=new Uint8Array(1+l.length+body.length);o[0]=h;o.set(l,1);o.set(body,1+l.length);return o;};
  let up=false;
  const open=()=>{
    try{ws=new WebSocket(url,'mqtt');}catch(e){return;}
    ws.binaryType='arraybuffer';
    ws.onopen=()=>ws.send(pack(0x10,[...str('MQTT'),4,2,0,40,...str('pk'+Math.random().toString(36).slice(2,14))]));
    ws.onmessage=e=>{
      const a=new Uint8Array(e.data),b=new Uint8Array(buf.length+a.length);b.set(buf);b.set(a,buf.length);buf=b;
      for(;;){
        let n=0,m=1,i=1,d=128;while(d&128){if(i>=buf.length||i>4)return;d=buf[i++];n+=(d&127)*m;m*=128;}
        if(buf.length<i+n)return;
        const t=buf[0]>>4,p=buf.subarray(i,i+n);buf=buf.slice(i+n);
        if(t===2&&p[1]===0){ws.send(pack(0x82,[0,1,...str(topic),0]));up=true;wait=1000;onState();clearInterval(ping);ping=setInterval(()=>ws.readyState===1&&ws.send(new Uint8Array([0xC0,0])),25000);}
        if(t===3){const k=p[0]<<8|p[1];try{onMsg(JSON.parse(D.decode(p.subarray(2+k))));}catch(e){}}
      }
    };
    ws.onclose=()=>{up=false;buf=new Uint8Array(0);clearInterval(ping);onState();if(!dead)setTimeout(open,wait=Math.min(wait*1.7,15000));};
  };
  open();
  const tb=str(topic);
  return{get up(){return up;},send(bytes){if(up&&ws.readyState===1&&ws.bufferedAmount<20000)ws.send(pack(0x30,[...tb,...bytes]));},close(){dead=true;ws&&ws.close();}};
}
let links=[];
function netWeb(code,myId){
  links.forEach(l=>l.close());Net.kind='web';Net.state='wait';Net.code=code;
  const seen=new Map(),vo=new Map(),ch=new Map(),q=new URLSearchParams(location.search).get('broker'),E=new TextEncoder();
  const got=m=>{if(m&&m.vo===1&&typeof m.id==='string'&&m.id!==myId){if(typeof m.ch==='string'){if(ch.size<64)ch.set(m.ch.slice(0,12)+'|'+m.id,{m,at:performance.now()});}else vo.set(m.id,{m,at:performance.now()});return;}if(!m||m.v!==1||typeof m.id!=='string'||m.id===myId)return;const o=seen.get(m.id);if(o&&o.m.b>=m.b&&performance.now()-o.at<6000)return;seen.set(m.id,{m,at:performance.now()});};
  const mine=links=(q?[q]:BROKERS).map(u=>mqtt(u,'posledniy-bolt/1/'+code,got,()=>{if(links===mine)Net.state=links.some(l=>l.up)?'on':'wait';}));
  Net.send=m=>{const b=E.encode(JSON.stringify(m));links.forEach(l=>l.send(b));};
  Net.voice=m=>{const b=E.encode(JSON.stringify({...m,vo:1,id:myId}));links.forEach(l=>l.send(b));};Net.voices=()=>{const t=performance.now(),o=[];for(const[k,v]of vo)t-v.at>1500?vo.delete(k):o.push(v.m);return o;};
  Net.chan=async name=>({send:m=>{const b=E.encode(JSON.stringify({...m,vo:1,ch:name,id:myId}));links.forEach(l=>l.send(b));},get:()=>{const t=performance.now(),o=[];for(const[k,v]of ch)if(k.startsWith(name+'|'))t-v.at>6000?ch.delete(k):o.push(v.m);return o;}});
  Net.peers=()=>{const t=performance.now(),o=[];for(const[k,v]of seen)t-v.at>9000?seen.delete(k):o.push(v.m);return o;};
}
const newCode=()=>{const a='ABCDEFGHJKMNPQRSTUVWXYZ23456789';return[...crypto.getRandomValues(new Uint8Array(6))].map(x=>a[x%a.length]).join('');};
export {Net,netRoom,netWeb,newCode};
