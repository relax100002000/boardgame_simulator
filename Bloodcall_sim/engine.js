// ===== 卡片資料：a 攻擊、c 顏色、s 段階、n 強化後、t 說明 =====
const DB=(()=>{
const COL={緋:{n:'發火',cost:4,h:'#c8323c'},紫:{n:'狂亂',cost:6,h:'#7b4bb0'},灰:{n:'遠雷',cost:2,h:'#7d8792'},蒼:{n:'不屈',cost:5,h:'#2f7fc4'},黒:{n:'裝填',cost:9,h:'#3a3a42'},桜:{n:'凱旋',cost:7,h:'#d9749c'},藍:{n:'擴張',cost:3,h:'#3b4fa8'}};
const C={
斬1:{n:'斬撃',a:1,s:1,k:'斬',up:'斬2',t:'攻擊 1'},斬2:{n:'斬撃一閃',a:3,s:2,k:'斬',up:'斬3',t:'攻擊 3'},斬3:{n:'絶技【斬閃】',a:6,s:3,k:'斬',t:'攻擊 6'},
血1:{n:'赤血',s:1,k:'血',up:'血2',t:'獲得 1 血'},血2:{n:'赤緋血',s:2,k:'血',up:'血3',t:'獲得 3 血'},血3:{n:'奔流【緋星血】',s:3,k:'血',t:'獲得 6 血'},
桜流:{n:'桜流し',a:1,t:'攻擊 1，獲得 1 血，抽 1 張'},
発狂:{n:'発狂',bad:1,t:'沒有效果。清理階段離場消失'},
欠片:{n:'オボツの欠片',a:1,stay:1,t:'不屈。你的回合開始時獲得 1 血'},ラムダ:{n:'自律人器群【ラムダ】',a:1,stay:1,t:'不屈。回合開始時場上有 3 枚以上，合計獲得 2 血'}};
const R={緋:[['手をつなぐ二人','抽 2 張'],['残り火','抽 1 張，赤緋血加入手牌'],['蘇芳の一族','抽 1 張',3],['帝都の二刀','抽 1 張，斬撃一閃加入手牌'],['廃滅の緋','抽 1 張，手牌 1 張段階 1 術技追憶強化']],
紫:[['京藤の赴任','在你場上時攻擊 -5',-5],['書き記されたカルテ','回合結束時，1 張発狂進你的棄牌'],['京藤家','回合結束時，2 張赤血進你的棄牌'],['死に向かって走る','回合結束時，1 張斬撃放到你的牌庫頂'],['無間の紫','回合結束時，你場上攻擊最高的 1 張進棄牌']],
灰:[['継承／逃げる人','從手牌打出時：手牌 1 張術技追憶強化',1],['覚悟の日','從手牌打出時：抽 2 張',1],['まもるものが出来た日','從手牌打出時：獲得 4 血',1],['白銀の雷','從手牌打出時：絶技【斬閃】加入手牌',1],['雷霆の灰','從手牌打出時：這張攻擊 +6',1]],
蒼:[['落ちる空','回合開始時：手牌 1 張術技追憶強化'],['夏の世界','回合開始時：看牌庫頂 2 張，任意張送血廻，其餘放回'],['暗月の空','回合開始時：赤緋血加入手牌'],['青春の空','回合開始時：獲得 3 血'],['天宆の蒼','回合開始時：斬撃一閃加入手牌，獲得 1 血']],
黒:[['惜別の日','付 1 血：抽 1 張',8,1],['乱戦','付 5 血：絶技【斬閃】加入手牌',8,5],['白昼の悪夢','付 6 血：從牌庫選 1 張放到牌庫頂',8,6],['虎杖','付 7 血：免費想起 1 張公開的想起卡',8,7],['葬送の黒','付 X 血（最多 10）：這張攻擊 +X',8,1]],
桜:[['灯篭流し','抽 1 張，手牌 1 張段階 1 術技追憶強化'],['修羅の始まり','抽 1 張，最多 2 張斬撃加入手牌'],['物狂い','抽 1 張，斬撃一閃加入手牌'],['血神楽【羅生門】','抽 2 張'],['超克の桜','抽 1 張，把你場上另 1 張卡收回手牌']],
藍:[['一人のビアガーデン','可從血廻拿 1 張回手牌，拿了就抽 2 張'],['里帰り','任意張手牌送血廻'],['文化祭','看牌庫頂 2 張，可強化其中 1 張術技進棄牌，其餘棄掉或放回'],['暗月の夜明け','手牌 1 張赤血追憶強化'],['機翼の藍','最多 2 張手牌送血廻，有送就抽 1 張']]};
for(const c in R)R[c].forEach(([n,t,a,x],i)=>{C[c+i]={n,t,a,c,x,stay:c==='蒼',cost:COL[c].cost}});
// 人器：y 年代，h 手牌，w 自傷，k 血継（[覺醒前, 覺醒後]）
const J={緋:{n:'ヒヒイロガネ',f:'廃滅の緋',y:1920,h:[3,4],w:[4,4],k:[2,2],t:['斬撃一閃加入手牌','絶技【斬閃】加入手牌'],b:['蘇芳','廃滅']},
桜:{n:'ウスガネヨロイ',f:'超克の桜',y:1940,h:[4,4],w:[3,4],k:[2,2],t:['1 張斬撃加入手牌','2 張斬撃加入手牌'],b:['桜花','超克'],ext:1},
紫:{n:'トツカマヂチ',f:'無間の紫',y:1950,h:[4,4],w:[2,2],k:[2,2],t:['1 張発狂進對手棄牌','1 張発狂放到對手牌庫頂'],b:['旃茶','無間']},
灰:{n:'シラガネ',f:'雷霆の灰',y:1980,h:[3,3],w:[2,2],k:[2,2],t:['手牌 1 張段階 1 術技追憶強化','手牌 2 張術技追憶強化'],b:['雷電','雷霆']},
蒼:{n:'ニライカナイ',f:'天宆の蒼',y:2000,h:[3,3],w:[3,3],k:[2,2],t:['牌庫頂 2 張送血廻','2 張段階 1 術技從契告書送血廻'],b:['群青','天宆']},
藍:{n:'オボツカグラ',f:'機翼の藍',y:2010,h:[3,3],w:[1,3],k:[2,2],t:['オボツの欠片 1 張或赤血 2 張加入手牌','オボツの欠片加入手牌，再把最多 2 張手牌送血廻並抽同樣張數'],b:['旅路','機翼'],ext:1},
黒:{n:'クトネシリカ',f:'葬送の黒',y:2020,h:[5,5],w:[5,3],k:[1,1],t:['獲得 1 血','獲得 3 血'],b:['追憶','葬送']},
白:{n:'アポイタカラ',f:'星宿の白',y:2040,h:[4,4],w:[1,2],k:[2,2],t:['抽 1 張','看牌庫頂 3 張，1 張加入手牌，其餘放回'],b:['閃光','星宿']}};
const B={蘇芳:{n:'血戦剣術【蘇芳】',w:'clean',c:6,on:1,t:'持續：自傷不再受傷，仍獲得等量的血'},廃滅:{n:'血華終式【廃滅】',w:'turn',c:10,t:'付出的血廻卡中，斬術技全部放到場上'},
桜花:{n:'東雲の刀姫【桜花】',w:'clean',c:8,on:1,t:'持續：清理階段給對手 2 傷害；每回合第一張打出的斬術技讓你抽 1 張'},超克:{n:'翁付五番立血神楽【超克】',w:'battle',c:10,t:'體力變成 1，減少的量加到攻擊（至少 6）'},
旃茶:{n:'Ｎｏ.681【旃茶】',w:'turn',c:6,t:'2 張発狂放到對手牌庫頂'},無間:{n:'彼女のエスあるいはイド【無間】',w:'battle',c:10,t:'把對手場上 1 張卡送進你的棄牌'},
雷電:{n:'血機換装【雷電】',w:'turn',c:2,t:'牌庫頂 4 張送血廻'},雷霆:{n:'超血機換装【雷霆】',w:'battle',c:10,t:'付 10 張以上，攻擊增加付出的張數'},
群青:{n:'ソラヲオモウ【群青】',w:'hurt',c:6,t:'受到的傷害 -8。可重複使用，每次傷害限一次'},天宆:{n:'アオノキオク【天宆】',w:'battle',c:12,t:'攻擊增加你場上卡片的張數'},
追憶:{n:'在りし日の楽園【追憶】',w:'clean',c:4,on:1,t:'持續：血継 +1'},葬送:{n:'【葬送】',w:'battle',c:6,t:'攻擊 +10'},
閃光:{n:'あなたの為に【閃光】',w:'turn',c:8,t:'抽 2 張'},星宿:{n:'この想いと血に懸けて【星宿】',w:'turn',c:12,on:1,t:'持續：攻擊 +8'},
旅路:{n:'俯き、かげる一歩【旅路】',w:'turn',c:5,t:'立刻覺醒；已覺醒則抽 1 張'},機翼:{n:'瞬き、黄金の夏【機翼】',w:'battle',c:6,t:'攻擊增加場上欠片數 ×2'}};
return{C,R,COL,J,B}})();
// ===== 規則引擎：generator 逐一提出選擇，回答為索引陣列；同一種子與回答必得同一局面 =====
const BR=(()=>{
const{C,COL,J,B}=DB,OVER={over:1};
const rnd=s=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(s,a)=>{for(let i=a.length;i>1;){const j=rnd(s)*i--|0;[a[i],a[j]]=[a[j],a[i]]}return a};
function fresh(seed,ext){const s={r:seed|0,ext:ext?1:0,ph:'setup',idx:0,round:0,pact:0,win:-1,c:[],mk:{},sup:{桜流:6,ラムダ:6},P:[]};
 let cols=['緋','紫','灰','蒼','黒'];if(ext)cols=shuf(s,[...cols,'桜','藍']).slice(0,5).sort((a,b)=>COL[a].cost-COL[b].cost);else cols.sort((a,b)=>COL[a].cost-COL[b].cost);
 for(const c of cols)s.mk[c]=shuf(s,[0,1,2,3,4].map(i=>mk(s,c+i)));
 const js=shuf(s,Object.keys(J).filter(j=>ext||!J[j].ext)),h=js.length/2;
 for(const o of[0,1])s.P.push({deal:js.slice(o*h,o*h+h),j:null,b:null,used:0,on:0,aw:0,rot:0,life:20,pool:0,kei:0,first:0,ba:0,hand:[],deck:shuf(s,[...Array(4).fill('斬1'),...Array(6).fill('血1')].map(k=>mk(s,k))),disc:[],field:[],kai:[],lost:0});
 return s}
const mk=(s,k)=>s.c.push({k,b:0,v:0})-1;
const def=(s,i)=>C[s.c[i].k];
const jv=(p,f)=>J[p.j][f][p.aw];
const kmax=p=>jv(p,'k')+(p.on&&p.b==='追憶'?1:0);
const atk=(s,o)=>{const p=s.P[o];return Math.max(0,p.field.reduce((a,i)=>a+(def(s,i).a||0)+s.c[i].b,0)+p.ba+(p.on&&p.b==='星宿'?8:0))};
const sprite=(p,l)=>{for(const i of l){const k=p.indexOf(i);if(k>=0)p.splice(k,1)}};
function* run(s,env){
 const L=(o,t)=>env.log&&env.log(o,t),nm=i=>def(s,i).n,P=s.P;
 const chk=p=>{if(!p.deck.length&&p.disc.length){p.deck=shuf(s,p.disc);p.disc=[];p.deck.forEach(i=>s.c[i].v=0);L(P.indexOf(p),'牌庫重洗')}};
 const drop=(p,i)=>{s.c[i].b=0;p.disc.push(i);chk(p)};
 const popd=p=>{chk(p);if(!p.deck.length)return-1;const i=p.deck.pop();chk(p);return i};   // 牌庫頂 = 陣列尾
 const draw=(p,n)=>{let k=0;while(n--){const i=popd(p);if(i<0)break;s.c[i].v=0;p.hand.push(i);k++}if(k)L(P.indexOf(p),`抽 ${k} 張`)};
 const gain=(p,k)=>{p.hand.push(mk(s,k));L(P.indexOf(p),`「${C[k].n}」加入手牌`)};
 const top=(p,k)=>{const i=typeof k==='number'?k:mk(s,k);s.c[i].v=1;p.deck.push(i)};
 const blood=(p,n)=>{p.pool+=n;L(P.indexOf(p),`獲得 ${n} 血`)};
 const kai=(p,i)=>{s.c[i].b=0;p.kai.push(i)};
 const upg=(p,i)=>{kai(p,i);const k=C[s.c[i].k].up;L(P.indexOf(p),`${nm(i)} 強化為 ${C[k].n}`);return mk(s,k)};
 // 從 ids 選 min~max 張；沒有選擇餘地時自動處理
 function*pick(o,ids,min,max,msg,o2={}){max=Math.min(max,ids.length);min=Math.min(min,max);if(!max)return[];if(min===ids.length)return[...ids];
  const a=yield{o,t:'pick',ids,min,max,msg,...o2};return a.map(k=>ids[k])}
 function*yn(o,msg,o2={}){const a=yield{o,t:'yn',opts:['是','否'],msg,...o2};return a[0]===0}
 const pay=(p,n,best)=>{const val=i=>{const d=def(s,i);return d.k==='斬'?10+d.s:(d.c?5:d.s||0)};const l=[...p.kai].sort((x,y)=>best?val(y)-val(x):val(x)-val(y)).slice(0,n);sprite(p.kai,l);return l};
 function*hurt(o,n,why){const p=P[o];if(n<=0)return 0;
  if(p.b==='群青'&&p.kai.length>=6&&(yield*yn(o,`即將受到 ${n} 傷害（${why}）。付 6 張血廻發動【群青】，傷害 -8？`,{br:1,dmg:n}))){pay(p,6);p.lost+=6;n=Math.max(0,n-8);L(o,'發動【群青】')}
  if(!n)return 0;const d=Math.min(n,p.life);p.life-=d;p.pool+=d;L(o,`受到 ${n} 傷害（${why}）`);if(p.life<=0){s.win=o^1;throw OVER}return n}
 function*remem(o,ids,min,max,msg){const p=P[o],l=yield*pick(o,ids,min,max,msg,{up:1});for(const i of l){sprite(p.hand,[i]);p.hand.push(upg(p,i))}}
 const arts=(p,m)=>p.hand.filter(i=>C[s.c[i].k].up&&def(s,i).s<=m);
 function*place(o,i,fromHand){const p=P[o],q=P[o^1],k=s.c[i].k,d=C[k];p.field.push(i);
  if(k==='血1')blood(p,1);else if(k==='血2')blood(p,3);else if(k==='血3')blood(p,6);
  else if(k==='桜流'){blood(p,1);draw(p,1)}
  if(d.k==='斬'&&fromHand&&!p.first){p.first=1;if(p.on&&p.b==='桜花')draw(p,1)}
  if(!d.c)return;const n=+k.slice(1);
  if(d.c==='緋'){draw(p,1);if(n===0)draw(p,1);if(n===1)gain(p,'血2');if(n===3)gain(p,'斬2');if(n===4)yield*remem(o,arts(p,1),1,1,'選 1 張段階 1 術技強化')}
  if(d.c==='灰'&&fromHand){if(n===0)yield*remem(o,arts(p,2),1,1,'選 1 張術技強化');if(n===1)draw(p,2);if(n===2)blood(p,4);if(n===3)gain(p,'斬3');if(n===4)s.c[i].b=6}
  if(d.c==='黒'&&p.pool>=d.x){
   if(n===4){const m=Math.min(10,p.pool),a=yield{o,t:'num',min:0,max:m,msg:'【葬送の黒】裝填：付幾血增加攻擊？'};if(a[0]){p.pool-=a[0];s.c[i].b=a[0];L(o,`裝填 ${a[0]} 血`)}}
   else if(yield*yn(o,`【${d.n}】裝填：${d.t}？`,{load:n})){p.pool-=d.x;L(o,`裝填 ${d.x} 血`);
    if(n===0)draw(p,1);if(n===1)gain(p,'斬3');
    if(n===2){const l=yield*pick(o,[...p.deck].sort((a,b)=>a-b),1,1,'從牌庫選 1 張放到牌庫頂',{hid:1});sprite(p.deck,l);shuf(s,p.deck);p.deck.forEach(i=>s.c[i].v=0);p.deck.push(...l)}
    if(n===3){const cs=Object.keys(s.mk).filter(c=>s.mk[c].length);if(cs.length){const l=yield*pick(o,cs.map(c=>s.mk[c].at(-1)),1,1,'選 1 張想起卡免費想起',{rec:1});yield*recall(o,def(s,l[0]).c)}}}}
  if(d.c==='桜'){draw(p,n===3?2:1);if(n===0)yield*remem(o,arts(p,1),1,1,'選 1 張段階 1 術技強化');
   if(n===1){const a=yield{o,t:'num',min:0,max:2,msg:'要拿幾張斬撃加入手牌？'};for(let z=0;z<a[0];z++)gain(p,'斬1')}
   if(n===2)gain(p,'斬2');
   if(n===4){const l=yield*pick(o,p.field.filter(x=>x!==i),1,1,'選場上 1 張卡收回手牌',{ret:1});for(const x of l){sprite(p.field,[x]);s.c[x].b=0;p.hand.push(x);L(o,`收回 ${nm(x)}`)}}}
  if(d.c==='藍'){if(s.sup.ラムダ>0){s.sup.ラムダ--;p.field.push(mk(s,'ラムダ'))}
   if(n===0){const l=yield*pick(o,[...p.kai],0,1,'可從血廻選 1 張回手牌，並抽 2 張',{get:1});if(l.length){sprite(p.kai,l);p.hand.push(...l);L(o,`從血廻取回 ${nm(l[0])}`);draw(p,2)}}
   if(n===1)yield*purge(o,99,'選任意張手牌送血廻');
   if(n===2)yield*festa(o);
   if(n===3)yield*remem(o,p.hand.filter(x=>s.c[x].k==='血1'),1,1,'選 1 張赤血強化');
   if(n===4&&(yield*purge(o,2,'最多 2 張手牌送血廻，有送就抽 1 張')))draw(p,1)}}
 function*purge(o,m,msg){const p=P[o],l=yield*pick(o,[...p.hand],0,m,msg,{purge:1});sprite(p.hand,l);l.forEach(i=>kai(p,i));if(l.length)L(o,`${l.length} 張送血廻`);return l.length}
 const look=(p,n)=>{const a=[];while(n--){const i=popd(p);if(i<0)break;a.push(i)}return a};
 function*putback(o,a,msg){const p=P[o];if(a.length>1){const l=yield*pick(o,a,1,1,msg||'選要放在最上面的那張',{top:1});a=[...a.filter(x=>x!==l[0]),l[0]]}p.deck.push(...a)}
 function*festa(o){const p=P[o];let a=look(p,2);const up=a.filter(i=>C[s.c[i].k].up);
  const l=yield*pick(o,up,0,1,'可選 1 張術技強化並進棄牌'+(a.length>up.length?`（另有：${a.filter(i=>!up.includes(i)).map(nm).join('、')}）`:''),{up:1});
  for(const i of l){a=a.filter(x=>x!==i);const n=upg(p,i);p.disc.push(n)}
  const d=yield*pick(o,a,0,a.length,'選要棄掉的卡，其餘放回牌庫頂',{purge:1});a=a.filter(x=>!d.includes(x));yield*putback(o,a);p.disc.push(...d);chk(p)}
 function*recall(o,c){const p=P[o],i=s.mk[c].pop();L(o,`想起 ${nm(i)}`);if(c==='紫'){top(P[o^1],i);return}yield*place(o,i,false)}
 function*wound(o){const p=P[o],q=P[o^1],n=jv(p,'w');p.rot=1;L(o,'自傷');if(p.on&&p.b==='蘇芳')blood(p,n);else yield*hurt(o,n,'自傷');
  const a=p.aw;switch(p.j){
  case'緋':gain(p,a?'斬3':'斬2');break;
  case'桜':gain(p,'斬1');if(a)gain(p,'斬1');break;
  case'紫':{const i=mk(s,'発狂');if(a)top(q,i);else drop(q,i);L(o,a?'発狂放到對手牌庫頂':'発狂進對手棄牌');break}
  case'灰':yield*remem(o,arts(p,a?2:1),a?2:1,a?2:1,a?'選 2 張術技強化':'選 1 張段階 1 術技強化');break;
  case'蒼':if(a){kai(p,mk(s,'斬1'));kai(p,mk(s,'斬1'))}else look(p,2).forEach(i=>kai(p,i));L(o,'2 張送血廻');break;
  case'藍':if(a){gain(p,'欠片');const n=yield*purge(o,2,'最多 2 張手牌送血廻，抽同樣張數');draw(p,n)}else{const z=yield{o,t:'yn',opts:['オボツの欠片 1 張','赤血 2 張'],msg:'選擇自傷效果',obo:1};if(z[0]===0)gain(p,'欠片');else{gain(p,'血1');gain(p,'血1')}}break;
  case'黒':blood(p,a?3:1);break;
  case'白':if(!a)draw(p,1);else{const v=look(p,3),l=yield*pick(o,v,1,1,'選 1 張加入手牌',{get:1});p.hand.push(...l);yield*putback(o,v.filter(x=>!l.includes(x)))}}}
 const brok=(p,w)=>p.b&&!p.used&&B[p.b].w===w&&p.kai.length>=B[p.b].c;
 function*brTurn(o){const p=P[o],c=B[p.b].c,l=pay(p,c,p.b==='廃滅');p.used=1;p.on=B[p.b].on?1:0;L(o,`發動 ${B[p.b].n}`);
  if(p.b==='廃滅'){for(const i of l)if(def(s,i).k==='斬')p.field.push(i);else p.lost++}else p.lost+=c;
  if(p.b==='旃茶'){top(P[o^1],'発狂');top(P[o^1],'発狂')}if(p.b==='雷電')look(p,4).forEach(i=>kai(p,i));if(p.b==='閃光')draw(p,2);if(p.b==='旅路'){if(p.aw)draw(p,1);else{p.aw=1;L(o,'人器覺醒')}}}
 function*start(o){const p=P[o];let l=p.field.filter(i=>C[s.c[i].k].stay&&s.c[i].k!=='ラムダ');
  if(p.field.filter(i=>s.c[i].k==='ラムダ').length>2)blood(p,2);
  for(const i of l.filter(i=>s.c[i].k==='欠片')){blood(p,1)}l=l.filter(i=>s.c[i].k!=='欠片');
  while(l.length){const i=l.length>1&&new Set(l.map(x=>s.c[x].k)).size>1?(yield*pick(o,l,1,1,'選下一個處理的【不屈】效果',{ord:1}))[0]:l[0];l=l.filter(x=>x!==i);const k=s.c[i].k;L(o,`${nm(i)} 的效果`);
   if(k==='蒼0')yield*remem(o,arts(p,2),1,1,'選 1 張術技強化');
   if(k==='蒼1'){const a=look(p,2),z=yield*pick(o,a,0,2,'牌庫頂 2 張，選要送血廻的',{purge:1});z.forEach(x=>kai(p,x));yield*putback(o,a.filter(x=>!z.includes(x)));chk(p)}
   if(k==='蒼2')gain(p,'血2');if(k==='蒼3')blood(p,3);if(k==='蒼4'){gain(p,'斬2');blood(p,1)}}}
 function*turn(o){const p=P[o];p.kei=kmax(p);p.first=0;let spent=0;L(o,'— 回合開始 —');yield*start(o);
  for(;;){const opts=[];p.kei=Math.max(0,kmax(p)-spent);
   for(const i of p.hand)opts.push({a:'play',i});if(!p.rot)opts.push({a:'wound'});
   if(p.kei>0){for(const c in s.mk)if(s.mk[c].length&&p.pool>=COL[c].cost)opts.push({a:'recall',c});
    for(const k of['斬1','斬2','血1','血2'])if(p.hand.filter(i=>s.c[i].k===k).length>1)opts.push({a:'up',k});
    if(s.ext&&s.sup.桜流>0&&p.hand.some(i=>s.c[i].k==='斬1')&&p.hand.some(i=>s.c[i].k==='血1'))opts.push({a:'up',k:'桜流'})}
   if(brok(p,'turn'))opts.push({a:'br'});if(!p.hand.length)opts.push({a:'end'});
   const m=opts[(yield{o,t:'main',opts})[0]];
   if(m.a==='end')break;
   if(m.a==='play'){sprite(p.hand,[m.i]);L(o,`打出 ${nm(m.i)}`);yield*place(o,m.i,true)}
   if(m.a==='wound')yield*wound(o);
   if(m.a==='recall'){spent++;p.pool-=COL[m.c].cost;yield*recall(o,m.c)}
   if(m.a==='up'){spent++;const f=k=>p.hand.find(i=>s.c[i].k===k);const ks=m.k==='桜流'?['斬1','血1']:[m.k,m.k];for(const k of ks){const i=f(k);sprite(p.hand,[i]);kai(p,i)}if(m.k==='桜流')s.sup.桜流--;gain(p,m.k==='桜流'?'桜流':C[m.k].up)}
   if(m.a==='br')yield*brTurn(o)}
  for(const i of p.field.filter(i=>def(s,i).c==='紫'&&s.c[i].k!=='紫0')){if(!p.field.includes(i))continue;const k=s.c[i].k;L(o,`${nm(i)} 的效果`);
   if(k==='紫1')drop(p,mk(s,'発狂'));if(k==='紫2'){drop(p,mk(s,'血1'));drop(p,mk(s,'血1'))}if(k==='紫3')top(p,'斬1');
   if(k==='紫4'){const v=x=>(def(s,x).a||0)+s.c[x].b,h=p.field.filter(x=>def(s,x).a);if(h.length){const m=Math.max(...h.map(v)),l=yield*pick(o,h.filter(x=>v(x)===m),1,1,'選 1 張攻擊最高的卡進棄牌',{lose:1});sprite(p.field,l);L(o,`${nm(l[0])} 進棄牌`);drop(p,l[0])}}}
  p.pool=0;L(o,'回合結束')}
 function*battle(){const f=s.pact,g=f^1,go=[];L(-1,`— 血戰（${atk(s,0)} 對 ${atk(s,1)}）—`);
  for(const o of[g,f]){const p=P[o];if(!brok(p,'battle'))continue;
   if(p.b==='雷霆'){const m=p.kai.length,a=yield{o,t:'num',min:9,max:m,zero:1,br:1,msg:`發動【雷霆】？付幾張血廻（攻擊 +同數）；選 9 代表不發動`};if(a[0]>9){pay(p,a[0]);p.lost+=a[0];go.push([o,a[0]])}}
   else if(yield*yn(o,`付 ${B[p.b].c} 張血廻發動 ${B[p.b].n}？${B[p.b].t}`,{br:1})){pay(p,B[p.b].c);p.lost+=B[p.b].c;go.push([o,0])}}
  for(const[o,x]of go){const p=P[o],q=P[o^1];p.used=1;L(o,`發動 ${B[p.b].n}`);
   if(p.b==='雷霆')p.ba+=x;if(p.b==='葬送')p.ba+=10;if(p.b==='天宆')p.ba+=p.field.length;if(p.b==='機翼')p.ba+=2*p.field.filter(i=>s.c[i].k==='欠片').length;
   if(p.b==='超克'){const x=p.life-1;p.life=1;p.ba+=Math.max(6,x)}
   if(p.b==='無間'){const l=yield*pick(o,[...q.field],1,1,'選對手場上 1 張卡，送進你的棄牌',{steal:1});sprite(q.field,l);l.forEach(i=>{L(o,`奪走 ${nm(i)}`);drop(p,i)})}}
  const A=[atk(s,0),atk(s,1)],w=A[0]===A[1]?-1:A[0]>A[1]?0:1;s.last={A};
  if(w<0)L(-1,`${A[0]} 對 ${A[1]}，沒有傷害`);else{L(-1,`${A[0]} 對 ${A[1]}`);const n=yield*hurt(w^1,Math.abs(A[0]-A[1]),'血戰');
   if(n){s.pact=w;const p=P[w];for(const i of p.field.filter(i=>def(s,i).c==='桜')){const l=yield*pick(w,p.field.filter(x=>def(s,x).k==='斬'&&def(s,x).up),0,2,'【凱旋】最多 2 張場上斬術技強化並進棄牌',{up:1});for(const x of l){sprite(p.field,[x]);drop(p,upg(p,x))}}}}
  for(const o of[0,1])if(P[o].life<=10&&!P[o].aw){P[o].aw=1;L(o,'人器覺醒')}}
 function*clean(){const f=s.pact;for(const o of[f^1,f]){const p=P[o];if(brok(p,'clean')&&(yield*yn(o,`付 ${B[p.b].c} 張血廻發動 ${B[p.b].n}？${B[p.b].t}`,{br:1}))){pay(p,B[p.b].c);p.lost+=B[p.b].c;p.used=p.on=1;L(o,`發動 ${B[p.b].n}`)}}
  for(const o of[f^1,f])if(P[o].on&&P[o].b==='桜花')yield*hurt(o^1,2,'桜花');
  for(const o of[f,f^1]){const p=P[o],keep=[];p.ba=0;for(const i of p.field){const d=def(s,i);if(d.stay)keep.push(i);else if(!d.bad){s.c[i].b=0;p.disc.push(i)}}p.field=keep;p.rot=0;chk(p);draw(p,jv(p,'h'))}}
 try{if(s.ph==='setup'){for(const o of[0,1]){const p=P[o];p.j=p.deal[(yield{o,t:'jinki',opts:p.deal,msg:'選擇你的人器'})[0]];p.b=J[p.j].b[(yield{o,t:'bsel',opts:J[p.j].b,msg:'選擇血之想起（對手看不到）'})[0]]}
   s.pact=J[P[0].j].y<J[P[1].j].y?0:1;for(const o of[s.pact,s.pact^1])draw(P[o],jv(P[o],'h'));s.ph='turn';s.round=1}
  for(;;){if(s.idx<2){env.mark&&env.mark();const o=s.idx?s.tf^1:(s.tf=s.pact);yield*turn(o);s.idx++;if(s.idx<2)continue}
   if(env.stop&&s.round>=env.stop){yield*battle();return}
   yield*battle();yield*clean();s.idx=0;s.round++;if(s.round>150){s.win=2;return}}
 }catch(e){if(e!==OVER)throw e}}
const ok=(q,a)=>{if(!Array.isArray(a)||a.some(x=>!Number.isInteger(x)))return false;if(q.t==='num')return a.length===1&&a[0]>=q.min&&a[0]<=q.max;if(q.t==='pick')return a.length>=q.min&&a.length<=q.max&&new Set(a).size===a.length&&a.every(x=>x>=0&&x<q.ids.length);return a.length===1&&a[0]>=0&&a[0]<q.opts.length};
// 一局：保存回合開始的快照，讓電腦能從快照快速重演
class Game{constructor(seed,ext){this.s=fresh(seed,ext);this.log=[];this.base=null;this.since=[];this.n=0;this.boot({log:(o,t)=>this.log.push([this.s.round,o,t]),mark:()=>{this.base=JSON.stringify(this.s);this.since=[]}})}
 boot(env){this.g=run(this.s,env);this.q=this.g.next().value||null}
 ans(a){if(!this.q||!ok(this.q,a))return false;this.since.push(a);this.n++;this.q=this.g.next(a).value||null;return true}}
function replay(seed,ext,acts){const g=new Game(seed,ext);for(const a of acts){if(!g.ans(String(a).split('.').filter(x=>x!=='').map(Number)))break}return g}
// ===== 電腦：快速策略 + 隨機模擬。模擬前重洗看不到的牌 =====
const cval=(s,i)=>{const k=s.c[i].k,d=C[k];if(d.bad)return-3;if(d.c==='紫')return-4;if(d.c)return 2+d.cost*.8;return{斬1:.6,斬2:2.5,斬3:5.5,血1:.5,血2:2.2,血3:4,桜流:2.5,欠片:2.5,ラムダ:2}[k]||0};
function quick(s,q,R){const p=s.P[q.o],nz=x=>R()*x,best=(a,f)=>{let b=-1e9,k=0;a.forEach((x,i)=>{const v=f(x,i);if(v>b){b=v;k=i}});return[k]};
 if(q.t==='jinki'||q.t==='bsel')return[R()*q.opts.length|0];
 if(q.t==='main')return best(q.opts,m=>{switch(m.a){
  case'play':{const d=def(s,m.i),k=s.c[m.i].k;const pair=p.kei>0&&d.up&&p.hand.filter(x=>s.c[x].k===k).length>1;return(k==='血1'||k==='血2'||k==='血3'?(pair&&p.pool<2?3:5.5):d.c==='緋'||k==='桜流'||k==='灰1'?9:d.c?6:2)+nz(3)}
  case'wound':{const w=p.on&&p.b==='蘇芳'?0:jv(p,'w');return p.life-w<=(p.j==='黒'?4:3)?-20:7+nz(5)}
  case'recall':return m.c==='紫'?5+nz(4):4+COL[m.c].cost*.45+nz(3);
  case'up':return(m.k==='斬2'||m.k==='血2'?6:4)+nz(4);case'br':return 7+nz(4);default:return .5}});
 if(q.t==='num')return[q.zero?(q.max>9&&R()<.75?q.max:9):R()<.8?q.max:q.min+(R()*(q.max-q.min+1)|0)];
 if(q.t==='yn'){if(q.dmg)return[q.dmg>=5||q.dmg>=p.life?0:1];if(q.obo)return[R()<.6?0:1];if(q.br){const w=B[p.b].w;return[w==='clean'||R()<(p.b==='超克'?.15:.6)?0:1]}return[R()<.85?0:1]}
 const v=q.ids.map((x,i)=>[cval(s,x)+nz(.8),i]);
 if(q.purge){return v.filter(([x])=>x<1.4).sort((a,b)=>a[0]-b[0]).slice(0,q.max).map(x=>x[1])}
 v.sort((a,b)=>q.lose?a[0]-b[0]:b[0]-a[0]);return v.slice(0,q.up||q.get?q.max:Math.max(1,q.min)).map(x=>x[1])}
const worth=(s,o)=>{const p=s.P[o];let v=0;for(const z of[p.hand,p.deck,p.disc,p.field])for(const i of z)v+=cval(s,i);const n=p.hand.length+p.deck.length+p.disc.length+p.field.length;return p.life+v*.25+v/Math.max(8,n)*2.2+Math.min(12,p.kai.length)*(p.used&&p.b!=='群青'?0:.35)+(p.on?4:0)+p.pool*.15};
const evl=(s,o)=>s.win===o?1:s.win===(o^1)?-1:Math.tanh((worth(s,o)-worth(s,o^1))/14)*.8;
async function think(G,lv){const q=G.q,o=q.o,R=Math.random;if(q.t==='jinki'||q.t==='bsel'||!G.base)return quick(G.s,q,R);
 let cand;if(q.t==='pick'){const seen={};cand=[];for(let i=0;i<14;i++){const a=quick(G.s,q,()=>R()*(i?4:1)),k=[...a].sort().join();if(!seen[k]){seen[k]=1;cand.push(a)}}if(!q.min)seen['']||cand.push([]);q.ids.forEach((x,i)=>{if(q.min<=1&&!seen[i]&&cand.length<9)cand.push([i])})}
 else if(q.t==='num'){cand=[];const st=Math.max(1,Math.ceil((q.max-q.min)/5));for(let i=q.max;i>=q.min;i-=st)cand.push([i]);if(cand.at(-1)[0]!==q.min)cand.push([q.min])}
 else{const seen={};cand=q.opts.map((_,i)=>[i]).filter(([i])=>{const m=q.opts[i];const k=m.a==='play'?'p'+G.s.c[m.i].k:i;return seen[k]?0:seen[k]=1})}
 if(cand.length===1)return cand[0];
 const N=cand.map(()=>0),W=cand.map(()=>0),end=performance.now()+[0,150,700,1800][lv],stop=G.s.round+(lv>2?2:1);let last=performance.now(),t=0;
 while(performance.now()<end){let k=0;if(t<cand.length*3)k=t%cand.length;else{let b=-9;cand.forEach((_,i)=>{const u=W[i]/N[i]+.45*Math.sqrt(Math.log(t)/N[i]);if(u>b){b=u;k=i}})}t++;
  const s=JSON.parse(G.base),g=run(s,{stop});let z=g.next();for(const a of G.since)z=g.next(a);
  s.r=(R()*2**32)|0;hide(s,o,z.value);z=g.next(cand[k]);let c=0;while(!z.done&&c++<400)z=g.next(quick(s,z.value,R));
  N[k]++;W[k]+=evl(s,o);if(performance.now()-last>40){await new Promise(r=>setTimeout(r));last=performance.now()}}
 let b=0;cand.forEach((_,i)=>{if(N[i]>N[b])b=i});if(lv===1&&R()<.35)return quick(G.s,q,R);think.t=t;return cand[b]}
// 把 o 看不到的牌重新洗過（已公開放到牌庫頂的留在原位）
function hide(s,o){for(const w of[0,1]){const p=s.P[w],sl=[];p.deck.forEach((i,k)=>{if(!s.c[i].v)sl.push([p.deck,k])});if(w!==o)p.hand.forEach((i,k)=>sl.push([p.hand,k]));const v=shuf(s,sl.map(([z,k])=>z[k]));sl.forEach(([z,k],n)=>z[k]=v[n])}
 if(s.P[o^1].b&&!s.P[o^1].used){const q=s.P[o^1];if(q.b!=='群青')q.b=J[q.j].b[rnd(s)*2|0]}
 for(const c in s.mk){const m=s.mk[c],h=shuf(s,m.slice(0,-1));s.mk[c]=[...h,...m.slice(-1)]}}
return{Game,replay,ok,quick,think,atk,kmax,jv,def,run,hide}})();
