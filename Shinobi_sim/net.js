// ===== 瀏覽器對連（WebRTC，透過 PeerJS 牽線）=====
// 建房的人是主機，房間資料存在他的瀏覽器；加入的人送出選擇，由主機確認後同步回去。
// 對外提供和 claude.ai 資料庫相同的介面：doc(path) → { get, set, update, onSnapshot }
const PeerNet=(()=>{
const{prefix:PRE,keys:KEYS}=window.PEER_NET,rooms={};   // 由 index.html 設定：房號前綴與可同步的欄位
const ls={get(k){try{return JSON.parse(localStorage.getItem(PRE+'net.'+k))}catch{return null}},set(k,v){try{localStorage.setItem(PRE+'net.'+k,JSON.stringify(v))}catch{}}};
const opts=()=>window.PEER_OPTIONS||{};
const api={status:null};
const wait=ms=>new Promise(r=>setTimeout(r,ms));
class Room{
 constructor(id){this.id=id;this.subs=new Set();this.doc=null;this.host=false;this.dead=false;this.conn=null;this.st='';rooms[id]=this}
 say(t){this.st=t;if(!this.dead&&api.status)api.status(t)}
 emit(){const s=this.snap();for(const f of[...this.subs])f(s)}
 snap(){const d=this.doc&&JSON.parse(JSON.stringify(this.doc));return{exists:!!d,data:()=>d}}
 idle(ms){setTimeout(()=>{if(!this.subs.size)this.kill()},ms)}
 kill(){if(this.dead)return;this.dead=true;clearInterval(this.hb);clearTimeout(this.rt);try{this.peer?.destroy()}catch{}if(rooms[this.id]===this)delete rooms[this.id]}
 beat(){clearInterval(this.hb);this.hb=setInterval(()=>{const c=this.conn;if(!c)return;if(c.open)c.send({t:'ping'});if(Date.now()-this.seen>80000){try{c.close()}catch{}this.lost(c)}},10000)}
 // 對方突然消失時不會有 close 事件，改看底層連線狀態
 watch(c){const pc=c.peerConnection;if(!pc)return;pc.addEventListener('iceconnectionstatechange',()=>{const bad=()=>/disconnected|failed|closed/.test(pc.iceConnectionState);if(bad())setTimeout(()=>{if(bad()&&this.conn===c){try{c.close()}catch{}this.lost(c)}},pc.iceConnectionState==='disconnected'?5000:0)})}
 lost(c){if(this.dead||this.conn!==c)return;this.conn=null;this.say('對手離線，等待重新連線…');if(!this.host)this.retry()}
 // --- 主機 ---
 async open(tries){this.host=true;for(let i=0;;i++){try{await this.listen();break}catch(e){if(e.type==='unavailable-id'&&i<tries&&!this.dead){this.say('重新開啟房間中…');await wait(2500);continue}throw e}}this.beat()}
 listen(){return new Promise((ok,no)=>{const p=this.peer=new Peer(PRE+this.id,opts());let up=false;
  const t=setTimeout(()=>{if(!up){p.destroy();no({type:'timeout'})}},15000);
  p.on('open',()=>{clearTimeout(t);if(!up){up=true;ok()}});
  p.on('error',e=>{if(!up){clearTimeout(t);p.destroy();no(e)}});
  p.on('disconnected',()=>{if(up&&!this.dead&&!p.destroyed)setTimeout(()=>{try{!this.dead&&!p.destroyed&&p.reconnect()}catch{}},3000)});
  p.on('connection',c=>{c.on('data',m=>this.onGuest(c,m));c.on('close',()=>this.lost(c));c.on('error',()=>this.lost(c))})})}
 onGuest(c,m){if(!m||typeof m!=='object')return;if(c===this.conn)this.seen=Date.now();if(m.t==='ping')return;
  const known=this.doc.gid&&m.gid===this.doc.gid,send=()=>{const{gid,...d}=this.doc;c.send({t:'doc',d,you:known||m.gid===this.doc.gid})};
  if(m.t==='get'){if(known)this.attach(c);return send()}
  if(m.t==='upd'&&m.o&&typeof m.o==='object'){
   if(!this.doc.gid&&m.o.joined===true&&typeof m.gid==='string'){this.doc.gid=m.gid;this.attach(c)}
   else if(!known)return send();
   const o={};for(const k of KEYS)if(k in m.o)o[k]=m.o[k];this.apply(o);send()}}
 attach(c){const old=this.conn;this.conn=c;this.seen=Date.now();this.watch(c);if(old&&old!==c)try{old.close()}catch{}this.say('對手已連線')}
 apply(o){const d=this.doc;if('no'in o&&(o.no|0)<=(d.no|0))return;                     // 過期的「再來一局」
  if(!('no'in o)&&o.acts&&!d.acts.every((a,i)=>a===o.acts[i]))return;                 // 著手只能往後接
  Object.assign(d,o);ls.set(this.id,d);this.emit()}
 push(){if(this.conn?.open){const{gid,...d}=this.doc;this.conn.send({t:'doc',d,you:true})}}
 // --- 加入者 ---
 gid(){let g=ls.get('gid.'+this.id);if(!g){g=[...crypto.getRandomValues(new Uint8Array(12))].map(x=>x.toString(16).padStart(2,'0')).join('');ls.set('gid.'+this.id,g)}return g}
 dial(){return new Promise((ok,no)=>{let done=false;const fin=(f,x)=>{if(!done){done=true;clearTimeout(t);f(x)}},t=setTimeout(()=>fin(no,{type:'timeout'}),20000);
  const link=()=>{const c=this.peer.connect(PRE+this.id,{reliable:true});
   c.on('open',()=>{this.conn=c;this.seen=Date.now();this.watch(c);this.beat();c.send({t:'get',gid:this.gid()})});
   c.on('data',m=>{this.seen=Date.now();if(m?.t==='doc'){this.doc=m.d;this.say('對手已連線');this.emit();fin(ok);const w=this.ack;if(w){this.ack=null;w()}}});
   c.on('close',()=>{fin(no,{type:'closed'});this.lost(c)});c.on('error',e=>{fin(no,e);this.lost(c)})};
  if(this.peer&&!this.peer.destroyed&&this.peer.open){this.peer.off('error');this.peer.on('error',e=>fin(no,e));return link()}
  try{this.peer?.destroy()}catch{}const p=this.peer=new Peer(opts());p.on('open',link);p.on('error',e=>fin(no,e))})}
 retry(){clearTimeout(this.rt);if(this.dead)return;this.rt=setTimeout(()=>{if(this.dead||this.conn)return;this.dial().catch(()=>this.retry())},3000)}
 send(o){return new Promise((ok,no)=>{const c=this.conn;if(!c?.open)return no(Error('offline'));const t=setTimeout(()=>{this.ack=null;no(Error('timeout'))},10000);this.ack=()=>{clearTimeout(t);ok()};c.send({t:'upd',o,gid:this.gid()})})}
}
api.doc=path=>{const id=path.split('/').pop();return{
 async set(d){rooms[id]?.kill();const r=new Room(id);r.doc=JSON.parse(JSON.stringify(d));try{await r.open(0)}catch(e){r.kill();throw e}ls.set(id,r.doc);r.idle(3000)},
 async get(){let r=rooms[id];if(r?.doc)return r.snap();r=new Room(id);const own=ls.get(id);
  if(own){r.doc=own;try{await r.open(12)}catch(e){r.kill();throw e}r.idle(3000);return r.snap()}
  try{await r.dial()}catch(e){r.kill();if(e?.type==='peer-unavailable')return{exists:false,data:()=>undefined};throw e}
  r.idle(3000);return r.snap()},
 async update(o){const r=rooms[id];if(!r)throw Error('offline');if(r.host){r.apply(JSON.parse(JSON.stringify(o)));r.push()}else await r.send(o)},
 onSnapshot(f){const r=rooms[id];if(!r)return()=>{};r.subs.add(f);setTimeout(()=>{if(r.subs.has(f)){f(r.snap());if(r.st)r.say(r.st)}});return()=>{r.subs.delete(f);r.idle(0)}}}};
addEventListener('pagehide',()=>{for(const k in rooms)rooms[k].kill()});addEventListener('pageshow',e=>{if(e.persisted)location.reload()});
return api})();
