const E=eval(require('fs').readFileSync(require('path').join(__dirname,'../engine.js'),'utf8')+';E');
const ok=(c,m)=>{if(!c)throw Error('FAIL '+m)};const eq=(a,b,m)=>ok(JSON.stringify(a)===JSON.stringify(b),m+' '+JSON.stringify(a));
const sh=()=>{const a=[0,1,2,3,4,5,6];for(let i=7;i>1;){const j=Math.random()*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const mk=(set,l,turn=0)=>{const s=E.init([0,1,2,3,4,5,6],set);s.b.fill(-1);s.sq.fill(-1);s.own.fill(-1);for(const[p,q,o,u,c]of l){s.own[p]=o;s.sq[p]=q;s.up[p]=u;s.cur[p]=c||0;if(q>=0)s.b[q]=p}s.turn=turn;s.ply=5;return s};
const mv=(s,p)=>[...new Set(E.gen(s).filter(m=>m[0]===p).map(m=>m[1]+(m[2]?'f':'')+(m[4]<9?'g'+m[4]:'')))].sort();
// 官方詰題 問1：3三槍、1三姫、持駒刀 對 2一姫，一手詰且唯一手段含轉禍
{const s=mk(3,[[6,6,0,1],[7,8,0,1],[8,1,1,1],[0,-1,0,0]]);let mates=[];
 for(const m of E.gen(s)){const u=E.go(s,m);const o=E.gen({...s,turn:0});const chk=o.some(x=>s.b[x[1]]===8);let esc=false;for(const r of E.gen(s)){const v=E.go(s,r);if(s.win>=0||!E.gen(s).some(x=>s.b[x[1]]===8))esc=true;E.back(s,v)}if(chk&&!esc)mates.push(m);E.back(s,u)}
 console.log('問1 詰手',JSON.stringify(mates));ok(mates.some(m=>m[0]===0&&m[1]===4&&m[2]===1&&m[3]===6),'mate')}
// 直進：越過己方、不越過對方
eq(mv(mk(1,[[4,10,0,1],[0,7,0,1],[1,4,1,1],[2,1,1,1]]),4),['4'],'gun');
eq(mv(mk(1,[[6,4,0,1]]),6),['1','10','6','7','8'],'blow');
eq(mv(mk(1,[[6,7,0,1,1]]),6),['1','10','3','4','5'],'blow cursed');
// 潛伏必須
ok(E.gen(mk(1,[[4,-1,0,0]])).every(m=>m[2]===0),'hide');
// 轉禍：無正面駒不能正面放
ok(E.gen(mk(3,[[1,-1,0,0],[7,10,0,1]])).filter(m=>m[0]===1).every(m=>!m[2]),'cost none');
// 交換
{const s=mk(2,[[5,4,0,1],[7,6,0,1],[0,8,1,1]]);eq(mv(s,5),['0','2','6','7'],'hook');const b0=E.key(s),u=E.go(s,[5,6,0,9,9]);ok(s.sq[7]===4&&s.sq[5]===6&&s.win<0,'swap');E.back(s,u);eq(E.key(s),b0,'back')}
eq(mv(mk(2,[[6,4,0,1],[0,3,1,1],[1,5,0,0]]),6),['1','3','5'],'fan');
// 咒：自咒後反向移動
{const s=mk(2,[[4,4,0,0],[0,0,1,1]]);const l=mv(s,4);ok(l.includes('7fg4')&&!l.includes('7f')&&l.includes('6fg0'),'curse '+l)}
// 斥
{const s=mk(3,[[3,-1,0,0],[4,9,0,1],[0,2,1,0]]);ok(E.gen(s).some(m=>m[0]===3&&m[2]&&m[3]===4&&m[4]===0),'scout')}
(async()=>{for(let set=0;set<4;set++){let ends=0;for(let i=0;i<2500;i++){const d=sh(),acts=[];let s=E.init(d,set);for(let k=0;k<70&&s.win<0;k++){const g=E.gen(s);if(!g.length)break;for(const m of g.slice(0,6)){const a=JSON.stringify([s.own,s.sq,s.up,s.cur,s.b,s.turn]);const u=E.go(s,m);E.back(s,u);if(a!==JSON.stringify([s.own,s.sq,s.up,s.cur,s.b,s.turn]))throw Error('undo '+m)}
  const m=g[Math.random()*g.length|0];acts.push(m.join('-'));E.go(s,m);if(s.b.some((p,q)=>p>=0&&s.sq[p]!==q))throw Error('board')}
  const r=E.run(d,acts,set);if(!r.draw&&r.n!==acts.length)throw Error('replay');if(s.win>=0)ends++;
  const w=E.sample(r,r.turn);if(w.b.some((p,q)=>p>=0&&w.sq[p]!==q)||w.own.filter(o=>o===0).length!==r.own.filter(o=>o===0).length)throw Error('sample')}
 let win=[0,0],mx=0,pl=0,N=6;for(let i=0;i<N;i++){const d=sh(),acts=[];let s;for(;;){s=E.run(d,acts,set);if(s.win>=0||s.draw||acts.length>70)break;const t=Date.now(),m=await E.think(s,s.turn===i%2?2:1);mx=Math.max(mx,Date.now()-t);acts.push(m.join('-'));if(E.run(d,acts,set).n!==acts.length)throw Error('AI illegal '+m)}pl+=acts.length;if(s.win>=0)win[s.win===i%2?0:1]++}
 console.log(E.SETS[set].n,'random ends',ends,'普通:入門',win.join(':'),'max',mx,'ply',pl/N)}
 const d=sh();let s=E.run(d,[],2),t=Date.now();await E.think(s,3);console.log('hard',Date.now()-t)})();
