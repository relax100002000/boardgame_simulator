const{BR,DB}=eval(require('fs').readFileSync(require('path').join(__dirname,'../engine.js'),'utf8')+';({BR,DB})');
const ok=(c,m)=>{if(!c)throw Error('FAIL '+m);console.log('ok',m)};
// 直接擺局面測試特定效果
function setup(j,b,kai,extra){const g=new BR.Game(7,1),s=g.s;s.P[0].j=j;s.P[0].b=b;s.P[1].j='黒';s.P[1].b='追憶';s.ph='turn';s.pact=0;s.round=1;const add=(z,k)=>{s.c.push({k,b:0,v:0});z.push(s.c.length-1);return s.c.length-1};for(let i=0;i<kai;i++)add(s.P[0].kai,i%2?'斬3':'血1');extra(s,add);g.boot({log:(o,t)=>g.log.push([s.round,o,t])});return g}
const find=(g,f)=>[g.q.opts.findIndex(f)];
{const g=setup('蒼','群青',12,()=>{});g.ans(find(g,m=>m.a==='wound'));ok(g.q.t==='yn'&&g.q.dmg===3,'群青提示');g.ans([0]);ok(g.s.P[0].life===20&&g.s.P[0].pool===0&&g.s.P[0].kai.length===8&&!g.s.P[0].used,'群青擋自傷、無血、可重複（餘6+自傷效果2）')}
{const g=setup('緋','廃滅',12,()=>{});g.ans(find(g,m=>m.a==='br'));ok(g.s.P[0].field.length===6&&g.s.P[0].kai.length===2&&BR.atk(g.s,0)===36,'廃滅把 6 張斬閃放上場')}
{const g=setup('桜','超克',10,(s,add)=>{s.P[0].life=15});g.ans(find(g,m=>m.a==='end'));while(g.q.o===1&&g.q.t==='main')g.ans(find(g,m=>m.a==='end'));ok(g.q.br,'超克提示');g.ans([0]);ok(g.log.some(l=>/14 對 0/.test(l[2]))&&g.s.P[0].life===1&&g.s.P[1].life===6&&g.s.P[1].aw&&g.s.P[0].aw,'超克 14 傷害、雙方覺醒')}
{const g=setup('緋','蘇芳',6,(s,add)=>{add(s.P[0].hand,'灰2')});g.ans([0]);ok(g.s.P[0].pool===4,'灰從手牌 +4 血')}
{const g=setup('緋','蘇芳',0,(s,add)=>{s.P[0].pool=30;s.mk={黒:[add([],'黒0'),add([],'黒3')]}});g.ans(find(g,m=>m.a==='recall'));ok(g.q.load===3,'虎杖');g.ans([0]);ok(g.s.P[0].field.length===2&&g.s.P[0].pool===14,'虎杖免費想起下一張黒 pool='+g.s.P[0].pool)}
{const g=setup('緋','蘇芳',0,(s,add)=>{add(s.P[0].field,'桜1');add(s.P[0].field,'斬2');add(s.P[0].field,'斬1')});g.ans(find(g,m=>m.a==='end'));while(g.q.o===1)g.ans(find(g,m=>m.a==='end'));ok(/凱旋/.test(g.q.msg),'凱旋');g.ans([0,1]);const p=g.s.P[0],all=[...p.deck,...p.hand,...p.disc].map(i=>g.s.c[i].k).sort().join();ok(all.includes('斬2')&&all.includes('斬3')&&p.kai.length===2,'凱旋強化 '+all)}
{const g=setup('藍','旅路',0,(s,add)=>{for(let i=0;i<4;i++)add(s.P[0].field,'ラムダ')});ok(g.s.P[0].pool===2,'ラムダ 4 枚只給 2 血')}
{const g=setup('緋','蘇芳',0,(s,add)=>{s.P[0].pool=6;s.mk={紫:[add([],'紫0')]};s.P[1].deck=[add([],'血1'),add([],'血1')]});g.ans(find(g,m=>m.a==='recall'));const d=g.s.P[1].deck;ok(g.s.c[d.at(-1)].k==='紫0'&&!g.s.P[0].field.length,'紫放到對手牌庫頂')}
