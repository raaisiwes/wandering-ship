// Большие вещи (картины) лежат в хранилище браузера; если оно закрыто, живут до закрытия страницы.
export class Store{
  constructor(name){this.m=new Map();this.ready=new Promise(ok=>{try{const r=indexedDB.open(name,1);r.onupgradeneeded=()=>r.result.createObjectStore('v');r.onerror=()=>ok(false);r.onblocked=()=>ok(false);r.onsuccess=()=>{this.db=r.result;try{const q=this.db.transaction('v').objectStore('v').openCursor();q.onsuccess=()=>{const c=q.result;if(!c){ok(true);return;}if(!this.m.has(c.key))this.m.set(c.key,c.value);c.continue();};q.onerror=()=>ok(false);}catch(e){ok(false);}};setTimeout(()=>ok(false),4000);}catch(e){ok(false);}});}
  get(k){return this.m.get(k);}
  put(k,v){this.m.set(k,v);this.tx(s=>s.put(v,k));}
  del(k){this.m.delete(k);this.tx(s=>s.delete(k));}
  tx(f){if(this.db)try{f(this.db.transaction('v','readwrite').objectStore('v'));}catch(e){}}
}
