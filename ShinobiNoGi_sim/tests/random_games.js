// 隨機對局：每一步檢查卡片沒有遺失或重複、重播結果一致
const{DB,SN}=require('../engine.js');const N=+process.argv[2]||3000;let seen={},w=[0,0,0],why={},T=0,used={};
const all=s=>s.P.flatMap(P=>[...P.deck,...P.hand,...P.disc,...P.ex,...P.res,...P.got,...P.col.flatMap(L=>[...L.ot.map(u=>u.i),...(L.set?[L.set.i]:[]),...L.mana])]);
for(let g=0;g<N;g++){const ai=g%3===0,E=new SN.Eng(g*7919+13),acts=[];let n=0;while(E.q){const q=E.q;seen[q.tag]=(seen[q.tag]||0)+1;let a;
  if(ai)a=SN.think(E);else{const m=q.min+Math.floor(Math.random()*(q.max-q.min+1)),ix=q.opts.map((_,i)=>i);a=[];while(a.length<m)a.push(ix.splice(Math.random()*ix.length|0,1)[0]);
   if(q.tag==='main'&&Math.random()<.7){const u=q.opts.map((v,i)=>[v,i]).filter(([v])=>['use','act','yang'].includes(v.a));if(u.length)a=[u[Math.random()*u.length|0][1]]}}
  if(q.tag==='main'){const m=q.opts[a[0]];if(m.a==='use'||m.a==='act'||m.a==='yang')used[m.a+':'+E.s.k[m.i]]=1;const c=all(E.s);if(c.length!==54||new Set(c).size!==54)throw Error(`種子 ${g}：卡片數量錯誤 ${c.length}`);
   for(const o of[0,1]){const P=E.s.P[o];if(P.disc.some(i=>E.s.k[i]==='maki')||P.col.some(L=>L.mana.some(i=>E.s.k[i]==='maki'))||!P.deck.length)throw Error('卷軸或牌堆狀態錯誤 '+g);for(const L of P.col)if(new Set(L.ot.map(u=>E.s.k[u.i])).size>1)throw Error('不同名疊放 '+g)}}
  if(!E.ans(a))throw Error(`不合法的回答 ${q.tag} ${JSON.stringify(a)} ${q.min} ${q.max} ${q.opts.length}`);acts.push(a.join('.'));if(++n>20000)throw Error('停不下來 '+g+' '+q.tag)}
 const R=SN.replay(g*7919+13,acts);if(JSON.stringify(R.s)!==JSON.stringify(E.s))throw Error('重播不一致 '+g);w[E.s.win]++;why[(ai?'電腦 ':'隨機 ')+E.s.why]=(why[(ai?'電腦 ':'隨機 ')+E.s.why]||0)+1;if(ai)T+=E.s.turn}
const miss=[];for(const k in DB.C){const d=DB.C[k];if(!used['use:'+k])miss.push('use:'+k);if(d.y==='S'&&!used['yang:'+k])miss.push('yang:'+k);if(d.y==='O'&&d.w&&!used['act:'+k])miss.push('act:'+k)}
console.log(N,'局通過；勝負',w,why,'電腦對局平均回合',(T/Math.ceil(N/3)).toFixed(1),'未用到',miss,Object.keys(seen).length,'種選擇');
