const src=require('fs').readFileSync(require('path').join(__dirname,'../engine.js'),'utf8');const{BR,DB}=eval(src+';({BR,DB})');
const R=Math.random;let fin=[0,0,0],rs=0,st=0;const seen={},t0=Date.now();
for(let i=0;i<4000;i++){const seed=R()*2**31|0,ext=i%2,acts=[];const g=new BR.Game(seed,ext);let n=0;
 while(g.q&&n++<4000){let a;if(i%4<2)a=BR.quick(g.s,g.q,R);else{const q=g.q;a=q.t==='num'?[q.min+(R()*(q.max-q.min+1)|0)]:q.t==='pick'?q.ids.map((_,i)=>i).sort(()=>R()-.5).slice(0,q.min+(R()*(q.max-q.min+1)|0)):[R()*q.opts.length|0]}
  if(!BR.ok(g.q,a))throw Error('bad '+JSON.stringify([g.q,a]));acts.push(a.join('.'));g.ans(a);
  const s=g.s,all=[];for(const p of s.P){all.push(...p.hand,...p.deck,...p.disc,...p.field,...p.kai);if(p.life<0||p.pool<0||p.life>20)throw Error('neg')}for(const c in s.mk)all.push(...s.mk[c]);if(new Set(all).size!==all.length&&!g.q)throw Error('dup');if(new Set(all).size!==all.length)throw Error('dup')}
 fin[g.s.win]=(fin[g.s.win]||0)+1;rs+=g.s.round;st+=n;for(const c of g.s.c)seen[c.k]=1;for(const p of g.s.P)if(p.used)seen['B'+p.b]=(seen['B'+p.b]||0)+1;
 if(i%50===0){const h=BR.replay(seed,ext,acts);if(JSON.stringify(h.s)!==JSON.stringify(g.s))throw Error('replay');}}
console.log('games ok',fin,'rounds',rs/4000,'steps',st/4000,'ms',Date.now()-t0);
console.log('unused cards',Object.keys(DB.C).filter(k=>!seen[k]),'BR',Object.keys(DB.B).map(k=>k+(seen['B'+k]||0)).join(' '));
(async()=>{// snapshot 重演一致
 {let g=new BR.Game(5,1);for(let i=0;i<120&&g.q;i++){g.ans(BR.quick(g.s,g.q,R));if(g.base&&g.q){const s=JSON.parse(g.base),x=BR.run(s,{});let z=x.next();for(const a of g.since)z=x.next(a);if(JSON.stringify(s)!==JSON.stringify(g.s))throw Error('snap '+i)}}}
 let w=[0,0,0],mx=0;const N=14;await Promise.all([0]);for(let i=0;i<N;i++){const g=new BR.Game(R()*2**31|0,i%2);let n=0;while(g.q&&n++<900){const me=g.q.o===i%2,t=Date.now();const a=me?await BR.think(g,2):BR.quick(g.s,g.q,R);mx=Math.max(mx,Date.now()-t);if(!g.ans(a))throw Error('ai')}w[g.s.win===2?2:g.s.win===i%2?0:1]++}
 console.log('普通 vs 快速策略',w,'max',mx,'sims',BR.think.t)})();
