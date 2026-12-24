// ===== 規則引擎：0-6 忍者駒，7 先手姫，8 後手姫；格 0-11，先手在下方 =====
const E=(()=>{
const SETS=[{n:'基本',t:['爪','刀','鎌','手','苦','双','双']},{n:'光芒一閃',t:['爪','鎌','手','苦','銃','弓','吹']},{n:'奇策妙計',t:['爪','刀','鎌','銃','呪','鉤','扇']},{n:'神機縱橫',t:['刀禍','斬','銃禍','斥','傘','薙','槍']}];
// 走法 [x,y,種類]：y=-1 為前方；種類 1 走一格，2 直進不限格數，3 交換，4 走一格或交換
const ALL=[[-1,-1],[0,-1],[1,-1],[-1,0],[1,0],[-1,1],[0,1],[1,1]].map(a=>[...a,1]);
const D={爪:[[1,-1,1],[1,0,1],[1,1,1],[-1,0,1]],刀:[[-1,-1,1],[0,-1,1],[1,-1,1],[0,1,1]],鎌:[[-1,-1,1],[-1,0,1],[-1,1,1],[1,0,1]],手:[[-1,-1,1],[1,-1,1],[-1,1,1],[1,1,1]],苦:[[0,-1,1],[0,1,1],[-1,0,1],[1,0,1]],双:[[0,-1,1],[-1,1,1],[1,1,1]],姫:ALL,伏:[[0,-1,1]],
銃:[[0,-1,2],[-1,1,2],[1,1,2]],弓:[[-1,-1,2],[1,-1,2],[0,1,2]],吹:[[0,-1,1],[-1,1,2],[0,1,2],[1,1,2]],
呪:[[0,-1,1],[-1,1,1],[1,1,1]],鉤:[[-1,-1,1],[1,-1,1],[0,1,1],[-1,1,3],[1,1,3]],扇:[[0,-1,1],[-1,0,4],[1,0,4]],
斬:[[0,-1,1],[0,1,1],[-1,0,2],[1,0,2]],銃禍:[[0,-1,2],[-1,1,1],[1,1,1]],斥:[[-1,0,1],[1,0,1]],傘:[[-1,-1,1],[1,-1,1],[0,1,2]],薙:[[-1,-1,2],[1,0,1],[0,1,1],[1,1,1]],槍:[[1,-1,2],[-1,0,1],[-1,1,1],[0,1,1]]};
D.刀禍=D.刀;
const HIDE={銃:1,弓:1,呪:1},COST={刀禍:1,斬:1,銃禍:1,斥:1},ABL={呪:1,斥:1};
const tab=d=>[0,1].map(o=>Array.from({length:12},(_,q)=>d.map(([a,b,k])=>{const g=o?-1:1,r=[];let x=q%3+a*g,y=(q/3|0)+b*g;while(x>=0&&x<3&&y>=0&&y<4){r.push(y*3+x);if(k!==2)break;x+=a*g;y+=b*g}return{k,r}}).filter(z=>z.r.length)));
const M={};for(const t in D)M[t]=tab(D[t]);
const VAL={};for(const t in D)VAL[t]=[1,-1].map(f=>4+D[t].reduce((v,[,y,k])=>v+(y*f<0?2.2:y?1.2:1.6)*[0,1,1.5,.4,1.2][k],0));
const adj=(a,b)=>a>=0&&b>=0&&(Math.abs(a-b)===3||(Math.abs(a-b)===1&&(a/3|0)===(b/3|0)));
// deal=[除外, 先手×3, 後手×3]
function init(deal,set=0){const Z=()=>Array(9).fill(0),s={T:[...SETS[set].t,'姫','姫'],own:Array(9).fill(-1),sq:Array(9).fill(-1),up:Z(),cur:Z(),kn:Z(),b:Array(12).fill(-1),turn:0,ply:0,win:-1,acq:Z(),put:Z(),seen:[Z(),Z()],rem:deal[0]};
 deal.forEach((p,i)=>{if(i){const o=i>3?1:0;s.own[p]=o;s.seen[o][p]=1}});s.seen[1][deal[0]]=1;
 s.own[7]=0;s.sq[7]=10;s.b[10]=7;s.own[8]=1;s.sq[8]=1;s.b[1]=8;s.up[7]=s.up[8]=1;return s}
const face=(s,p)=>{const T=s.T[p];if(T==='双'){const q=11-p;if(s.own[q]===s.own[p]&&s.up[q]&&adj(s.sq[p],s.sq[q]))return M.姫}return M[T]};
function dest(s,p,tb,o,noK){const me=s.own[p],K=me?7:8,out=[];
 for(const{k,r}of tb[o][s.sq[p]])for(const t of r){const z=s.b[t];if(z<0){out.push(t);continue}
  if(s.own[z]===me){if(k>2)out.push(t);continue}   // 己方：可越過，或交換
  if(k!==3&&!(noK&&z===K))out.push(t);break}         // 對方：討取後停下
 return out}
// 著手 = [駒, 目的格, x, 轉禍代價, 能力對象]，9 代表無；放置時 x=1 正面，移動時 x=1 翻開
function gen(s){const o=s.turn,r=[],B=[];for(let p=0;p<7;p++)if(s.sq[p]>=0)B.push(p);
 const foe=B.filter(p=>s.own[p]!==o&&!s.up[p]);
 for(let p=0;p<9;p++){if(s.own[p]!==o)continue;const q=s.sq[p],T=s.T[p];
  if(q<0){if(p===6&&T==='双'&&s.own[5]===o&&s.sq[5]<0)continue;
   const cs=COST[T]?B.filter(c=>s.own[c]===o&&s.up[c]):[9],gs=T==='斥'?[9,...foe]:[9];
   for(let t=0;t<12;t++)if(s.b[t]<0&&(s.ply||(t>5&&t!==10))){if(!HIDE[T])for(const c of cs)for(const g of gs)r.push([p,t,1,c,g]);r.push([p,t,0,9,9])}}
  else{if(s.up[p]){for(const t of dest(s,p,face(s,p),o^s.cur[p]))r.push([p,t,0,9,9])}
   else{for(const t of dest(s,p,M.伏,o))r.push([p,t,0,9,9]);
    const f=face(s,p);
    if(T==='呪'){const n=B.reduce((a,c)=>a+s.cur[c],0),gs=[9];if(n<2)for(const c of B)if(!s.cur[c])gs.push(c);
     for(const g of gs)for(const t of dest(s,p,f,o^(s.cur[p]||(g===p?1:0)),1))if(s.b[t]!==g||g===9)r.push([p,t,1,9,g])}
    else{const gs=T==='斥'?[9,...foe]:[9];for(const t of dest(s,p,f,o^s.cur[p],1))for(const g of gs)if(g===9||s.b[t]!==g)r.push([p,t,1,9,g])}}}}
 return r}
function go(s,m){const[p,t,x,c,g]=m,q=s.sq[p],z=s.b[t],sw=z>=0&&s.own[z]===s.turn,u=[p,q,s.up[p],z,z<0?0:s.up[z],z<0?0:s.cur[z],sw,c,g,t];
 if(q<0)s.up[p]=x;else if(x)s.up[p]=1;
 if(c<9)s.up[c]=0;
 if(g<9){if(s.T[p]==='呪')s.cur[g]=1;else s.up[g]=1}
 if(sw){s.b[q]=z;s.sq[z]=q}else{if(z>=0){s.own[z]=s.turn;s.sq[z]=-1;s.up[z]=0;s.cur[z]=0;if(z>6)s.win=s.turn}if(q>=0)s.b[q]=-1}
 s.b[t]=p;s.sq[p]=t;s.turn^=1;s.ply++;return u}
function back(s,u){const[p,q,up,z,zu,zc,sw,c,g,t]=u;s.turn^=1;s.ply--;s.win=-1;s.b[t]=z;s.sq[p]=q;s.up[p]=up;if(q>=0)s.b[q]=p;
 if(g<9){if(s.T[p]==='呪')s.cur[g]=0;else s.up[g]=0}if(c<9)s.up[c]=1;
 if(z>=0){s.sq[z]=t;if(!sw){s.own[z]=s.turn^1;s.up[z]=zu;s.cur[z]=zc}}}
// 正式著手，另記錄雙方看過的駒；kn = 對方已知身分的伏駒
function play(s,m){const o=s.turn,was=s.sq[m[0]],u=go(s,m),[p,,,c,g]=[...m];if(was<0){s.put[p]=s.ply;s.kn[p]=0}if(s.up[p]){s.seen[o^1][p]=1;s.kn[p]=0}
 if(c<9)s.kn[c]=1;if(g<9&&s.T[p]==='斥'){s.seen[o][g]=1;s.kn[g]=0}
 if(u[3]>=0&&!u[6]){s.seen[o][u[3]]=1;s.acq[u[3]]=s.ply;s.kn[u[3]]=0}return u}
const same=(a,b)=>a.every((v,i)=>v===b[i]);
const legal=(s,m)=>{const w=m[0]===6&&s.T[6]==='双'&&s.sq[6]<0&&s.sq[5]<0&&s.own[5]===s.turn&&s.own[6]===s.turn?[5,...m.slice(1)]:m;return gen(s).some(g=>same(g,w))};
const key=s=>s.turn+'|'+s.own.map((o,i)=>o+','+s.sq[i]+','+s.up[i]+s.cur[i]).join('|');
function run(deal,acts,set){const s=init(deal,set),n={},hist=[];n[key(s)]=1;s.draw=false;let k=0;
 for(const a of acts){const m=String(a).split('-').map(Number);while(m.length<5)m.push(9);if(s.win>=0||s.draw||m.length!==5||!legal(s,m))break;
  const h={o:s.turn,m,from:s.sq[m[0]],hid:!s.up[m[0]],kn:s.kn[m[0]],gq:m[4]<9?s.sq[m[4]]:-1};const u=play(s,m);h.cap=u[6]?-1:u[3];h.sw=u[6]?u[3]:-1;h.up=s.up[m[0]];hist.push(h);k++;
  const y=key(s);n[y]=(n[y]||0)+1;if(n[y]>=3&&s.win<0)s.draw=true}
 s.hist=hist;s.n=k;return s}
// ===== 電腦：只用自己看得到的資訊，抽樣可能的伏駒後搜尋 =====
let nodes=0,dead=0;
function ev(s){let v=0;for(let p=0;p<7;p++){const o=s.own[p];if(o<0)continue;const q=s.sq[p];let a=VAL[s.T[p]][q>=0&&s.up[p]&&s.cur[p]?1:0];if(q>=0){const K=s.sq[o?7:8],dx=Math.abs(K%3-q%3),dy=Math.abs((K/3|0)-(q/3|0));a+=s.up[p]?.4:.7;if(dx<2&&dy<2)a+=1.2}v+=o===s.turn?a:-a}
 if(s.T[5]==='双'&&s.own[5]>=0&&s.own[5]===s.own[6])v+=s.own[5]===s.turn?5:-5;return v}
function ab(s,d,al,be){if(!(++nodes&511)&&performance.now()>dead)throw 0;if(s.win>=0)return-(100+d);const g=gen(s),K=s.turn?7:8,b=s.b;
 for(const m of g)if(b[m[1]]===K)return 100+d-1;
 if(d<=0)return ev(s);
 if(!g.length)return-100;
 g.sort((x,y)=>(b[y[1]]>=0)-(b[x[1]]>=0));
 for(const m of g){const u=go(s,m),v=-ab(s,d-1,-be,-al);back(s,u);if(v>al){al=v;if(al>=be)break}}return al}
function sample(s,me){const w={...s,own:[...s.own],sq:[...s.sq],up:[...s.up],cur:[...s.cur],b:[...s.b]},op=me^1,ids=[];
 for(let p=0;p<7;p++)if((s.own[p]===op&&!s.up[p]&&!s.kn[p])||(me===0&&p===s.rem))ids.push(p);
 for(let tr=0;tr<300;tr++){const r=[...ids];for(let i=r.length;i>1;){const j=Math.random()*i--|0;[r[i],r[j]]=[r[j],r[i]]}
  if(ids.every((p,i)=>p===s.rem?!(me===0&&s.seen[0][r[i]]):s.sq[p]<0||!s.seen[me][r[i]]||s.acq[r[i]]<s.put[p])){ids.forEach((p,i)=>{const a=r[i];w.own[a]=s.own[p];w.sq[a]=s.sq[p];w.up[a]=0;w.cur[a]=s.cur[p];if(s.sq[p]>=0)w.b[s.sq[p]]=a});break}}
 return w}
async function think(s,lv){const g=gen(s),K=s.turn?7:8,win=g.find(m=>s.b[m[1]]===K);if(win)return win;
 // 能力對象是抽樣前的駒號；換到抽樣局面時以格子對應
 const map=(w,m)=>m[4]<9?[m[0],m[1],m[2],m[3],w.b[s.sq[m[4]]]]:m;
 const ms=[0,250,1000,2600][lv],t0=performance.now();dead=t0+ms;let best=null,last=t0;
 try{for(let d=lv===1?1:0;d<=lv;d++){const lim=[3,8,14,60][d],tot=g.map(()=>0);let c=0;
  const pack=()=>{best=tot.map(x=>x/c)};
  for(let i=0;i<(d===lv?lim:Math.min(lim,5));i++){const w=sample(s,s.turn),part=[];
   try{for(const m of g){const u=go(w,map(w,m));part.push(-ab(w,d,-999,999));back(w,u);if(performance.now()-last>50){await new Promise(r=>setTimeout(r));last=performance.now()}}}
   catch(e){if(e!==0)throw e;if(c>=3||!best)c&&pack();throw 0}
   part.forEach((v,k)=>tot[k]+=v);c++}
  pack()}}catch(e){if(e!==0)throw e}
 if(!best)return g[Math.random()*g.length|0];
 const n=[0,6,.6,.1][lv];let k=0,bv=-1e9;best.forEach((x,i)=>{const v=x+Math.random()*n;if(v>bv){bv=v;k=i}});return g[k]}
return{SETS,D,HIDE,COST,ABL,init,gen,run,think,go,back,legal,sample,ab,key}})();
