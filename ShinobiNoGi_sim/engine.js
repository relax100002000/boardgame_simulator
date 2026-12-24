// ===== 卡片資料 =====
// y 類型（S 忍者、J 忍術、O 隨從、M 卷軸）、c 要求、r 消耗、x 張數、d 所屬忍者、t 效果
// 隨從：w 發動條件 'rest'（休息）或 'fox'（休息＋消耗 1，或休息＋除外），p 發動時的消耗，e 有登場效果
const DB=(()=>{
const D={ // 忍者牌組
raika:{n:'葉隱 來花',j:'葉隠 來花',h:'#5b2d91'},rin:{n:'多多良 燐',j:'多々良 燐',h:'#b3322b'},shishina:{n:'玖牙 獅子那',j:'玖牙 獅子那',h:'#8a4a2c'},
nui:{n:'四葩 努依',j:'四葩 ぬい',h:'#1f7352'},kiki:{n:'稀鬼',j:'稀鬼',h:'#a32470'},aoi:{n:'望月 葵',j:'望月 葵',h:'#2456b8'},
yae:{n:'天祇 夜迴',j:'天祇 夜廻',h:'#41527d'},misa:{n:'九十九 操',j:'九十九 操',h:'#a3672a'},hitsugi:{n:'蘆亞 卑嗣',j:'芦亜 卑嗣',h:'#1d7f7c'}};
const S=(d,c,r,yn,yt,on,ot,tip)=>({y:'S',d,n:D[d].n,j:D[d].j,c,r,x:1,yn,yt,on,ot,t:`場上【${yn}】休息：${yt}　牌堆【${on}】${ot}`,tip});
const J=(d,n,j,c,r,x,t)=>({y:'J',d,n,j,c,r,x,t}),O=(d,n,j,c,r,x,w,p,t,o={})=>({y:'O',d,n,j,c,r,x,w,p,t,...o});
const C={
raika:S('raika',3,1,'影縛','選對手 1 列，把該列最多 2 張隨從變成休息','忍之極意','攻擊 2 次','隱密攻擊，拆掉對手的防禦'),
kageuchi:J('raika','伐影','影討ち',1,0,4,'攻擊 1 次，然後除外這張卡'),
urakosaku:J('raika','暗中行事','裏工作',2,0,2,'到你下個回合開始前，你的卡不會被除外，改為進棄牌區'),
kamikoroshi:J('raika','弒神','神殺し',3,2,1,'把對手 1 張隨從棄掉，然後除外這張卡'),
bakedanuki:O('raika','怪化狸','化け狸',2,1,3,'rest',0,'公開牌堆頂 1 張加入手牌（登場時也會發動）',{e:1}),
rin:S('rin',3,1,'速射','牌堆頂 2 張棄掉，然後攻擊 1 次','滅神炮','牌堆頂 2 張棄掉，然後把對手 1 張要求 3 以下的隨從棄掉','燒自己的牌堆換火力'),
midareuchi:J('rin','亂射','乱れ撃ち',2,0,2,'牌堆頂 2 張棄掉，然後選對手最多 2 張不同的蓋牌，各攻擊 1 次'),
souten:J('rin','裝填','装填',2,0,2,'牌堆頂 2 張棄掉，然後選自己 1 張棄牌放到任意列的能量區'),
shiranui:O('rin','不知火','不知火',2,1,4,'rest',2,'攻擊 1 次。本回合你要求 2 以下的卡消耗 -1'),
enenra:O('rin','煙煙羅','煙々羅',2,1,2,'rest',0,'從棄牌區把最多 2 張隨從加入手牌。卷軸被奪走時，除外場上的這張卡',{bye:1}),
shishina:S('shishina',4,1,'咆哮共鳴','把自己最多 2 張休息的隨從變回備戰','獸心憑依','選自己最多 3 張不同名、要求 3 以下的隨從，發動效果','連續發動隨從'),
kitou:J('shishina','祈禱','祈祷',1,0,3,'把自己 1 張蓋牌移到別列，或交換自己 2 張蓋牌'),
mikokagura:J('shishina','巫女神樂','巫女神楽',3,1,1,'把自己最多 3 張休息的隨從變回備戰，然後除外這張卡'),
nekomata:O('shishina','貓又','猫又',2,0,2,'fox',1,'攻擊對手的手牌 1 次'),
inugami:O('shishina','戌神','戌神',2,0,2,'fox',1,'攻擊對手的牌堆 1 次'),
kyuubi:O('shishina','九尾','九尾',3,1,2,'fox',1,'攻擊對手的蓋牌 1 次'),
nui:S('nui',4,1,'森林的預兆','公開 1 張手牌放到牌堆底，然後公開牌堆頂 1 張加入手牌','降神','從手牌或棄牌區選 1 張隨從登場','濾牌、調整能量、直接召喚'),
takusen:J('nui','森林的神諭','森の託宣',1,0,3,'把自己 1 張能量移到別列，然後公開牌堆頂 1 張加入手牌'),
tenkei:J('nui','天惠','天恵',1,0,3,'公開牌堆頂 2 張加入手牌。每回合限發動 1 次'),
kanrei:J('nui','喚靈','精霊降し',4,2,2,'從手牌選 1 張要求 3 以下的隨從登場，然後除外這張卡'),
kodama:O('nui','木靈','木霊',3,2,2,'rest',0,'選自己 1 張棄牌放到任意列的能量區'),
kiki:S('kiki',4,2,'無邪鬼','自己看牌堆頂 1 張，放回去或蓋到空的蓋放區','大顯鬼通','發動自己蓋放區的 1 張卷軸（本回合蓋的也可以）','沒有忍術，全是強力隨從'),
kooni:O('kiki','小鬼','小鬼',4,3,2,'rest',0,'本回合你的卡消耗 -1'),
gaki:O('kiki','餓鬼','餓鬼',4,3,2,'rest',1,'把對手最多 2 張能量棄掉。卷軸被奪走時，除外場上的這張卡',{bye:1}),
amanojaku:O('kiki','天邪鬼','天邪鬼',4,3,3,'rest',0,'把任一方的 1 張能量移到同一方的別列'),
ibaraki:O('kiki','茨姬童子','茨姫童子',3,2,2,'rest',0,'和同列自己能量區的 1 張隨從交換，換上來的隨從是休息狀態'),
shuten:O('kiki','朱天童子','朱天童子',6,3,1,'rest',4,'攻擊 4 次'),
aoi:S('aoi',0,0,'集中','本回合下一張使用的忍術，要求和消耗 -1','意念合一','從牌堆和棄牌區各選 1 張公開加入手牌，然後洗牌堆','連斬與居合，節奏最快'),
renzoku:J('aoi','連斬','連続斬り',3,1,4,'攻擊 1 次。本回合下一張使用的卡如果是要求 3 以上的忍術，要求和消耗 -1'),
noutou:J('aoi','收刀','納刀',1,0,2,'從棄牌區把最多 2 張「收刀」以外的忍術加入手牌。每回合限發動 1 次'),
iai:J('aoi','居合斬','居合斬り',4,2,1,'對手的手牌、牌堆、蓋牌各攻擊 1 次，順序自選'),
tatara:O('aoi','一本踏鞴','一本踏鞴',3,2,2,'rest',0,'公開牌堆頂 2 張加入手牌，然後棄 1 張手牌'),
tachi:O('aoi','太刀鼬','太刀鼬',4,2,1,'rest',0,'本回合對手牌堆被攻擊的卡不放回牌堆底，改為進棄牌區'),
yae:S('yae',4,2,'旋風','看牌堆頂 3 張，選 1 張公開加入手牌，其餘依任意順序放回','迦樓羅','把對手 1 張隨從收回對手的手牌','移動對手的隨從，借用隨從的能力'),
jintsuu:J('yae','神通力','神通力',2,0,3,'棄掉手牌 1 張要求 4 以下的隨從，然後二選一：發動那張隨從的效果，或公開牌堆頂 2 張加入手牌'),
yatagarasu:O('yae','八咫烏','八咫烏',3,2,2,'rest',0,'抽牌直到手牌有 3 張（不公開）'),
karasu:O('yae','鴉天狗','鴉天狗',3,2,2,'rest',0,'從自己的隨從區、能量區、手牌選最多 2 張隨從，放到任意列的能量區'),
kurama:O('yae','九羅魔天狗','九羅魔天狗',4,2,2,'rest',2,'可以把對手 1 張隨從或忍者移到空的隨從區，然後攻擊 1 次'),
nue:O('yae','鵺','鵺',3,2,1,'rest',0,'選自己最多 2 張棄牌，洗混後放到牌堆底'),
misa:S('misa',3,0,'操器','公開牌堆頂 1 張，是卷軸或忍術就加入手牌，不是就放到任意列的能量區','跳梁跋扈','從牌堆選 1 張要求 2 以下的隨從登場，然後洗牌堆','隨從一張換一張，把對手的卡打進棄牌區'),
hyakki:J('misa','百器夜行','百器夜行',2,1,3,'把自己 1 張隨從和棄牌區 1 張要求相同或大 1 的隨從交換，換上來的是休息狀態'),
furaku:O('misa','不落不落','不落不落',2,1,3,'',0,'登場時：從棄牌區把 1 張要求 2 以下的忍術加入手牌',{e:1}),
keukegen:O('misa','毛羽毛現','毛羽毛現',3,1,2,'rest',2,'攻擊 1 次，公開的卡如果不是卷軸就棄掉'),
ungaikyou:O('misa','雲外鏡','雲外鏡',4,2,1,'rest',1,'從棄牌區選最多 1 張要求 2 以下的隨從登場'),
seto:O('misa','瀨斗大將','瀬斗大将',5,3,1,'rest',1,'攻擊 1 次，不能被防禦，公開的卡如果不是卷軸就棄掉。不能用卷軸的效果登場'),
hitsugi:S('hitsugi',3,0,'天・地','選自己 1 張棄牌放到牌堆頂','真言・臨界','選棄牌區 1 張忍術，發動它的效果','把棄牌放回牌堆，反覆使用忍術'),
shingon:J('hitsugi','真言・展開','真言・展開',2,0,3,'公開牌堆頂 1 張，是忍術就直接發動效果再棄掉，不是就加入手牌'),
hakke:J('hitsugi','八卦・閃衝','八卦・閃衝',2,1,3,'攻擊 1 次，然後選自己 1 張棄牌放到牌堆頂'),
gogyou:J('hitsugi','五行・殲靈','五行・殲霊',4,2,1,'攻擊 2 次'),
kyuukyuu:J('hitsugi','緊急・如律令','緊急・如律令',4,2,1,'從自己的能量區選 1 張隨從登場'),
shikigami:O('hitsugi','式神・十三天將','式神・十三天将',3,1,2,'rest',0,'公開牌堆頂 1 張加入手牌，然後公開 1 張手牌放到牌堆頂或牌堆底'),
maki:{y:'M',d:'',n:'秘傳卷軸',j:'秘伝の巻物',c:3,r:0,x:5,t:'公開牌堆頂 3 張加入手牌，然後可以從手牌選 1 張隨從登場。用完洗回牌堆。不能當能量，也不能用普通攻擊棄掉'}};
return{D,C}})();
// ===== 規則引擎：generator 逐一提出選擇，回答是選項索引陣列；同一種子與回答必得同一局面 =====
const SN=(()=>{
const{D,C}=DB,OVER={over:1},N4=[0,1,2,3];
const rnd=s=>{s.r=(s.r+0x6D2B79F5)|0;let t=Math.imul(s.r^s.r>>>15,1|s.r);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const shuf=(s,a)=>{for(let i=a.length-1;i>0;i--){const j=rnd(s)*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};
const def=(s,i)=>C[s.k[i]],nm=(s,i)=>`《${def(s,i).n}》`,isM=(s,i)=>s.k[i]==='maki',isO=(s,i)=>def(s,i).y==='O';
const rm=(a,i)=>{const k=a.indexOf(i);if(k>=0)a.splice(k,1);return k>=0};
const log=(s,o,t)=>s.log.push([s.turn,o,t]);
const end=(s,w,why)=>{s.win=w;s.why=why;throw OVER};
// ---- 選擇 ----
function* ask(s,o,tag,msg,opts,min=1,max=1,x={}){if(!opts.length)return[];max=Math.min(max,opts.length);min=Math.min(min,max);
 if(min===max&&max===opts.length&&!x.show)return opts;const a=yield{o,tag,msg,opts,min,max,...x};return a.map(k=>opts[k])}
const cards=(ids,z)=>ids.map(i=>({i,z}));
function* pick(s,o,tag,msg,ids,min=1,max=1,x){return(yield* ask(s,o,tag,msg,cards(ids),min,max,x)).map(v=>v.i)}
function* pickCol(s,o,tag,msg,cols,x){const r=yield* ask(s,o,tag,msg,cols.map(c=>({c,t:`第 ${c+1} 列`})),1,1,x);return r.length?r[0].c:-1}
// ---- 牌堆 ----
function rebuild(s,o){const P=s.P[o];if(!P.res.length)end(s,o^1,'牌堆第三次用完');
 P.disc.push(P.res.pop());P.deck=shuf(s,P.disc);P.disc=[];log(s,o,`牌堆用完，加入 1 張備用卷軸後重洗（還剩 ${P.res.length} 張備用）`)}
const need=(s,o)=>{if(!s.P[o].deck.length)rebuild(s,o)};
const top=(s,o)=>{need(s,o);return s.P[o].deck.shift()};
function draw(s,o,n,open=1){const g=[];while(n-->0){const i=top(s,o);s.P[o].hand.push(i);g.push(i)}if(open&&g.length)log(s,o,`公開 ${g.map(i=>nm(s,i)).join('')}加入手牌`);return g}
function mill(s,o,n){const g=[];while(n-->0){const i=top(s,o);s.P[o].disc.push(i);g.push(i)}log(s,o,`從牌堆棄掉 ${g.map(i=>nm(s,i)).join('')}`)}
const exile=(s,o,i)=>{const P=s.P[o];if(P.safe){P.disc.push(i);log(s,o,`${nm(s,i)}改為進棄牌區`)}else{P.ex.push(i);log(s,o,`${nm(s,i)}被除外`)}};
// 每次處理完：棄牌區的卷軸洗回牌堆；牌堆用完就重組
function tidy(s){for(const o of[0,1]){const P=s.P[o];if(!P.deck.length)rebuild(s,o);const m=P.disc.filter(i=>isM(s,i));
 if(m.length){P.disc=P.disc.filter(i=>!isM(s,i));P.deck.push(...m);shuf(s,P.deck);log(s,o,'卷軸洗回牌堆')}}}
// ---- 場面 ----
const slots=(s,o,f=()=>1)=>N4.flatMap(c=>s.P[o].col[c].ot.filter(u=>f(u,c)).map(u=>({i:u.i,c,z:'ot',w:o})));
const otomo=(s,o,f=()=>1)=>slots(s,o,(u,c)=>isO(s,u.i)&&f(u,c));
const unit=(s,o,i)=>{for(const c of N4)for(const u of s.P[o].col[c].ot)if(u.i===i)return{u,c}};
const leave=(s,o,i)=>{const f=unit(s,o,i);if(f)rm(s.P[o].col[f.c].ot,f.u);return f};
const manas=(s,o,f=()=>1)=>N4.flatMap(c=>s.P[o].col[c].mana.filter(i=>f(i,c)).map(i=>({i,c,z:'mana',w:o})));
const delMana=(s,o,i)=>N4.some(c=>rm(s.P[o].col[c].mana,i));
const setCols=(s,o)=>N4.filter(c=>s.P[o].col[c].set);
// 登場：同名可疊放；沒有空格時可棄掉原本的卡換上去
function* enter(s,o,i,rest=false){const P=s.P[o],k=s.k[i],free=N4.filter(c=>!P.col[c].ot.length),same=N4.filter(c=>P.col[c].ot.some(u=>s.k[u.i]===k));
 const opts=[...same.map(c=>({c,t:`第 ${c+1} 列（疊放）`})),...free.map(c=>({c,t:`第 ${c+1} 列`}))];
 if(!free.length)for(const c of N4)if(!same.includes(c))opts.push({c,t:`第 ${c+1} 列（棄掉${nm(s,P.col[c].ot[0].i)}）`,kill:1});
 const[r]=yield* ask(s,o,'slot',`${nm(s,i)}要放在哪一列的隨從區？`,opts,1,1,{zone:'ot',show:opts.length>1,i});
 if(r.kill){P.disc.push(...P.col[r.c].ot.map(u=>u.i));P.col[r.c].ot=[]}
 P.col[r.c].ot.push({i,rest});log(s,o,`${nm(s,i)}在第 ${r.c+1} 列登場`);
 if(def(s,i).e)yield* FX[k](s,o,{i})}
// ---- 攻擊 ----
function* hit(s,o,z,c,a){const e=o^1,E=s.P[e];let i;
 if(z==='set'){const st=E.col[c].ot.filter(u=>!u.rest);
  if(st.length&&!a.noblock){const[y]=yield* ask(s,e,'block',`對手攻擊你第 ${c+1} 列的蓋牌${nm(s,E.col[c].set.i)}，要防禦嗎？`,[{t:`用${nm(s,st[0].i)}防禦（變成休息）`,y:1},{t:'不防禦',y:0}],1,1,{c});
   if(y.y){st[0].rest=true;log(s,e,`用${nm(s,st[0].i)}擋下第 ${c+1} 列的攻擊`);return}}
  i=E.col[c].set.i;E.col[c].set=null}
 else if(z==='hand'){i=E.hand.splice(rnd(s)*E.hand.length|0,1)[0]}
 else i=top(s,e);
 const wh=z==='set'?`第 ${c+1} 列的蓋牌`:z==='hand'?'手牌':'牌堆';
 if(isM(s,i)){s.P[o].got.push(i);log(s,o,`攻擊${wh}，奪走秘傳卷軸！（${s.P[o].got.length}／3）`);
  if(s.P[o].got.length>=3)end(s,o,'奪得 3 張秘傳卷軸');
  for(const u of slots(s,e,u=>def(s,u.i).bye)){leave(s,e,u.i);exile(s,e,u.i)}return}
 let to='';
 if(a.trash){E.disc.push(i);to='，棄掉'}else if(z==='set'){E.col[c].mana.push(i);to='，變成該列的能量'}else if(z==='hand'){E.hand.push(i);to='，放回手牌'}
 else if(s.T.tachi){E.disc.push(i);to='，棄掉'}else{E.deck.push(i);to='，放到牌堆底'}
 log(s,o,`攻擊${wh}，公開${nm(s,i)}${to}`)}
const targets=(s,o,zs)=>{const E=s.P[o^1],r=[];if(zs.includes('set'))for(const c of setCols(s,o^1))r.push({z:'set',c,w:o^1,t:`第 ${c+1} 列的蓋牌${E.col[c].ot.some(u=>!u.rest)?'（可能被防禦）':''}`});
 if(zs.includes('hand')&&E.hand.length)r.push({z:'hand',w:o^1,t:`手牌（${E.hand.length} 張）`});if(zs.includes('deck'))r.push({z:'deck',w:o^1,t:`牌堆（${E.deck.length} 張）`});return r};
const ALL=['set','hand','deck'];
function* attack(s,o,n=1,a={}){const zs=a.zs||ALL;for(let k=1;k<=n;k++){const[r]=yield* ask(s,o,'target',`選擇攻擊目標${n>1?`（第 ${k}／${n} 次）`:''}`,targets(s,o,zs),1,1,{show:zs.length>1,noblock:a.noblock});if(!r)return;yield* hit(s,o,r.z,r.c,a)}}
// ---- 效果 ----
const nonM=(s,a)=>a.filter(i=>!isM(s,i));
function* toMana(s,o,i,msg='放到哪一列的能量區？',cols=N4){const c=yield* pickCol(s,o,'mana',msg,cols,{zone:'mana',i});s.P[o].col[c].mana.push(i);log(s,o,`${nm(s,i)}放到第 ${c+1} 列的能量區`)}
function* killOtomo(s,o,f,msg){const[r]=yield* ask(s,o,'foe',msg,otomo(s,o^1,f),1,1);if(!r){log(s,o,'沒有可以選的隨從');return}leave(s,o^1,r.i);return r.i}
function* stand(s,o,n){const l=otomo(s,o,u=>u.rest),r=yield* ask(s,o,'stand',`選最多 ${n} 張休息的隨從變回備戰`,l,0,n);for(const v of r)unit(s,o,v.i).u.rest=false;if(r.length)log(s,o,`${r.map(v=>nm(s,v.i)).join('')}變回備戰`)}
function* recover(s,o,f,n,min,tag,msg){const P=s.P[o],r=yield* pick(s,o,tag,msg,P.disc.filter(f),min,n);for(const i of r){rm(P.disc,i);P.hand.push(i)}if(r.length)log(s,o,`從棄牌區拿回 ${r.map(i=>nm(s,i)).join('')}`)}
function* discToTop(s,o){const P=s.P[o],[i]=yield* pick(s,o,'top','選 1 張棄牌放到牌堆頂',P.disc);if(i==null)return;rm(P.disc,i);P.deck.unshift(i);log(s,o,`把${nm(s,i)}放到牌堆頂`)}
const FX={
*kageuchi(s,o,x){yield* attack(s,o);x.ex=1},
*urakosaku(s,o){s.P[o].safe=1;log(s,o,'到下個回合開始前，自己的卡不會被除外')},
*kamikoroshi(s,o,x){const i=yield* killOtomo(s,o,()=>1,'選對手 1 張隨從棄掉');if(i!=null){s.P[o^1].disc.push(i);log(s,o,`棄掉對手的${nm(s,i)}`)}x.ex=1},
*bakedanuki(s,o){draw(s,o,1)},
*midareuchi(s,o){mill(s,o,2);const r=yield* ask(s,o,'targets','選對手最多 2 張蓋牌，各攻擊 1 次',targets(s,o,['set']),0,2);for(const v of r)if(s.P[o^1].col[v.c].set)yield* hit(s,o,'set',v.c,{})},
*souten(s,o){mill(s,o,2);yield* FX.kodama(s,o)},
*shiranui(s,o){yield* attack(s,o);s.T.low++},
*enenra(s,o){yield* recover(s,o,i=>isO(s,i),2,0,'take','從棄牌區選最多 2 張隨從加入手牌')},
*kitou(s,o){const P=s.P[o],[a]=yield* ask(s,o,'kitou','選 1 張蓋牌',setCols(s,o).map(c=>({c,i:P.col[c].set.i,z:'set',w:o,t:`第 ${c+1} 列`})),1,1);if(!a)return;
 const b=yield* pickCol(s,o,'kitou2','移到哪一列？（有蓋牌就交換）',N4.filter(c=>c!==a.c),{zone:'set'});[P.col[a.c].set,P.col[b].set]=[P.col[b].set,P.col[a.c].set];log(s,o,`${P.col[a.c].set?'交換':'移動'}第 ${a.c+1} 列與第 ${b+1} 列的蓋牌`)},
*mikokagura(s,o,x){yield* stand(s,o,3);x.ex=1},
*nekomata(s,o){yield* attack(s,o,1,{zs:['hand']})},*inugami(s,o){yield* attack(s,o,1,{zs:['deck']})},*kyuubi(s,o){yield* attack(s,o,1,{zs:['set']})},
*takusen(s,o){const[m]=yield* ask(s,o,'mymana','選自己 1 張能量移到別列',manas(s,o),1,1);if(m){delMana(s,o,m.i);yield* toMana(s,o,m.i,'移到哪一列？',N4.filter(c=>c!==m.c))}draw(s,o,1)},
*tenkei(s,o){draw(s,o,2)},
*kanrei(s,o,x){const P=s.P[o],[i]=yield* pick(s,o,'summon','從手牌選 1 張要求 3 以下的隨從登場',P.hand.filter(i=>isO(s,i)&&def(s,i).c<=3));if(i!=null){rm(P.hand,i);yield* enter(s,o,i)}x.ex=1},
*kodama(s,o){const P=s.P[o],[i]=yield* pick(s,o,'tomana','選 1 張棄牌放到能量區',nonM(s,P.disc));if(i!=null){rm(P.disc,i);yield* toMana(s,o,i)}},
*kooni(s,o){s.T.all++;log(s,o,'本回合消耗 -1')},
*gaki(s,o){const r=yield* ask(s,o,'foemana','選對手最多 2 張能量棄掉',manas(s,o^1),0,2);for(const v of r){delMana(s,o^1,v.i);s.P[o^1].disc.push(v.i)}if(r.length)log(s,o,`棄掉對手的能量 ${r.map(v=>nm(s,v.i)).join('')}`)},
*amanojaku(s,o){const[m]=yield* ask(s,o,'anymana','選任一方的 1 張能量移到別列',[...manas(s,o^1),...manas(s,o)],1,1);if(!m)return;const c=yield* pickCol(s,o,'moveto','移到哪一列？',N4.filter(c=>c!==m.c),{zone:'mana',w:m.w,from:m.c});delMana(s,m.w,m.i);s.P[m.w].col[c].mana.push(m.i);log(s,o,`把${m.w===o?'自己':'對手'}的能量${nm(s,m.i)}移到第 ${c+1} 列`)},
*ibaraki(s,o,x){const f=unit(s,o,x.i);if(!f)return;const M=s.P[o].col[f.c],[i]=yield* pick(s,o,'summon','選同列能量區的 1 張隨從交換上來',M.mana.filter(i=>isO(s,i)));if(i==null)return;
 rm(M.mana,i);rm(M.ot,f.u);M.mana.push(f.u.i);const other=s.k[i]!=='ibaraki'?M.ot.splice(0):[];s.P[o].disc.push(...other.map(u=>u.i));M.ot.push({i,rest:true});log(s,o,`${nm(s,x.i)}和${nm(s,i)}交換`);if(def(s,i).e)yield* FX[s.k[i]](s,o,{i})},
*shuten(s,o){yield* attack(s,o,4)},
*renzoku(s,o){yield* attack(s,o);s.T.nx.push(3)},
*noutou(s,o){yield* recover(s,o,i=>def(s,i).y==='J'&&s.k[i]!=='noutou',2,0,'take','從棄牌區選最多 2 張忍術加入手牌')},
*iai(s,o){const left=[...ALL];while(left.length){const[r]=yield* ask(s,o,'target','居合斬：選擇下一個攻擊目標（手牌、牌堆、蓋牌各 1 次）',targets(s,o,left),1,1,{show:left.length>1});if(!r)return;rm(left,r.z);yield* hit(s,o,r.z,r.c,{})}},
*tatara(s,o){draw(s,o,2);const P=s.P[o],[i]=yield* pick(s,o,'drop','棄 1 張手牌',P.hand);rm(P.hand,i);P.disc.push(i);log(s,o,`棄掉${nm(s,i)}`);if(isM(s,i))tidy(s)},
*tachi(s,o){s.T.tachi=1;log(s,o,'本回合對手牌堆被攻擊的卡會進棄牌區')},
*jintsuu(s,o){const P=s.P[o],[i]=yield* pick(s,o,'drop','棄 1 張要求 4 以下的隨從',P.hand.filter(i=>isO(s,i)&&def(s,i).c<=4));if(i==null)return log(s,o,'沒有可以棄的隨從');rm(P.hand,i);P.disc.push(i);log(s,o,`棄掉${nm(s,i)}`);const k=s.k[i];
 const[m]=yield* ask(s,o,'jin','神通力：選 1 項發動',[...(k==='ibaraki'?[]:[{t:`發動${nm(s,i)}的效果：${C[k].t}`,k}]),{t:'公開牌堆頂 2 張加入手牌'}],1,1);if(m.k)yield* FX[k](s,o,{i:-1});else draw(s,o,2)},
*yatagarasu(s,o){const n=Math.max(0,3-s.P[o].hand.length);draw(s,o,n,0);log(s,o,`抽 ${n} 張`)},
*karasu(s,o){const P=s.P[o],r=yield* ask(s,o,'karasu','選最多 2 張隨從放到能量區',[...cards(P.hand.filter(i=>isO(s,i)),'hand'),...otomo(s,o),...manas(s,o,i=>isO(s,i))],0,2);
 for(const v of r){if(v.z==='hand')rm(P.hand,v.i);else if(v.z==='ot')leave(s,o,v.i);else delMana(s,o,v.i);yield* toMana(s,o,v.i,`${nm(s,v.i)}放到哪一列的能量區？`)}},
*kurama(s,o){const E=s.P[o^1],free=N4.filter(c=>!E.col[c].ot.length);if(free.length){const[v]=yield* ask(s,o,'move','可以選對手 1 張隨從或忍者移到空的隨從區',slots(s,o^1),0,1);if(v){const c=yield* pickCol(s,o,'moveot','移到哪一列？',free,{zone:'ot',w:o^1}),f=leave(s,o^1,v.i);E.col[c].ot.push(f.u);log(s,o,`把${nm(s,v.i)}移到第 ${c+1} 列`)}}yield* attack(s,o)},
*nue(s,o){const P=s.P[o],r=yield* pick(s,o,'nue','選最多 2 張棄牌放到牌堆底',P.disc,0,2);for(const i of r)rm(P.disc,i);P.deck.push(...shuf(s,[...r]));if(r.length)log(s,o,`把 ${r.map(i=>nm(s,i)).join('')}放到牌堆底`)},
*hyakki(s,o){const P=s.P[o],D2=c=>P.disc.filter(i=>isO(s,i)&&(def(s,i).c===c||def(s,i).c===c+1)),l=otomo(s,o,u=>D2(def(s,u.i).c).length),[v]=yield* ask(s,o,'swap','選自己 1 張隨從交換',l,1,1,{show:1});if(!v)return log(s,o,'沒有可以交換的隨從');
 const[i]=yield* pick(s,o,'summon','選棄牌區的隨從換上來',D2(def(s,v.i).c)),M=P.col[v.c];rm(P.disc,i);leave(s,o,v.i);P.disc.push(v.i);if(s.k[i]!==s.k[v.i])P.disc.push(...M.ot.splice(0).map(u=>u.i));M.ot.push({i,rest:true});log(s,o,`${nm(s,v.i)}和${nm(s,i)}交換`);if(def(s,i).e)yield* FX[s.k[i]](s,o,{i})},
*furaku(s,o){yield* recover(s,o,i=>def(s,i).y==='J'&&def(s,i).c<=2,1,1,'take1','從棄牌區選 1 張要求 2 以下的忍術加入手牌')},
*keukegen(s,o){yield* attack(s,o,1,{trash:1})},
*ungaikyou(s,o){const P=s.P[o],[i]=yield* pick(s,o,'summon','從棄牌區選最多 1 張要求 2 以下的隨從登場',P.disc.filter(i=>isO(s,i)&&def(s,i).c<=2),0,1);if(i!=null){rm(P.disc,i);yield* enter(s,o,i)}},
*seto(s,o){yield* attack(s,o,1,{trash:1,noblock:1})},
*shingon(s,o){const i=top(s,o);log(s,o,`公開牌堆頂的${nm(s,i)}`);const P=s.P[o],k=s.k[i];if(def(s,i).y!=='J'){P.hand.push(i);return}
 const x={i};if(k==='shingon')P.disc.push(i);yield* cast(s,o,k,x);if(k!=='shingon'){if(x.ex)exile(s,o,i);else P.disc.push(i)}},
*hakke(s,o){yield* attack(s,o);yield* discToTop(s,o)},
*gogyou(s,o){yield* attack(s,o,2)},
*kyuukyuu(s,o){const[m]=yield* ask(s,o,'summon','從能量區選 1 張隨從登場',manas(s,o,i=>isO(s,i)),1,1);if(m){delMana(s,o,m.i);yield* enter(s,o,m.i)}},
*shikigami(s,o){draw(s,o,1);const P=s.P[o],[i]=yield* pick(s,o,'back','公開 1 張手牌放回牌堆',P.hand,1,1),[w]=yield* ask(s,o,'topbot',`${nm(s,i)}要放在哪裡？`,[{t:'牌堆頂',v:1},{t:'牌堆底',v:0}],1,1,{i});rm(P.hand,i);w.v?P.deck.unshift(i):P.deck.push(i);log(s,o,`把${nm(s,i)}放到${w.t}`)},
*maki(s,o){draw(s,o,3);const P=s.P[o],[i]=yield* pick(s,o,'summon','可以從手牌選 1 張隨從登場',P.hand.filter(i=>isO(s,i)&&s.k[i]!=='seto'),0,1);if(i!=null){rm(P.hand,i);yield* enter(s,o,i)}}};
const YANG={
*raika(s,o){const cs=N4.filter(c=>s.P[o^1].col[c].ot.some(u=>isO(s,u.i)));if(!cs.length)return;const c=yield* pickCol(s,o,'bind','選對手 1 列',cs,{zone:'ot',w:o^1}),r=yield* ask(s,o,'bind2','選最多 2 張隨從變成休息',otomo(s,o^1,(u,k)=>k===c&&!u.rest),0,2);for(const v of r)unit(s,o^1,v.i).u.rest=true;if(r.length)log(s,o,`對手的 ${r.map(v=>nm(s,v.i)).join('')}變成休息`)},
*rin(s,o){mill(s,o,2);yield* attack(s,o)},*shishina(s,o){yield* stand(s,o,2)},
*nui(s,o){const P=s.P[o],[i]=yield* pick(s,o,'back','公開 1 張手牌放到牌堆底',P.hand);rm(P.hand,i);P.deck.push(i);log(s,o,`把${nm(s,i)}放到牌堆底`);draw(s,o,1)},
*kiki(s,o){const i=top(s,o),P=s.P[o],free=N4.filter(c=>!P.col[c].set),[r]=yield* ask(s,o,'peek','牌堆頂的這張卡要放回去，還是蓋到場上？',[{t:'放回牌堆頂',c:-1},...free.map(c=>({c,t:`蓋到第 ${c+1} 列`}))],1,1,{i,show:1});if(r.c<0){P.deck.unshift(i);log(s,o,'看了牌堆頂，放回去')}else{P.col[r.c].set={i,t:s.turn};log(s,o,`把牌堆頂的卡蓋在第 ${r.c+1} 列`)}},
*aoi(s,o){s.T.nx.push(0);log(s,o,'下一張忍術的要求和消耗 -1')},
*yae(s,o){const P=s.P[o],g=P.deck.splice(0,3),[i]=yield* pick(s,o,'take1','選 1 張公開加入手牌',g,1,1,{show:1});rm(g,i);P.hand.push(i);log(s,o,`公開${nm(s,i)}加入手牌`);
 if(g.length===2){const[f]=yield* pick(s,o,'order','選哪一張放在最上面？',g);rm(g,f);g.unshift(f)}P.deck.unshift(...g)},
*misa(s,o){const i=top(s,o);log(s,o,`公開牌堆頂的${nm(s,i)}`);if(isM(s,i)||def(s,i).y==='J')s.P[o].hand.push(i);else yield* toMana(s,o,i)},
*hitsugi(s,o){yield* discToTop(s,o)}};
const YIN={
*raika(s,o){yield* attack(s,o,2)},
*rin(s,o){mill(s,o,2);const i=yield* killOtomo(s,o,u=>def(s,u.i).c<=3,'選對手 1 張要求 3 以下的隨從棄掉');if(i!=null){s.P[o^1].disc.push(i);log(s,o,`棄掉對手的${nm(s,i)}`)}},
*shishina(s,o){const l=[],seen={};for(const v of otomo(s,o,u=>def(s,u.i).c<=3))if(!seen[s.k[v.i]]){seen[s.k[v.i]]=1;l.push(v)}const r=yield* ask(s,o,'multi','依發動順序選最多 3 張隨從',l,0,3,{ord:1});for(const v of r){log(s,o,`發動${nm(s,v.i)}的效果`);yield* FX[s.k[v.i]](s,o,{i:v.i})}},
*nui(s,o){const P=s.P[o],[v]=yield* ask(s,o,'summon','從手牌或棄牌區選 1 張隨從登場',[...cards(P.hand.filter(i=>isO(s,i)),'hand'),...cards(P.disc.filter(i=>isO(s,i)),'disc')],1,1);if(v){rm(P.hand,v.i)||rm(P.disc,v.i);yield* enter(s,o,v.i)}},
*kiki(s,o){const P=s.P[o],[v]=yield* ask(s,o,'makiset','選 1 張蓋放的卷軸發動',setCols(s,o).filter(c=>isM(s,P.col[c].set.i)).map(c=>({c,i:P.col[c].set.i,z:'set',w:o,t:`第 ${c+1} 列`})),1,1);if(!v)return log(s,o,'沒有可以發動的卷軸');log(s,o,'發動蓋放的秘傳卷軸');yield* FX.maki(s,o);P.col[v.c].set=null;P.disc.push(v.i)},
*aoi(s,o){const P=s.P[o],[a]=yield* pick(s,o,'search','從牌堆選 1 張加入手牌',[...P.deck].sort((a,b)=>a-b),1,1,{show:1}),[b]=yield* pick(s,o,'take1','從棄牌區選 1 張加入手牌',P.disc);rm(P.deck,a);P.hand.push(a);if(b!=null){rm(P.disc,b);P.hand.push(b)}shuf(s,P.deck);log(s,o,`公開 ${[a,b].filter(i=>i!=null).map(i=>nm(s,i)).join('')}加入手牌，洗牌堆`)},
*yae(s,o){const i=yield* killOtomo(s,o,()=>1,'選對手 1 張隨從收回手牌');if(i!=null){s.P[o^1].hand.push(i);log(s,o,`把${nm(s,i)}收回對手的手牌`)}},
*misa(s,o){const P=s.P[o],[i]=yield* pick(s,o,'summon','從牌堆選 1 張要求 2 以下的隨從登場',P.deck.filter(i=>isO(s,i)&&def(s,i).c<=2).sort((a,b)=>a-b),1,1);if(i!=null)rm(P.deck,i);shuf(s,P.deck);if(i!=null)yield* enter(s,o,i);else log(s,o,'牌堆裡沒有符合的隨從')},
*hitsugi(s,o,x){const P=s.P[o],[i]=yield* pick(s,o,'spell','選棄牌區 1 張忍術發動效果',P.disc.filter(i=>def(s,i).y==='J'));if(i==null)return;log(s,o,`發動${nm(s,i)}的效果`);yield* cast(s,o,s.k[i],x)}};
// 忍術效果（含每回合一次的限制）
const ONCE=['tenkei','noutou'];
function* cast(s,o,k,x){if(ONCE.includes(k)){if(s.T.once[k])return log(s,o,`《${C[k].n}》本回合已發動過，沒有效果`);s.T.once[k]=1}yield* FX[k](s,o,x)}
// ---- 要求與消耗 ----
const less=(s,k)=>C[k].y==='J'?s.T.nx.filter(m=>C[k].c>=m).length:0;
const cost=(s,k)=>Math.max(0,C[k].c-less(s,k));
const rel=(s,k,b=C[k].r)=>Math.max(0,b-s.T.all-(C[k].c<=2?s.T.low:0)-(b===C[k].r&&C[k].y==='J'?less(s,k):0));
function* pay(s,o,c,n){const M=s.P[o].col[c].mana;if(!n)return;const same=M.every(i=>s.k[i]===s.k[M[0]]);const r=same?M.slice(0,n):yield* pick(s,o,'pay',`選第 ${c+1} 列的 ${n} 張能量支付消耗`,[...M],n,n);for(const i of r){rm(M,i);s.P[o].disc.push(i)}log(s,o,`消耗 ${r.map(i=>nm(s,i)).join('')}`)}
// ---- 主要行動 ----
function moves(s,o){const P=s.P[o],m=[];
 for(const i of P.hand){for(const c of N4)if(!P.col[c].set)m.push({a:'set',i,c});if(!isM(s,i)&&s.T.mana<2)for(const c of N4)m.push({a:'mana',i,c})}
 for(const c of N4){const L=P.col[c];if(L.set){const i=L.set.i,k=s.k[i],d=C[k];
   if((d.y==='J'||d.y==='S'||L.set.t<s.turn)&&L.mana.length>=cost(s,k)&&L.mana.length>=rel(s,k)&&!(ONCE.includes(k)&&s.T.once[k]))m.push({a:'use',i,c})}
  const seen={};for(const u of L.ot){const k=s.k[u.i],d=C[k];if(u.rest||seen[k])continue;seen[k]=1;
   if(d.y==='S'){if(k!=='nui'||P.hand.length)m.push({a:'yang',i:u.i,c})}
   else if(d.w==='rest'){if(L.mana.length>=rel(s,k,d.p))m.push({a:'act',i:u.i,c})}
   else if(d.w==='fox'){if(L.mana.length>=rel(s,k,1))m.push({a:'act',i:u.i,c});m.push({a:'act',i:u.i,c,fox:1})}}}
 if(nonM(s,P.hand).length>1)m.push({a:'atk'});m.push({a:'end'});return m}
function* doMove(s,o,m){const P=s.P[o],k=s.k[m.i],L=P.col[m.c];
 if(m.a==='set'){rm(P.hand,m.i);L.set={i:m.i,t:s.turn};log(s,o,`蓋 1 張卡在第 ${m.c+1} 列`)}
 else if(m.a==='mana'){rm(P.hand,m.i);L.mana.push(m.i);s.T.mana++;log(s,o,`${nm(s,m.i)}放到第 ${m.c+1} 列當能量`)}
 else if(m.a==='atk'){const r=yield* pick(s,o,'toss','普通攻擊：棄 2 張手牌',nonM(s,P.hand),2,2);for(const i of r){rm(P.hand,i);P.disc.push(i)}log(s,o,`普通攻擊，棄掉 ${r.map(i=>nm(s,i)).join('')}`);yield* attack(s,o)}
 else if(m.a==='yang'){s.T.nx=[];unit(s,o,m.i).u.rest=true;log(s,o,`${nm(s,m.i)}發動【${C[k].yn}】`);yield* YANG[k](s,o,{i:m.i})}
 else if(m.a==='act'){const n=m.fox?0:rel(s,k,C[k].p);s.T.nx=[];unit(s,o,m.i).u.rest=true;log(s,o,`發動${nm(s,m.i)}`);if(m.fox){leave(s,o,m.i);exile(s,o,m.i)}else yield* pay(s,o,m.c,n);yield* FX[k](s,o,{i:m.i})}
 else if(m.a==='use'){const n=rel(s,k),d=C[k];s.T.nx=[];log(s,o,`使用第 ${m.c+1} 列的${nm(s,m.i)}`);yield* pay(s,o,m.c,n);
  if(d.y==='O'){L.set=null;yield* enter(s,o,m.i)}
  else{const x={i:m.i};if(d.y==='J')yield* cast(s,o,k,x);else if(d.y==='S'){log(s,o,`發動【${d.on}】`);yield* YIN[k](s,o,x)}else yield* FX.maki(s,o,x);
   for(const c of N4)if(P.col[c].set?.i===m.i)P.col[c].set=null;if(x.ex)exile(s,o,m.i);else P.disc.push(m.i)}}
 tidy(s)}
function* game(s){const ks=Object.keys(D);
 for(const o of[0,1]){const P=s.P[o];[P.yang]=(yield* ask(s,o,'yang','選第 1 位忍者：一開始就在場上',ks.map(k=>({k})))).map(v=>v.k);[P.yin]=(yield* ask(s,o,'yin','選第 2 位忍者：混進牌堆，用【牌堆】的效果',ks.filter(k=>k!==P.yang).map(k=>({k})))).map(v=>v.k)}
 const add=(k,o)=>{s.k.push(k);s.own.push(o);return s.k.length-1};
 for(const o of[0,1]){const P=s.P[o];P.col[1].ot.push({i:add(P.yang,o),rest:false});P.deck.push(add(P.yin,o));for(const d of[P.yang,P.yin])for(const k in C)if(C[k].d===d&&C[k].y!=='S')for(let n=0;n<C[k].x;n++)P.deck.push(add(k,o));for(let n=0;n<5;n++)(n<3?P.deck:P.res).push(add('maki',o))}
 s.first=rnd(s)<.5?0:1;s.ph='play';for(const o of[0,1]){shuf(s,s.P[o].deck);log(s,o,`使用 ${D[s.P[o].yang].n}（場上）與 ${D[s.P[o].yin].n}（牌堆）`);draw(s,o,o===s.first?3:4,0)}
 s.turn=1;yield* turns(s)}
// mid：從某回合的行動途中接續（電腦推演用）
function* turns(s,mid){for(;s.turn<=300;s.turn++){const o=s.o=s.turn%2?s.first:s.first^1,P=s.P[o];if(mid)mid=0;else{P.safe=0;s.T={mana:0,low:0,all:0,tachi:0,nx:[],once:{}};for(const L of P.col)for(const u of L.ot)u.rest=false;log(s,o,'回合開始')}
  for(;;){const l=moves(s,o),[k]=yield{o,tag:'main',msg:'',opts:l,min:1,max:1},m=l[k];if(m.a==='end')break;yield* doMove(s,o,m)}
  const n=Math.max(0,4-P.hand.length);draw(s,o,n,0);log(s,o,`回合結束，抽 ${n} 張`);tidy(s)}
 end(s,2,'超過 300 回合')}
const side=()=>({deck:[],hand:[],disc:[],ex:[],res:[],got:[],safe:0,yang:'',yin:'',col:N4.map(()=>({ot:[],set:null,mana:[]}))});
class Eng{constructor(seed){this.s={r:seed|0,k:[],own:[],P:[side(),side()],turn:0,o:0,first:0,ph:'setup',win:-1,why:'',log:[],T:{mana:0,low:0,all:0,tachi:0,nx:[],once:{}}};this.log=this.s.log;this.g=game(this.s);this.q=null;this.step()}
 step(a){try{const r=this.g.next(a);this.q=r.done?null:r.value}catch(e){if(e!==OVER)throw e;this.q=null}}
 ans(a){const q=this.q;if(!q||!Array.isArray(a)||a.length<q.min||a.length>q.max||new Set(a).size!==a.length||a.some(k=>!Number.isInteger(k)||k<0||k>=q.opts.length))return false;this.step(a);return true}}
// 複製目前局面，並把看不到的卡重新隨機分配（自己牌堆的順序；對手的牌堆、手牌、蓋牌）
function guess(s,o){const c=JSON.parse(JSON.stringify({...s,log:[]}));c.r=Math.random()*2**31|0;const A=c.P[o],B=c.P[o^1],mix=a=>{for(let i=a.length-1;i>0;i--){const j=Math.random()*(i+1)|0;[a[i],a[j]]=[a[j],a[i]]}return a};mix(A.deck);
 const st=B.col.filter(L=>L.set),pool=mix([...B.deck,...B.hand,...st.map(L=>L.set.i)]);
 // 放了一個回合以上還沒用的蓋牌，較可能是卷軸或隨從
 for(const L of st){let k=0;for(let t=0;t<2&&c.k[pool[k]]!=='maki'&&C[c.k[pool[k]]].y==='J';t++)k=Math.random()*pool.length|0;L.set.i=pool.splice(k,1)[0]}
 B.hand=pool.splice(0,B.hand.length);B.deck=pool;return c}
class Sim{constructor(s){this.s=s;this.log=s.log;this.g=turns(s,1);this.q=null;this.step()}}
Sim.prototype.step=Eng.prototype.step;
const replay=(seed,acts)=>{const e=new Eng(seed);for(const a of acts)if(!e.ans(String(a).split('.').filter(x=>x!=='').map(Number)))break;return e};
// ===== 電腦對手：只看自己的牌和公開資訊 =====
const V={kageuchi:5,urakosaku:1,kamikoroshi:3,bakedanuki:6,midareuchi:7,souten:3,shiranui:7,enenra:4,kitou:1,mikokagura:2,nekomata:6,inugami:6,kyuubi:6,takusen:3,tenkei:5,kanrei:4,kodama:4,kooni:4,gaki:5,amanojaku:2,ibaraki:4,shuten:8,renzoku:7,noutou:4,iai:8,tatara:6,tachi:4,jintsuu:4,yatagarasu:5,karasu:3,kurama:7,nue:2,hyakki:3,furaku:4,keukegen:7,ungaikyou:4,seto:8,shingon:5,hakke:6,gogyou:7,kyuukyuu:4,shikigami:4,maki:9,raika:7,rin:4,shishina:4,nui:5,kiki:3,aoi:7,yae:4,misa:5,hitsugi:5};
function think(E){const q=E.q,s=E.s,o=q.o,P=s.P[o],e=s.P[o^1],val=i=>V[s.k[i]],R=Math.random;
 const best=f=>{let b=-1e9,r=0;q.opts.forEach((v,k)=>{const x=f(v,k)+R()*.3;if(x>b){b=x;r=k}});return[r]};
 const top=(f,n)=>q.opts.map((v,k)=>[f(v),k]).sort((a,b)=>b[0]-a[0]).slice(0,n).map(v=>v[1]);
 const blocked=c=>e.col[c].ot.some(u=>!u.rest);
 const tv=v=>v.z==='set'?(blocked(v.c)&&!q.noblock?1.2:4+(s.turn-e.col[v.c].set.t>1?1:0)):v.z==='hand'?2.4-e.hand.length*.1:e.deck.length<6?4:2;
 const rich=c=>P.col[c].mana.length;
 switch(q.tag){
 case'main':{const low=!P.res.length,thin=low&&P.deck.length<7;return best(m=>{const d=m.i!=null?C[s.k[m.i]]:null,k=s.k[m.i];
  if(thin&&m.a!=='end'&&['bakedanuki','tenkei','takusen','tatara','yatagarasu','maki','rin','midareuchi','souten','nui'].includes(k)&&['use','act','yang'].includes(m.a)&&!(k==='nui'&&m.a==='yang'))return-1;if(m.a==='use'){if(k==='kitou'||k==='urakosaku')return-1;if(k==='kiki'&&!setCols(s,o).some(c=>isM(s,P.col[c].set.i)))return-1;if(['kamikoroshi','yae'].includes(k)&&!otomo(s,o^1).length)return-1;if(k==='kanrei'&&!P.hand.some(i=>isO(s,i)&&def(s,i).c<=3))return-1;if(k==='kyuukyuu'&&!manas(s,o,i=>isO(s,i)).length)return-1;if(k==='jintsuu'&&!P.hand.some(i=>isO(s,i)))return-1;if(['noutou','hitsugi'].includes(k)&&!P.disc.some(i=>def(s,i).y==='J'))return-1;if(k==='hyakki'||k==='mikokagura'&&!otomo(s,o,u=>u.rest).length)return-1;if(k==='midareuchi'&&!setCols(s,o^1).length)return-1;if(k==='shishina'&&!otomo(s,o).length)return-1;if(['rin','midareuchi','souten'].includes(k)&&P.deck.length<4&&!P.res.length)return-1;return 60+V[k]}
  if(m.a==='act'){if(m.fox)return s.P[o].got.length===2?20:-1;if(['karasu','amanojaku'].includes(k))return-1;if(k==='nue')return P.disc.length?30:-1;if(k==='kooni')return P.col.some((L,c)=>L.set&&L.mana.length)?50:-1;if(k==='tachi')return-1;if(k==='gaki'&&!manas(s,o^1).length)return-1;if(k==='kyuubi'&&!setCols(s,o^1).length)return-1;if(k==='yatagarasu'&&P.hand.length>2)return-1;if(['enenra','kodama','nue','ungaikyou'].includes(k)&&!P.disc.length)return-1;if(k==='ibaraki')return P.col[m.c].mana.some(i=>isO(s,i)&&val(i)>4)?30:-1;return 55+V[k]}
  if(m.a==='yang'){if(k==='rin')return P.deck.length>7||P.res.length&&P.deck.length>3?52:-1;if(k==='shishina')return otomo(s,o,u=>u.rest).length?45:-1;if(k==='raika')return otomo(s,o^1,u=>!u.rest).length?62:-1;if(k==='hitsugi')return P.disc.length?40:-1;if(k==='aoi')return P.col.some(L=>L.set&&def(s,L.set.i).y==='J')&&!s.T.nx.length?70:-1;return 46}
  if(m.a==='mana'){const L=P.col[m.c],n=L.mana.length;if(n>=5)return-1;const nonm=nonM(s,P.hand).length;if(nonm<2&&P.hand.length<3)return-1;return 34-val(m.i)*1.2+(n&&n<4?3:0)+(L.set&&n<C[s.k[L.set.i]].c?3:0)-(rich(m.c)?0:N4.filter(rich).length*2.5)}
  if(m.a==='set'){const L=P.col[m.c],n=L.mana.length,sh=L.ot.some(u=>!u.rest);if(isM(s,m.i)){const clog=P.hand.filter(i=>isM(s,i)).length>2;return n>=3&&sh?27:n>=3&&clog?20:n>=2&&sh?15:clog&&!setCols(s,o).length?12+n:-1}const c=cost(s,k),now=d.y!=='O';if(now&&n>=c&&n>=rel(s,k)){if(ONCE.includes(k)&&s.T.once[k])return-1;if(['kitou','urakosaku','hyakki'].includes(k))return-1;return 40+V[k]+(sh?0:.5)}if(!now&&n+1>=c)return 24+V[k]*.5+(sh?1:0);return d.y==='O'&&setCols(s,o).length<2?8:-1}
  if(m.a==='atk')return s.turn<50&&low&&P.hand.length<4&&P.deck.length<5&&P.got.length<2?-1:18;return 0})}
 case'target':return best(tv);case'targets':return top(tv,q.max);
 case'block':return[0];
 case'yang':case'yin':return best(()=>R());
 case'toss':case'pay':case'drop':case'back':return top(v=>-(isM(s,v.i)?q.tag==='back'&&P.hand.length>2?6:9:val(v.i)),q.max);
 case'mana':case'mymana':return q.tag==='mana'?best(v=>rich(v.c)<4?rich(v.c):-1):best(v=>-rich(v.c));
 case'slot':return best(v=>v.kill?-val(P.col[v.c].ot[0].i):P.col[v.c].set?2:rich(v.c)*.5+1);
 case'topbot':return isM(s,q.i)?[1]:[0];
 case'peek':return isM(s,q.i)&&q.opts.length>1?best(v=>v.c<0?0:rich(v.c)+P.col[v.c].ot.length):q.opts.length>1&&val(q.i)>5?best(v=>v.c<0?1.5:rich(v.c)):[0];
 case'move':{const k=q.opts.findIndex(v=>e.col[v.c].set&&e.col[v.c].ot.length===1&&blocked(v.c));return k<0?[]:[k]}
 case'multi':return top(v=>val(v.i),q.max);
 case'karasu':return[];case'nue':return top(v=>val(v.i),2);
 case'anymana':return best(v=>v.w===o?0:e.col[v.c].mana.length);
 case'kitou':case'kitou2':case'moveto':case'moveot':return best(()=>0);
 case'jin':return q.opts.length>1&&['shiranui','kurama','keukegen','nekomata','inugami','kyuubi','kodama'].includes(q.opts[0].k)?[0]:[q.opts.length-1];
 case'tomana':return best(v=>-val(v.i));
 default:{const f=v=>v.i!=null?val(v.i)+(v.w===(o^1)&&v.z==='mana'?e.col[v.c].mana.length:0):0;return q.max>1?top(f,q.max):best(f)}}}
// 高手：對每個候選行動多次推演到終局，選勝率最高的。只用自己看得到的資訊
async function search(E,ms=900,pause=()=>new Promise(r=>setTimeout(r)),stop=()=>false,max=1e9){const q=E.q,o=q.o,s=E.s;if(q.tag!=='main')return think(E);
 const P=s.P[o],sig=c=>{const L=P.col[c];return L.ot.map(u=>s.k[u.i]+u.rest)+'/'+(L.set?s.k[L.set.i]+(L.set.t<s.turn):'')+'/'+L.mana.map(i=>s.k[i]).sort()},seen={},cs=[];
 q.opts.forEach((m,k)=>{const key=m.a+(m.fox?1:0)+(m.i!=null?s.k[m.i]:'')+(m.c!=null?sig(m.c):'');if(!seen[key]){seen[key]=1;cs.push({k,n:0,w:0,key})}});
 if(cs.length===1)return[cs[0].k];
 // 一般判斷會選的行動先加權，當作起點
 for(let t=0;t<8;t++){const m=q.opts[think(E)[0]],key=m.a+(m.fox?1:0)+(m.i!=null?s.k[m.i]:'')+(m.c!=null?sig(m.c):''),c=cs.find(c=>c.key===key);c.n+=.5;c.w+=.4}
 let N=4,t0=Date.now(),last=t0,it=0;while(it<max&&Date.now()-t0<ms){let b=null,v=-1;for(const c of cs){const x=c.n?c.w/c.n+.55*Math.sqrt(Math.log(N+1)/c.n):9+Math.random();if(x>v){v=x;b=c}}
  const e=new Sim(guess(s,o));e.step([b.k]);const lim=s.turn+14;let r=.5;while(e.q&&e.s.turn<lim)e.step(think(e));
  if(!e.q)r=e.s.win===2?.5:e.s.win===o?1:0;else{const A=e.s.P[o],B=e.s.P[o^1],life=p=>p.res.length*20+p.deck.length;r=1/(1+Math.exp(-((A.got.length-B.got.length)*.9+(life(A)-life(B))*.03)))}
  b.n++;b.w+=r;N++;it++;if(Date.now()-last>25){await pause();if(stop())return null;last=Date.now()}}
 let b=cs[0];for(const c of cs)if(c.n>b.n||c.n===b.n&&c.w>b.w)b=c;search.it=it;return[b.k]}
// 入門：有時會隨便出牌
const easy=E=>{const q=E.q;if(q.tag==='main'&&Math.random()<.3){const l=q.opts.map((m,k)=>[m,k]).filter(([m])=>m.a!=='end');if(l.length)return[l[Math.random()*l.length|0][1]]}return think(E)};
return{Eng,replay,think,easy,search,moves,cost,rel,def}})();
if(typeof module!=='undefined')module.exports={DB,SN};
