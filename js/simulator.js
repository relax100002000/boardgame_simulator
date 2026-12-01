// 詭鎮奇談 卡牌版 模擬器（手動盤面＋輔助）
'use strict';

// ======================================================================
// 劇本資料（夜之狂信徒）
// ======================================================================
var SCEN = {
  torch: {
    name: '1. 聚集於此 The Gathering', ref: '01104',
    sets: ['torch', 'rats', 'ghouls', 'striking_fear', 'ancient_evils', 'chilling_cold'],
    agenda: ['01105', '01106', '01107'], act: ['01108', '01109', '01110'],
    map: [['01111', 520, 210]], start: '01111',
    aside: ['01112', '01113', '01114', '01115', '01116', '01117'],
    note: '暫放區：走廊、閣樓、地窖、客廳、食屍鬼祭司、麗塔·錢德勒（推進場景時依卡片指示拖到地點區）。'
  },
  arkham: {
    name: '2. 午夜假面 The Midnight Masks', ref: '01120',
    sets: ['arkham', 'chilling_cold', 'nightgaunts', 'pentagram', 'locked_doors'],
    agenda: ['01121a', '01122'], act: ['01123'],
    // 手冊建議擺放：北區 商業區 東城區／米大 河岸城 墓地／聖瑪麗 南區 你的房子
    map: [['01134', 200, 10], ['01130|01131', 470, 10], ['01132', 740, 10],
          ['01129', 200, 210], ['01125', 470, 210], ['01133', 740, 210],
          ['01128', 200, 410], ['01126|01127', 470, 410], ['01124', 740, 410]],
    start: '01124', extraSet: 'cultists', extraName: '邪教徒牌堆',
    opts: [['houseBurned', '你的房子已燒毀（不放「你的房子」，改從河岸城開始）'], ['ghoulAlive', '食屍鬼祭司仍存活（洗入遭遇牌堆）']],
    acolytes: true,
    note: '「邪教徒牌堆」= 烏默爾多斯教團遭遇組（場景卡行動抽取）。南區・商業區各隨機放 1 張，另一張移出遊戲。祭司已依人數放置（2 人：南區；3 人：＋商業區；4 人：＋墓地）。'
  },
  tentacles: {
    name: '3. 地底噬魔 The Devourer Below', ref: '01142',
    sets: ['tentacles', 'ancient_evils', 'striking_fear', 'ghouls', 'pentagram'],
    randomSets: ['agents_of_hastur', 'agents_of_yog', 'agents_of_shub', 'agents_of_cthulhu'],
    agenda: ['01143', '01144', '01145'], act: ['01146', '01147', '01148'],
    map: [['01149', 520, 210]], woods: ['01150', '01151', '01152', '01153', '01154', '01155'],
    woodsPos: [[230, 10], [810, 10], [230, 410], [810, 410]],
    start: '01149', aside: ['01156', '01157'],
    opts: [['cultistsAway', '「逃走的邪教徒」記錄的名字數量', 'num', 6], ['pastMidnight', '已過午夜（開始遊戲時每位調查員隨機棄掉 2 張起手牌）'], ['ghoulAlive', '食屍鬼祭司仍存活（洗入遭遇牌堆）']],
    elderThing: true,
    note: '主道路＋隨機 4 張阿卡姆密林放入遊戲，其餘 2 張移出遊戲；儀式場所、烏默爾多斯在暫放區。另隨機加入 1 組「代理人」遭遇組。'
  }
};

var BAGS = {
  easy: ['+1', '+1', '0', '0', '0', '-1', '-1', '-1', '-2', '-2', 'skull', 'skull', 'cultist', 'tablet', 'auto_fail', 'elder_sign'],
  standard: ['+1', '0', '0', '-1', '-1', '-1', '-2', '-2', '-3', '-4', 'skull', 'skull', 'cultist', 'tablet', 'auto_fail', 'elder_sign'],
  hard: ['0', '0', '0', '-1', '-1', '-2', '-2', '-3', '-3', '-4', '-4', '-5', 'skull', 'skull', 'cultist', 'tablet', 'auto_fail', 'elder_sign'],
  expert: ['0', '-1', '-1', '-2', '-2', '-3', '-3', '-4', '-4', '-5', '-6', '-8', 'skull', 'skull', 'cultist', 'tablet', 'auto_fail', 'elder_sign']
};
var TOKEN_ORDER = ['+1', '0', '-1', '-2', '-3', '-4', '-5', '-6', '-7', '-8', 'skull', 'cultist', 'tablet', 'elder_thing', 'auto_fail', 'elder_sign', 'bless', 'curse'];
var TOKEN_NAME = { skull: '骷髏', cultist: '邪教徒', tablet: '石板', elder_thing: '古神', auto_fail: '自動失敗', elder_sign: '遠古印記', bless: '祝福', curse: '詛咒' };
var TOKEN_SHORT = { skull: '骷', cultist: '教', tablet: '板', elder_thing: '古', auto_fail: '✖', elder_sign: '★', bless: '祝', curse: '咒' };
var DIFF_NAME = { easy: '簡單', standard: '普通', hard: '困難', expert: '專家' };
var COLORS = ['#1e88e5', '#e53935', '#43a047', '#f9a825'];
var PHASES = ['mythos', 'investigation', 'enemy', 'upkeep'];
var PHASE_NAME = { setup: '準備', mythos: '神話階段', investigation: '調查階段', enemy: '敵人階段', upkeep: '維持階段' };
var TOK_KEYS = [['dmg', '傷害'], ['hor', '恐懼'], ['clue', '線索'], ['doom', '毀滅'], ['res', '資源'], ['use', '使用']];
var SAVE_KEY = 'AH_SIM_STATE';

// ======================================================================
// 狀態
// ======================================================================
var S = null, SEL = null, MULL = {}, UNDO = [], DRAG = null, VIEW = null, SEAT = 0, TEST = null;

function blankState() {
  return { v: 1, lead: 0, phase: 'setup', round: 1, scen: '', diff: 'standard', n: 1, nextId: 1, cards: {}, zones: {}, players: [], bag: [], bagOut: [], log: [], opts: {}, story: [] };
}
function Z(k) { return S.zones[k] || (S.zones[k] = []); }
function C(id) { return S.cards[id]; }
function info(c) { return AH.get(c.code) || { n: c.code, t: '?' }; }
function shuffle(a) { for (var i = a.length - 1; i > 0; i--) { var j = Math.floor(Math.random() * (i + 1)); var t = a[i]; a[i] = a[j]; a[j] = t; } return a; }
function newCard(code, owner, zone, face, pos) {
  var id = 'c' + (S.nextId++);
  S.cards[id] = { id: id, code: code, owner: owner, face: face || 'a', exh: false, tok: {}, zone: zone };
  if (pos === 'top') Z(zone).unshift(id); else Z(zone).push(id);
  return S.cards[id];
}
function pz(p, base) { return 'p' + p + '_' + base; }
function zoneOwner(k) { var m = /^p(\d)_/.exec(k); return m ? +m[1] : -1; }
function zoneBase(k) { return k.replace(/^p\d_/, '').replace(/^loc:.*/, 'loc'); }
var DECK_ZONES = { deck: 1, enc_deck: 1, extra: 1 };
var PILE_ZONES = { deck: 1, discard: 1, enc_deck: 1, enc_discard: 1, agenda: 1, act: 1, scen: 1, victory: 1, aside: 1, removed: 1, extra: 1 };
function isPile(k) { return !!PILE_ZONES[zoneBase(k)]; }
function zoneLabel(k) {
  var b = zoneBase(k), o = zoneOwner(k);
  var L = { deck: '牌庫', discard: '棄牌堆', hand: '手牌', play: '場上', threat: '威脅區', inv: '調查員', enc_deck: '遭遇牌堆', enc_discard: '遭遇棄牌堆',
    enc_reveal: '揭示區', agenda: '密謀', act: '場景', scen: '劇本參考', victory: '勝利區', aside: '暫放區', removed: '移出遊戲', extra: S && S.extraName || '其他牌堆', map: '地點區', loc: '地點' };
  var s = L[b] || k;
  if (b === 'loc') { var lc = C(k.slice(4)); s = '「' + (lc ? info(lc).n : '?') + '」'; }
  return (o >= 0 ? pname(o) + ' ' : '') + s;
}
function pname(p) { var pl = S.players[p]; return pl ? 'P' + (p + 1) + (pl.name ? '(' + pl.name + ')' : '') : 'P' + (p + 1); }
function cname(c) { return c.face === 'back' ? '一張卡' : info(c).n; }

function removeFromZone(id) {
  var c = C(id); if (!c) return;
  var z = Z(c.zone), i = z.indexOf(id);
  if (i >= 0) z.splice(i, 1);
}
function defaultFace(c, to) {
  var b = zoneBase(to), ci = info(c);
  if (DECK_ZONES[b]) return 'back';
  if (b === 'map' && ci.t === 'location') return (c.zone === 'map') ? c.face : (ci.ds ? 'b' : 'a');
  if (c.face === 'back') return 'a';
  return c.face;
}
// pos: 'top' | 'bottom' | 'shuffle'
function moveCard(id, to, pos, face) {
  var c = C(id); if (!c) return;
  var from = c.zone;
  removeFromZone(id);
  c.face = face || defaultFace(c, to);
  var leavingPlay = !/^(map|loc:|p\d_(play|threat|inv)|enc_reveal|agenda|act)/.test(to);
  if (leavingPlay) { c.exh = false; c.tok = {}; }
  if (to === 'map' && from !== 'map' && c.x == null) { c.x = 40 + Math.random() * 300; c.y = 40 + Math.random() * 200; }
  c.nw = false;
  c.zone = to;
  var z = Z(to);
  if (pos === 'bottom') z.push(id);
  else if (pos === 'shuffle') { z.push(id); shuffle(z); }
  else if (isPile(to)) z.unshift(id);
  else z.push(id);
  // 地點離開地點區：其上的卡片跟著移走到暫放區，調查員圓標清除
  if (from === 'map' && to !== 'map') {
    Z('loc:' + id).slice().forEach(function (aid) { moveCard(aid, 'aside'); });
    S.players.forEach(function (pl) { if (pl.loc === id) pl.loc = null; });
  }
}
function allIds() { return Object.keys(S.cards); }

// ======================================================================
// act / log / undo / save
// ======================================================================
function log(msg) {
  S.log.push('[R' + S.round + '] ' + msg);
  if (S.log.length > 300) S.log.splice(0, S.log.length - 300);
}
function act(msg, fn) {
  UNDO.push(JSON.stringify(S));
  if (UNDO.length > 60) UNDO.shift();
  fn();
  if (msg) log(msg);
  commit();
}
function commit() { save(); render(); broadcast(); }
function save() { try { localStorage.setItem(SAVE_KEY, JSON.stringify(S)); } catch (e) {} }
function undo() {
  if (!UNDO.length) { flash('沒有可以復原的操作'); return; }
  S = JSON.parse(UNDO.pop()); commit(); flash('已復原');
}
function clearLog() { act(null, function () { S.log = []; }); }

// ======================================================================
// 卡片 HTML
// ======================================================================
function imgSrc(c) {
  var ci = info(c);
  if (c.face === 'back') return null;
  if (c.face === 'b') return ci.ds ? AH.img(c.code, true) : null;
  return AH.img(c.code);
}
function isHoriz(c) { var ci = info(c); return c.face !== 'back' && (ci.t === 'investigator' || ci.t === 'agenda' || ci.t === 'act') && !(c.face === 'b' && !ci.ds); }
function backHTML(c) {
  var pl = info(c).player;
  return '<div class="back ' + (pl ? 'pb' : 'eb') + '">' + (pl ? '詭鎮<br>奇談' : '遭遇') + '</div>';
}
function tokHTML(c) {
  var h = '';
  TOK_KEYS.forEach(function (k) { var v = c.tok[k[0]]; if (v) h += '<span class="tk ' + k[0] + '" title="' + k[1] + '">' + v + '</span>'; });
  return h ? '<div class="toks">' + h + '</div>' : '';
}
function cardHTML(c, cls) {
  var src = imgSrc(c), ci = info(c);
  var k = 'card' + (isHoriz(c) ? ' h' : '') + (c.exh ? ' exh' : '') + (SEL === c.id ? ' sel' : '') + (c.nw ? ' newc' : '') +
    (MULL[c.owner] && MULL[c.owner][c.id] ? ' mull' : '') + (cls ? ' ' + cls : '');
  var inner = src ? '<img src="' + src + '" data-n="' + AH.esc(ci.n) + '" onerror="imgErr(this)" loading="lazy">' : backHTML(c);
  var dot = (ci.player && S.n > 1 && c.owner >= 0) ? '<span class="ownerDot" style="background:' + COLORS[c.owner] + '"></span>' : '';
  return '<div class="' + k + '" draggable="true" data-id="' + c.id + '">' + inner + tokHTML(c) + dot + '</div>';
}
function imgErr(el) {
  var d = document.createElement('div'); d.className = 'txt';
  d.innerHTML = '<b>' + AH.esc(el.dataset.n || '') + '</b>';
  el.replaceWith(d);
}

// ======================================================================
// Render
// ======================================================================
function $(id) { return document.getElementById(id); }
function render() {
  renderSeat(); renderFirst(); renderScen(); renderMap(); renderBoards(); renderPhase(); renderInfo(); renderBag(); renderLog();
  if (VIEW) renderView();
  checkStory();
}
function renderSeat() {
  var sel = $('seatSel'), h = '';
  for (var i = 0; i < Math.max(1, S.n); i++) h += '<option value="' + i + '"' + (i === SEAT ? ' selected' : '') + '>P' + (i + 1) + '</option>';
  sel.innerHTML = h;
}
function pileHTML(k, label, wide) {
  var z = Z(k), top = z.length ? C(z[0]) : null;
  return '<div class="pile zone' + (wide ? ' wide' : '') + '" data-zone="' + k + '" data-pile="1"><div class="lbl">' + label + '</div>' +
    '<span class="num">' + z.length + '</span><div class="slot">' + (top ? cardHTML(top) : '') + '</div></div>';
}
function renderScen() {
  var h = '';
  h += pileHTML('scen', '劇本參考', false);
  h += pileHTML('agenda', '密謀' + agendaDoomText(), true);
  h += pileHTML('act', '場景', true);
  h += pileHTML('enc_deck', '遭遇牌堆');
  h += pileHTML('enc_discard', '遭遇棄牌');
  if (Z('extra').length || S.extraName) h += pileHTML('extra', S.extraName || '其他牌堆');
  var rv = Z('enc_reveal');
  h += '<div class="pile zone" data-zone="enc_reveal" style="min-width:150px"><div class="lbl">揭示區（剛抽出的遭遇卡）</div><div class="slot" style="gap:3px;flex-wrap:wrap">' +
    rv.map(function (id) { return cardHTML(C(id)); }).join('') + '</div></div>';
  h += pileHTML('victory', '勝利區 ' + victoryPts());
  h += pileHTML('aside', '暫放區');
  h += pileHTML('removed', '移出遊戲');
  $('scenRow').innerHTML = h;
}
function victoryPts() {
  var v = 0; Z('victory').forEach(function (id) { v += info(C(id)).vic || 0; }); return v ? '(' + v + 'VP)' : '';
}
function totalDoom() {
  var d = 0;
  allIds().forEach(function (id) {
    var c = C(id); if (!c.tok.doom) return;
    if (/^(map|loc:|p\d_(play|threat|inv)|enc_reveal|act)/.test(c.zone) || (c.zone === 'agenda' && Z('agenda')[0] === id)) d += c.tok.doom;
  });
  return d;
}
function agendaDoomText() {
  var a = Z('agenda')[0]; if (!a) return '';
  var th = info(C(a)).doom;
  return th ? '<br>毀滅 ' + totalDoom() + '/' + th : '';
}
function renderMap() {
  var h = '';
  Z('map').forEach(function (id) {
    var c = C(id), atts = Z('loc:' + id);
    var pw = '';
    S.players.forEach(function (pl, i) {
      if (pl.loc === id) pw += '<div class="pawn" draggable="true" data-pawn="' + i + '" style="background:' + COLORS[i] + '" title="' + AH.esc(pname(i)) + '">P' + (i + 1) + '</div>';
    });
    h += '<div class="loc zone" data-zone="loc:' + id + '" data-loc="' + id + '" style="left:' + (c.x || 0) + 'px;top:' + (c.y || 0) + 'px">' + cardHTML(c) +
      '<div class="pawns">' + pw + '</div>' +
      (atts.length ? '<div class="atts">' + atts.map(function (a) { return cardHTML(C(a)); }).join('') + '</div>' : '') + '</div>';
  });
  $('mapInner').innerHTML = h;
}
function invCard(p) { var z = Z(pz(p, 'inv')); return z.length ? C(z[0]) : null; }
function renderBoards() {
  var order = []; for (var i = 0; i < S.n; i++) order.push(i);
  order.sort(function (a, b) { return (a === SEAT ? -1 : 0) - (b === SEAT ? -1 : 0); });
  var h = '';
  order.forEach(function (p) {
    var pl = S.players[p]; if (!pl) return;
    var ic = invCard(p), ii = ic ? info(ic) : null;
    var tok = ic ? ic.tok : {};
    var stat = function (key, label, max) {
      return '<span class="stat">' + label + '<button onclick="tokAdj(\'' + (ic ? ic.id : '') + '\',\'' + key + '\',-1)">−</button><b>' + (tok[key] || 0) + (max ? '/' + max : '') +
        '</b><button onclick="tokAdj(\'' + (ic ? ic.id : '') + '\',\'' + key + '\',1)">＋</button></span>';
    };
    var mullBtns = '';
    if (S.phase === 'setup' && !pl.mullDone) {
      mullBtns = MULL[p] ? '<button class="pri" onclick="confirmMull(' + p + ')">確定調度</button><button onclick="cancelMull(' + p + ')">取消</button>'
        : '<button onclick="startMull(' + p + ')">調度</button><button onclick="skipMull(' + p + ')">不調度</button>';
    }
    h += '<div class="board" style="border-color:' + COLORS[p] + '">' +
      '<div class="invcol"><div class="pname"><span style="color:' + COLORS[p] + '">■</span>' + AH.esc(pname(p)) + (S.lead === p ? ' <small style="color:#e8c37a">隊長</small>' : '') + '</div>' +
      '<div class="zone invbox" data-zone="' + pz(p, 'inv') + '">' + (ic ? cardHTML(ic) : '') + '</div>' +
      (ii ? '<div class="skills">' + ii.sk.slice(0, 4).map(function (v, i) { return AH.icon(AH.SKILL_KEYS[i]) + v; }).join(' ') + '</div>' : '') +
      '<div class="stats">' + stat('dmg', '傷', ii && ii.hp) + stat('hor', '懼', ii && ii.sn) + '<br>' + stat('res', '資源') + stat('clue', '線索') + '<br>' +
      '<span class="stat">行動<button onclick="actAdj(' + p + ',-1)">−</button><b>' + (pl.act || 0) + '</b><button onclick="actAdj(' + p + ',1)">＋</button></span>' +
      '<button onclick="drawP(' + p + ',1)">抽1</button></div>' + mullBtns + '</div>' +
      '<div class="z playz zone" data-zone="' + pz(p, 'play') + '"><div class="lbl">場上（支援）</div><div class="row">' + Z(pz(p, 'play')).map(function (id) { return cardHTML(C(id)); }).join('') + '</div></div>' +
      '<div class="z threatz zone" data-zone="' + pz(p, 'threat') + '"><div class="lbl">威脅區（交戰敵人・詭計）</div><div class="row">' + Z(pz(p, 'threat')).map(function (id) { return cardHTML(C(id)); }).join('') + '</div></div>' +
      '<div class="z deckz zone" data-zone="' + pz(p, 'deck') + '" data-pile="1"><div class="lbl">牌庫 ' + Z(pz(p, 'deck')).length + '</div>' + (Z(pz(p, 'deck')).length ? cardHTML(C(Z(pz(p, 'deck'))[0])) : '') + '</div>' +
      '<div class="z discz zone" data-zone="' + pz(p, 'discard') + '" data-pile="1"><div class="lbl">棄牌 ' + Z(pz(p, 'discard')).length + '</div>' + (Z(pz(p, 'discard')).length ? cardHTML(C(Z(pz(p, 'discard'))[0])) : '') + '</div>' +
      '<div class="z handz zone" data-zone="' + pz(p, 'hand') + '"><div class="lbl">手牌 ' + Z(pz(p, 'hand')).length + (Z(pz(p, 'hand')).length > 8 ? ' <span style="color:#ff8a80">（超過 8 張，維持階段需棄到 8 張）</span>' : '') + '</div><div class="row">' + Z(pz(p, 'hand')).map(function (id) { return cardHTML(C(id)); }).join('') + '</div></div>' +
      '</div>';
  });
  $('boards').innerHTML = h || '<div style="padding:20px;color:#aaa">按「① 準備遊戲」選擇劇本與牌組。</div>';
}
function renderFirst() {
  var b = $('firstBox');
  if (S.phase === 'setup' && S.players.length) {
    b.style.display = 'block';
    b.innerHTML = '準備完成：各調查員可「調度」（點選要換掉的手牌→確定調度，限 1 次），然後按 <button class="pri" onclick="startGame()">② 開始遊戲</button>（第一輪略過神話階段）。' +
      (S.note ? '<div style="font-size:12px;margin-top:4px;color:#f3d9a8">' + AH.esc(S.note) + '</div>' : '');
  } else b.style.display = 'none';
}
function renderPhase() {
  var h = '<h4>第 ' + S.round + ' 輪　' + (S.scen && SCEN[S.scen] ? AH.esc(SCEN[S.scen].name) + '・' + DIFF_NAME[S.diff] : '') + '</h4>';
  h += '<div>' + ['setup'].concat(PHASES).map(function (p) { return '<span class="ph' + (S.phase === p ? ' on' : '') + '">' + PHASE_NAME[p] + '</span>'; }).join('') + '</div>';
  h += '<div style="margin-top:5px"><button class="pri" onclick="nextPhase()">下一階段 ▶（空白鍵）</button> ' +
    '隊長 <select onchange="setLead(this.value)">' + S.players.map(function (pl, i) { return '<option value="' + i + '"' + (S.lead === i ? ' selected' : '') + '>P' + (i + 1) + '</option>'; }).join('') + '</select></div>';
  var a = Z('agenda')[0];
  if (a) h += '<div style="font-size:12px;margin-top:4px">場上毀滅合計 <b>' + totalDoom() + '</b>' + (info(C(a)).doom ? ' / 密謀門檻 <b>' + info(C(a)).doom + '</b>' : '') +
    '　<button onclick="addAgendaDoom()">密謀＋1毀滅</button></div>';
  h += '<div style="font-size:11px;color:#aaa;margin-top:4px">自動處理：神話＝密謀＋1毀滅・檢查門檻・每人抽1遭遇卡（第一輪略過）／調查＝每人3行動／維持＝重置所有卡・每人抽1張＋1資源</div>';
  $('phase').innerHTML = h;
}
function renderLog() {
  var l = $('log'), atBottom = l.scrollTop + l.clientHeight >= l.scrollHeight - 5;
  l.innerHTML = S.log.map(function (s) { return '<div>' + AH.esc(s) + '</div>'; }).join('');
  if (atBottom) l.scrollTop = l.scrollHeight;
}

// ---------- 卡片資訊 ----------
function infoText(ci, c) {
  var h = '<div style="font-size:14px;font-weight:bold">' + (ci.u ? '✦' : '') + AH.esc(ci.n) + (ci.xp ? ' (' + ci.xp + ')' : '') + '</div>';
  if (ci.s) h += '<div style="color:#bbb">' + AH.esc(ci.s) + '</div>';
  h += '<div style="color:#999">' + AH.esc(ci.e || '') + '・' + ci.c + '</div>';
  var meta = [];
  if (ci.f && ci.f !== 'mythos') meta.push(AH.FACTIONS[ci.f]);
  meta.push((AH.TYPES[ci.t] || ci.t) + (ci.st ? '・' + AH.SUBTYPES[ci.st] : ''));
  if (ci.cost != null) meta.push('費用 ' + ci.cost);
  if (ci.sl) meta.push(ci.sl);
  h += '<div>' + meta.join('｜') + '</div>';
  if (ci.tr) h += '<div><b><i>' + AH.esc(ci.tr) + '</i></b></div>';
  var isB = c && c.face === 'b';
  if (ci.t === 'location' && !isB) h += '<div>隱藏值 ' + ci.shroud + '　線索 ' + (ci.clues || 0) + (ci.cf ? '' : AH.icon('per_investigator')) + '</div>';
  if (ci.t === 'enemy' || ci.fight != null) h += '<div>戰鬥 ' + (ci.fight == null ? '-' : ci.fight) + '　生命 ' + (ci.hp == null ? '-' : ci.hp) + (ci.hpi ? AH.icon('per_investigator') : '') + '　躲避 ' + (ci.evade == null ? '-' : ci.evade) + '<br>傷害 ' + (ci.dmg || 0) + '　恐懼 ' + (ci.hor || 0) + '</div>';
  if ((ci.hp || ci.sn) && ci.t !== 'enemy') h += '<div>生命 ' + (ci.hp || '-') + '　神智 ' + (ci.sn || '-') + '</div>';
  if (ci.doom && !isB) h += '<div>毀滅門檻 ' + ci.doom + '</div>';
  if (ci.t === 'act' && ci.clues && !isB) h += '<div>所需線索 ' + ci.clues + (ci.cf ? '' : AH.icon('per_investigator')) + '（' + ci.clues * (ci.cf ? 1 : S.n) + '）</div>';
  if (ci.vic && !isB) h += '<div>勝利 ' + ci.vic + '</div>';
  if (ci.sk && ci.t !== 'investigator') { var ic = ''; ci.sk.forEach(function (v, i) { for (var k = 0; k < v; k++) ic += AH.icon(AH.SKILL_KEYS[i]); }); if (ic) h += '<div>投入 ' + ic + '</div>'; }
  var txt = isB ? ci.bt : ci.tx;
  if (isB && ci.bn) h += '<div style="margin-top:4px"><b>' + AH.esc(ci.bn) + '</b></div>';
  var fl = isB ? ci.bfl : ci.fl;
  if (fl && (ci.t === 'agenda' || ci.t === 'act')) h += '<div class="flv">' + AH.fmt(fl) + '</div>';
  if (txt) h += '<div class="cardtext" style="border-top:1px solid #666;margin-top:4px;padding-top:4px">' + AH.fmt(txt) + '</div>';
  if (fl && !(ci.t === 'agenda' || ci.t === 'act')) h += '<div class="flv">' + AH.fmt(fl) + '</div>';
  return h;
}
function renderInfo() {
  var el = $('info');
  var c = SEL && C(SEL);
  if (!c) { SEL = null; el.innerHTML = '<h4>卡片資訊</h4><div style="color:#999;font-size:12px">點選卡片顯示資訊與標記操作。<br>雙擊＝消耗/重置（牌庫上雙擊＝抽牌）。右鍵＝選單。空白鍵＝下一階段。Ctrl+Z＝復原。</div>'; return; }
  var ci = info(c), src = imgSrc(c);
  var hidden = c.face === 'back';
  var h = '<h4>卡片資訊 <span style="font-weight:normal;color:#bbb;font-size:11px">' + AH.esc(zoneLabel(c.zone)) + '</span></h4>';
  h += '<div class="ii">' + (src ? '<img class="' + (isHoriz(c) ? 'h' : '') + '" src="' + src + '">' : '') +
    '<div class="it">' + (hidden ? '（背面朝上）' : infoText(ci, c)) + '</div></div>';
  h += '<div class="tokctl">' + TOK_KEYS.map(function (k) {
    return '<div>' + k[1] + '<span><button onclick="tokAdj(\'' + c.id + '\',\'' + k[0] + '\',-1)">−</button> <b>' + (c.tok[k[0]] || 0) + '</b> <button onclick="tokAdj(\'' + c.id + '\',\'' + k[0] + '\',1)">＋</button></span></div>';
  }).join('') + '</div>';
  h += '<div style="margin-top:5px"><button onclick="flipCard(\'' + c.id + '\')">翻面</button><button onclick="toggleExh(\'' + c.id + '\')">' + (c.exh ? '重置' : '消耗') + '</button>' +
    (ci.t === 'location' && c.face === 'b' && c.zone === 'map' ? '<button onclick="revealLoc(\'' + c.id + '\')">揭示地點</button>' : '') +
    ((c.zone === 'agenda' || c.zone === 'act') && Z(c.zone)[0] === c.id ? '<button onclick="advance(\'' + c.zone + '\')">推進</button>' : '') +
    '<button onclick="openCtxFor(\'' + c.id + '\', event)">更多…</button></div>';
  el.innerHTML = h;
}

// ======================================================================
// 操作
// ======================================================================
function tokAdj(id, k, d) {
  var c = C(id); if (!c) return;
  var v = Math.max(0, (c.tok[k] || 0) + d);
  var label = (TOK_KEYS.filter(function (x) { return x[0] === k; })[0] || [k, k])[1];
  act(cname(c) + ' ' + label + ' ' + (d > 0 ? '+' : '') + d + ' → ' + v, function () { if (v) c.tok[k] = v; else delete c.tok[k]; });
}
function actAdj(p, d) { act(null, function () { S.players[p].act = Math.max(0, (S.players[p].act || 0) + d); }); }
function setLead(v) { act('隊長改為 ' + pname(+v), function () { S.lead = +v; }); }
function flipCard(id) {
  var c = C(id), ci = info(c);
  act(null, function () {
    var nf;
    if (c.face === 'back') nf = 'a';
    else if (c.face === 'a') nf = ci.ds ? 'b' : 'back';
    else nf = 'a';
    c.face = nf;
    log('翻面：' + ci.n + (nf === 'back' ? '（背面朝上）' : ''));
  });
}
function toggleExh(id) { var c = C(id); act((c.exh ? '重置 ' : '消耗 ') + cname(c), function () { c.exh = !c.exh; }); }
function revealLoc(id) {
  var c = C(id), ci = info(c);
  act(null, function () {
    c.face = 'a';
    if (!c.revealed) {
      c.revealed = true;
      var n = (ci.clues || 0) * (ci.cf ? 1 : S.n);
      if (n) c.tok.clue = (c.tok.clue || 0) + n;
      log('揭示地點：' + ci.n + (n ? '（放置 ' + n + ' 線索）' : ''));
    } else log('翻面：' + ci.n);
  });
}
function advance(zone) {
  var z = Z(zone); if (!z.length) return;
  var c = C(z[0]), ci = info(c);
  act(null, function () {
    var kind = zone === 'agenda' ? '密謀' : '場景';
    if (c.face === 'a' && ci.ds) {
      c.face = 'b'; log('推進' + kind + '：' + ci.n + ' → ' + (ci.bn || '背面'));
      pushStory(kind + (ci.stage ? ' ' + ci.stage + 'b' : '') + '：' + (ci.bn || ci.n), ci.bfl, ci.bt);
    }
    else {
      moveCard(c.id, 'removed');
      var nx = Z(zone)[0];
      if (nx) {
        C(nx).face = 'a'; var ni = info(C(nx)); log(kind + '進入下一張：' + ni.n);
        if (ni.fl) pushStory(kind + (ni.stage ? ' ' + ni.stage + 'a' : '') + '：' + ni.n, ni.fl, null);
      }
      else log((zone === 'agenda' ? '密謀' : '場景') + '牌堆已無卡片');
    }
  });
}
function addAgendaDoom() {
  var a = Z('agenda')[0]; if (!a) return;
  act('密謀 +1 毀滅', function () { C(a).tok.doom = (C(a).tok.doom || 0) + 1; });
  checkDoom();
}
function checkDoom() {
  var a = Z('agenda')[0]; if (!a) return;
  var th = info(C(a)).doom, d = totalDoom();
  if (th && d >= th) { flash('毀滅已達門檻（' + d + '/' + th + '）→ 推進密謀'); log('⚠ 毀滅 ' + d + ' 已達密謀門檻 ' + th + '，請推進密謀'); save(); render(); broadcast(); }
}
function drawP(p, n, silent) {
  var drawn = 0;
  var doit = function () {
    for (var i = 0; i < n; i++) {
      var dz = Z(pz(p, 'deck'));
      if (!dz.length) {
        var dis = Z(pz(p, 'discard'));
        if (!dis.length) { log(pname(p) + ' 牌庫與棄牌堆都沒有牌'); break; }
        dis.slice().forEach(function (id) { moveCard(id, pz(p, 'deck'), 'bottom'); });
        shuffle(Z(pz(p, 'deck')));
        var ic = invCard(p); if (ic) ic.tok.hor = (ic.tok.hor || 0) + 1;
        log(pname(p) + ' 牌庫抽完：棄牌堆洗回牌庫，受到 1 點恐懼');
      }
      var id = Z(pz(p, 'deck'))[0];
      moveCard(id, pz(p, 'hand'));
      drawn++;
      var ci = info(C(id));
      if (AH.isWeak(ci) && S.phase !== 'setup') log('⚠ ' + pname(p) + ' 抽到弱點：' + ci.n);
    }
  };
  if (silent) doit(); else act(null, function () { doit(); log(pname(p) + ' 抽 ' + drawn + ' 張'); });
}
function drawEnc(p, silent) {
  var doit = function () {
    if (!Z('enc_deck').length) {
      Z('enc_discard').slice().forEach(function (id) { moveCard(id, 'enc_deck', 'bottom'); });
      shuffle(Z('enc_deck'));
      log('遭遇牌堆用完：棄牌堆洗回');
    }
    var id = Z('enc_deck')[0]; if (!id) return;
    moveCard(id, 'enc_reveal');
    C(id).nw = true;
    var ci = info(C(id));
    log((p >= 0 ? pname(p) + ' ' : '') + '抽遭遇卡：' + ci.n + '（' + (AH.TYPES[ci.t] || '') + '）');
  };
  if (silent) doit(); else act(null, doit);
}
function shuffleZone(k) { act(zoneLabel(k) + ' 洗牌', function () { shuffle(Z(k)); }); }

// ---------- 階段 ----------
function nextPhase() {
  if (!S.players.length) return;
  if (S.phase === 'setup') { startGame(); return; }
  var i = PHASES.indexOf(S.phase), np = PHASES[(i + 1) % 4];
  act(null, function () { enterPhase(np); });
  if (np === 'mythos') checkDoom();
}
function enterPhase(np) {
  S.phase = np;
  if (np === 'mythos') {
    S.round++;
    log('── 第 ' + S.round + ' 輪 神話階段 ──');
    var a = Z('agenda')[0];
    if (a) { C(a).tok.doom = (C(a).tok.doom || 0) + 1; log('密謀 +1 毀滅（合計 ' + totalDoom() + (info(C(a)).doom ? '/' + info(C(a)).doom : '') + '）'); }
    for (var k = 0; k < S.n; k++) drawEnc((S.lead + k) % S.n, true);
  } else if (np === 'investigation') {
    S.players.forEach(function (pl) { pl.act = 3; });
    log('── 調查階段（每位調查員 3 個行動）──');
  } else if (np === 'enemy') {
    log('── 敵人階段：獵手敵人移動 → 交戰敵人依序攻擊（手動）──');
  } else if (np === 'upkeep') {
    log('── 維持階段 ──');
    allIds().forEach(function (id) { C(id).exh = false; });
    for (var p = 0; p < S.n; p++) {
      drawP(p, 1, true);
      var ic = invCard(p); if (ic) ic.tok.res = (ic.tok.res || 0) + 1;
      if (Z(pz(p, 'hand')).length > 8) log('⚠ ' + pname(p) + ' 手牌 ' + Z(pz(p, 'hand')).length + ' 張，需棄到 8 張');
    }
    log('重置所有卡片；每位調查員抽 1 張、獲得 1 資源');
  }
}
function startGame() {
  if (S.phase !== 'setup') return;
  act(null, function () {
    S.players.forEach(function (pl, p) {
      (pl.weakAside || []).forEach(function (id) { moveCard(id, pz(p, 'deck'), 'shuffle'); });
      pl.weakAside = []; pl.mullDone = true;
      if (S.opts && S.opts.pastMidnight) {
        var hz = Z(pz(p, 'hand')), dis = [];
        for (var k2 = 0; k2 < 2 && hz.length; k2++) { var rid = hz[Math.floor(Math.random() * hz.length)]; dis.push(info(C(rid)).n); moveCard(rid, pz(p, 'discard')); }
        log(pname(p) + ' 已過午夜：隨機棄掉起手牌 ' + dis.join('、'));
      }
      shuffle(Z(pz(p, 'deck')));
    });
    MULL = {};
    S.phase = 'investigation'; S.round = 1;
    S.players.forEach(function (pl) { pl.act = 3; });
    log('══ 遊戲開始：第 1 輪 調查階段 ══');
  });
}

// ---------- 調度 ----------
function startMull(p) { MULL[p] = {}; render(); }
function cancelMull(p) { delete MULL[p]; render(); }
function skipMull(p) { delete MULL[p]; act(pname(p) + ' 不調度', function () { S.players[p].mullDone = true; }); }
function confirmMull(p) {
  var ids = Object.keys(MULL[p] || {});
  delete MULL[p];
  act(pname(p) + ' 調度 ' + ids.length + ' 張', function () {
    ids.forEach(function (id) { removeFromZone(id); });
    drawOpening(p, ids.length);
    ids.forEach(function (id) { C(id).zone = pz(p, 'deck'); C(id).face = 'back'; Z(pz(p, 'deck')).push(id); });
    shuffle(Z(pz(p, 'deck')));
    S.players[p].mullDone = true;
  });
}
function drawOpening(p, n) {
  var pl = S.players[p], got = 0;
  while (got < n && Z(pz(p, 'deck')).length) {
    var id = Z(pz(p, 'deck'))[0], ci = info(C(id));
    if (AH.isWeak(ci)) { removeFromZone(id); C(id).zone = 'p' + p + '_weakaside'; pl.weakAside.push(id); log(pname(p) + ' 起手抽到弱點「' + ci.n + '」：放一邊，開始遊戲時洗回'); continue; }
    moveCard(id, pz(p, 'hand')); got++;
  }
}

// ======================================================================
// 準備遊戲
// ======================================================================
function openSetup() {
  $('suScen').innerHTML = Object.keys(SCEN).map(function (k) { return '<option value="' + k + '">' + SCEN[k].name + '</option>'; }).join('');
  if (S.scen) $('suScen').value = S.scen;
  $('suDiff').value = S.diff || 'standard';
  $('suN').value = String(Math.max(1, S.n || 1));
  $('suScen').onchange = renderSetupOpts;
  renderSetupOpts(); renderSetupPlayers();
  $('setupModal').style.display = 'block';
}
function closeSetup() { $('setupModal').style.display = 'none'; }
function renderSetupOpts() {
  var sc = SCEN[$('suScen').value];
  $('suOpts').innerHTML = (sc.opts || []).map(function (o) {
    if (o[2] === 'num') { var h = ''; for (var i = 0; i <= o[3]; i++) h += '<option>' + i + '</option>'; return '<label>' + o[1] + ' <select id="opt_' + o[0] + '">' + h + '</select></label>'; }
    return '<label><input type="checkbox" id="opt_' + o[0] + '"> ' + o[1] + '</label>';
  }).join('<br>');
}
function renderSetupPlayers() {
  var n = +$('suN').value, decks = AHDecks.all(), names = Object.keys(decks);
  var old = {};
  document.querySelectorAll('#suPlayers [data-k]').forEach(function (el) { old[el.dataset.k] = el.value; });
  var h = '';
  for (var i = 0; i < n; i++) {
    var prev = S.players[i] || {};
    h += '<div class="setupRow" style="border-top:1px solid #555;padding-top:6px"><b style="color:' + COLORS[i] + '">P' + (i + 1) + '</b>' +
      ' 名稱 <input data-k="name' + i + '" size="8" value="' + AH.esc(old['name' + i] != null ? old['name' + i] : (prev.name || '')) + '">' +
      ' 牌組 <select data-k="deck' + i + '"><option value="">（使用下方 Deck Code）</option>' + names.map(function (nm) {
        var iv = AH.get(decks[nm].inv);
        return '<option value="' + AH.esc(nm) + '">' + AH.esc(nm) + (iv ? '｜' + AH.esc(iv.n) : '') + '</option>';
      }).join('') + '<optgroup label="規則書起始牌組">' + AH_PRESETS.map(function (pr, k) { return '<option value="preset:' + k + '">' + AH.esc(pr.name) + '</option>'; }).join('') + '</optgroup></select>' +
      '<br><input data-k="code' + i + '" size="70" placeholder="Deck Code（inv:01501;…）或 ArkhamDB 牌組網址" value="' + AH.esc(old['code' + i] || '') + '"></div>';
  }
  $('suPlayers').innerHTML = h;
  for (var j = 0; j < n; j++) {
    var sel = document.querySelector('#suPlayers [data-k="deck' + j + '"]');
    var want = old['deck' + j] != null ? old['deck' + j] : (S.players[j] && S.players[j].deckName) || names[j] || ('preset:' + Math.min(j, AH_PRESETS.length - 1));
    if (names.indexOf(want) >= 0 || want === '' || /^preset:\d+$/.test(want)) sel.value = want;
  }
}
function doSetup() {
  // ArkhamDB 網址先非同步讀取
  var n = +$('suN').value, jobs = [], msgs = [];
  for (var i = 0; i < n; i++) (function (i) {
    var el = document.querySelector('#suPlayers [data-k="code' + i + '"]'), v = el.value.trim();
    if (v && AHDecks.isArkhamDBRef(v) && !/inv:/i.test(v)) {
      jobs.push(AHDecks.fetchArkhamDB(v).then(function (r) {
        if (r.randomWeakness) AHDecks.addRandomWeakness(r.deck);
        el.value = AHDecks.toCode(r.deck);
        if (r.missing.length) msgs.push('P' + (i + 1) + '「' + r.name + '」Revised Core 沒有的卡未加入：' + r.missing.map(function (m) { return m.n + '× ' + m.name; }).join('、'));
      }, function (e) { throw new Error('P' + (i + 1) + '：' + e.message); }));
    }
  })(i);
  if (!jobs.length) { doSetup2(); return; }
  flash('從 ArkhamDB 讀取牌組…');
  Promise.all(jobs).then(function () { if (msgs.length) alert(msgs.join('\n')); doSetup2(); }, function (e) { alert(e.message); });
}
function doSetup2() {
  var n = +$('suN').value, scKey = $('suScen').value, sc = SCEN[scKey], diff = $('suDiff').value;
  var decks = AHDecks.all(), pdecks = [];
  for (var i = 0; i < n; i++) {
    var dn = document.querySelector('#suPlayers [data-k="deck' + i + '"]').value;
    var code = document.querySelector('#suPlayers [data-k="code' + i + '"]').value.trim();
    var pm = /^preset:(\d+)$/.exec(dn);
    var d = code ? AHDecks.fromCode(code) : pm ? JSON.parse(JSON.stringify(AH_PRESETS[+pm[1]].deck)) : decks[dn];
    if (!d || !AH.get(d.inv)) { alert('P' + (i + 1) + ' 沒有有效的牌組（請在牌組編輯器存檔，或貼上 Deck Code）'); return; }
    var used = pdecks.some(function (x) { return info({ code: x.d.inv }).e === AH.get(d.inv).e; });
    if (used) { alert('同一位調查員不能重複使用'); return; }
    pdecks.push({ d: d, name: document.querySelector('#suPlayers [data-k="name' + i + '"]').value.trim(), deckName: code ? '' : dn });
  }
  var opts = {};
  (sc.opts || []).forEach(function (o) { opts[o[0]] = o[2] === 'num' ? +$('opt_' + o[0]).value : $('opt_' + o[0]).checked; });
  closeSetup();
  var oldLog = S.log || [];
  if (S.players.length) UNDO.push(JSON.stringify(S));
  S = blankState();
  S.log = oldLog;
  S.scen = scKey; S.diff = diff; S.n = n; S.lead = 0; S.opts = opts; S.extraName = sc.extraName || ''; S.note = sc.note || '';
  log('════ 準備：' + sc.name + '（' + DIFF_NAME[diff] + '・' + n + ' 人）════');
  // ---- 劇本區 ----
  var used = {};
  var mark = function (c) { used[c] = 1; };
  newCard(sc.ref, -1, 'scen', (diff === 'hard' || diff === 'expert') ? 'b' : 'a'); mark(sc.ref);
  sc.agenda.forEach(function (c) { newCard(c, -1, 'agenda', 'a'); mark(c); });
  sc.act.forEach(function (c) { newCard(c, -1, 'act', 'a'); mark(c); });
  // ---- 地點 ----
  var startId = null, startCode = sc.start;
  if (opts.houseBurned) startCode = '01125';
  sc.map.forEach(function (m) {
    var codes = m[0].split('|'), code = codes[Math.floor(Math.random() * codes.length)];
    codes.forEach(function (x) { mark(x); if (x !== code) newCard(x, -1, 'removed', 'a'); });
    if (code === '01124' && opts.houseBurned) { newCard(code, -1, 'removed', 'a'); return; }
    var c = newCard(code, -1, 'map', AH.get(code).ds ? 'b' : 'a'); c.x = m[1]; c.y = m[2];
    if (code === startCode) startId = c.id;
  });
  if (sc.woods) {
    var w = shuffle(sc.woods.slice());
    w.forEach(function (code, i) {
      mark(code);
      if (i < 4) { var c = newCard(code, -1, 'map', 'b'); c.x = sc.woodsPos[i][0]; c.y = sc.woodsPos[i][1]; }
      else newCard(code, -1, 'removed', 'a');
    });
  }
  (sc.aside || []).forEach(function (code) { mark(code); newCard(code, -1, 'aside', 'a'); });
  // ---- 遭遇牌堆 ----
  var sets = sc.sets.slice();
  if (sc.randomSets) { var rs = sc.randomSets[Math.floor(Math.random() * sc.randomSets.length)]; sets.push(rs); log('隨機代理人遭遇組：' + (AH_SETS[rs] ? AH_SETS[rs].n : rs)); }
  if (sc.extraSet) AH_ENCOUNTER.forEach(function (c) { if (c.set === sc.extraSet) for (var q = 0; q < c.q; q++) newCard(c.c, -1, 'extra', 'back'); });
  shuffle(Z('extra'));
  AH_ENCOUNTER.forEach(function (c) {
    if (sets.indexOf(c.set) < 0 || used[c.c]) return;
    for (var q = 0; q < c.q; q++) newCard(c.c, -1, 'enc_deck', 'back');
  });
  if (opts.ghoulAlive) { newCard('01116', -1, 'enc_deck', 'back'); log('食屍鬼祭司洗入遭遇牌堆'); }
  shuffle(Z('enc_deck'));
  log('遭遇牌堆 ' + Z('enc_deck').length + ' 張（' + sets.map(function (s) { return AH_SETS[s] ? AH_SETS[s].n : s; }).join('、') + '）');
  // ---- 依人數放置祭司（午夜假面）----
  if (sc.acolytes) {
    var where = [["Southside"], ["Southside", "Downtown"], ["Southside", "Downtown", "Graveyard"]][n - 2] || [];
    where.forEach(function (en) {
      var lid = Z('map').filter(function (x) { return info(C(x)).e === en; })[0];
      var aid = Z('enc_deck').filter(function (x) { return C(x).code === '01169'; })[0];
      if (lid && aid) { moveCard(aid, 'loc:' + lid, null, 'a'); log('祭司生成於「' + info(C(lid)).n + '」'); }
    });
  }
  // ---- 混沌袋 ----
  S.bag = BAGS[diff].slice(); S.bagOut = [];
  if (sc.elderThing) { S.bag.push('elder_thing'); log('混沌袋加入 1 個古神標記（之後的戰役都保留）'); }
  // ---- 逃走的邪教徒 → 密謀 1a 毀滅 ----
  if (opts.cultistsAway) {
    var dm = Math.ceil(opts.cultistsAway / 2), ag = Z('agenda')[0];
    if (ag) { C(ag).tok.doom = dm; log('逃走的邪教徒 ' + opts.cultistsAway + ' 名：密謀 1a 放置 ' + dm + ' 毀滅'); }
  }
  // ---- 調查員 ----
  pdecks.forEach(function (pd, p) {
    var d = pd.d, iv = AH.get(d.inv);
    S.players.push({ name: pd.name, deckName: pd.deckName, act: 0, loc: startId, weakAside: [], mullDone: false });
    var ic = newCard(iv.c, p, pz(p, 'inv'), 'a'); ic.tok.res = 5;
    var list = {};
    Object.keys(d.cards).forEach(function (k) { list[k] = d.cards[k]; });
    (iv.sig || []).forEach(function (s) { list[s] = Math.max(list[s] || 0, 1); });
    Object.keys(list).forEach(function (code) { for (var q = 0; q < list[code]; q++) newCard(code, p, pz(p, 'deck'), 'back'); });
    shuffle(Z(pz(p, 'deck')));
    drawOpening(p, 5);
    log(pname(p) + '：' + iv.n + '（5 資源，起手 5 張，牌庫剩 ' + Z(pz(p, 'deck')).length + ' 張）');
  });
  // 起始地點揭示
  if (startId) {
    var sc0 = C(startId), si = info(sc0);
    sc0.face = 'a'; sc0.revealed = true;
    var cl = (si.clues || 0) * (si.cf ? 1 : n); if (cl) sc0.tok.clue = cl;
    log('調查員從「' + si.n + '」開始（揭示，放置 ' + cl + ' 線索）');
  }
  // 劇情：使用者自己輸入的前言＋密謀/場景 1a 的故事
  var st = storyText(scKey), intro = [];
  if (st.intro) intro.push(AH.esc(st.intro).replace(/\n/g, '<br>'));
  [Z('agenda')[0], Z('act')[0]].forEach(function (id) {
    var ci2 = id && info(C(id)); if (ci2 && ci2.fl) intro.push('<b>' + AH.esc((ci2.t === 'agenda' ? '密謀 ' : '場景 ') + (ci2.stage || 1) + 'a：' + ci2.n) + '</b><br><i>' + AH.fmt(ci2.fl) + '</i>');
  });
  S.story = [];
  pushStory('劇本開始：' + sc.name, null, null, intro.join('<hr>'));
  S.phase = 'setup'; S.round = 1;
  MULL = {}; SEL = null;
  if (SEAT >= n) SEAT = 0;
  commit();
}

// ======================================================================
// 混沌袋・技能檢定
// ======================================================================
function tokenHTML(t, big) {
  var sym = TOKEN_NAME[t];
  return '<span class="ct' + (big ? ' big' : '') + (sym ? ' sym ' + t : '') + '" title="' + (sym || t) + '">' + (sym ? (big ? sym : TOKEN_SHORT[t]) : t) + '</span>';
}
function renderBag() {
  var cnt = {};
  S.bag.forEach(function (t) { cnt[t] = (cnt[t] || 0) + 1; });
  var h = '<h4>混沌袋 <span style="font-weight:normal;font-size:11px;color:#bbb">' + S.bag.length + ' 個在袋中</span>' +
    '<button style="margin-left:auto" onclick="toggleBagEdit()">' + (window.BAGEDIT ? '完成編輯' : '編輯') + '</button></h4>';
  if (window.BAGEDIT) {
    h += '<div id="bagTokens">' + TOKEN_ORDER.map(function (t) {
      return '<div style="text-align:center">' + tokenHTML(t) + '<br><button onclick="bagAdj(\'' + t + '\',-1)">−</button>' + (cnt[t] || 0) + '<button onclick="bagAdj(\'' + t + '\',1)">＋</button></div>';
    }).join('') + '</div>';
  } else {
    h += '<div id="bagTokens">' + TOKEN_ORDER.filter(function (t) { return cnt[t]; }).map(function (t) {
      var s = ''; for (var i = 0; i < cnt[t]; i++) s += tokenHTML(t); return s;
    }).join('') + '</div>';
  }
  h += '<div><button class="pri" onclick="drawToken(false)">抽取標記</button><button onclick="drawToken(true)">再抽一個</button><button onclick="returnTokens()">全部放回</button></div>';
  h += '<div id="bagOut">' + S.bagOut.map(function (t) { return tokenHTML(t, true); }).join('') + '</div>';
  // 技能檢定
  var pls = S.players.map(function (pl, i) { return '<option value="' + i + '"' + (TEST && TEST.p === i ? ' selected' : (!TEST && i === SEAT ? ' selected' : '')) + '>P' + (i + 1) + '</option>'; }).join('');
  var sk = AH.SKILLS.slice(0, 4).map(function (s, i) { return '<option value="' + i + '"' + (TEST && TEST.sk === i ? ' selected' : '') + '>' + s + '</option>'; }).join('');
  h += '<div id="testBox">技能檢定：<select id="tP">' + pls + '</select><select id="tSk">' + sk + '</select>' +
    ' 修正<input id="tMod" size="2" value="' + (TEST ? TEST.mod : 0) + '"> 難度<input id="tDiff" size="2" value="' + (TEST ? TEST.diff : 2) + '">' +
    ' <button class="pri" onclick="skillTest()">檢定</button><div id="testRes">' + (TEST ? testResultHTML() : '') + '</div></div>';
  $('bag').innerHTML = h;
}
function toggleBagEdit() { window.BAGEDIT = !window.BAGEDIT; renderBag(); }
function bagAdj(t, d) {
  act('混沌袋 ' + (TOKEN_NAME[t] || t) + (d > 0 ? ' +1' : ' −1'), function () {
    if (d > 0) S.bag.push(t);
    else { var i = S.bag.indexOf(t); if (i >= 0) S.bag.splice(i, 1); }
  });
}
function returnTokens() { act(null, function () { S.bag = S.bag.concat(S.bagOut); S.bagOut = []; }); TEST = null; renderBag(); }
function drawToken(another, silentFn) {
  if (!S.bag.length) { flash('混沌袋是空的'); return null; }
  var got = null;
  act(null, function () {
    if (!another) { S.bag = S.bag.concat(S.bagOut); S.bagOut = []; }
    var i = Math.floor(Math.random() * S.bag.length);
    got = S.bag.splice(i, 1)[0];
    S.bagOut.push(got);
    log((another ? '再抽出' : '抽出') + '混沌標記：' + (TOKEN_NAME[got] || got));
    if (silentFn) silentFn(got);
  });
  return got;
}
function scenTokenText(t) {
  var sid = Z('scen')[0]; if (!sid) return null;
  var ci = info(C(sid)), txt = C(sid).face === 'b' ? ci.bt : ci.tx;
  if (!txt) return null;
  var line = txt.split('\n').filter(function (l) { return l.indexOf('[' + t + ']') >= 0; })[0];
  return line || null;
}
function tokenValue(t, p) {
  if (/^[+-]?\d+$/.test(t)) return { v: +t };
  if (t === 'auto_fail') return { v: null, fail: true, text: '自動失敗' };
  if (t === 'bless') return { v: 2, text: '祝福 +2' };
  if (t === 'curse') return { v: -2, text: '詛咒 −2' };
  var line, m;
  if (t === 'elder_sign') {
    var ic = invCard(p), tx = ic ? info(ic).tx || '' : '';
    line = tx.split('\n').filter(function (l) { return l.indexOf('[elder_sign]') >= 0; })[0] || '';
    m = line.replace(/\[elder_sign\][^：:]*[：:]\s*/, '').match(/^([+\-−]\d+)/);
    return { v: m ? +m[1].replace('−', '-') : null, text: line };
  }
  line = scenTokenText(t) || '';
  m = line.replace('[' + t + ']', '').replace(/^[\s:：]+/, '').match(/^([+\-−–]\d+)/);
  return { v: m ? +m[1].replace(/[−–]/, '-') : null, text: line };
}
function skillTest() {
  var p = +$('tP').value, sk = +$('tSk').value;
  TEST = { p: p, sk: sk, mod: +$('tMod').value || 0, diff: +$('tDiff').value || 0, manual: {} };
  var ic = invCard(p);
  TEST.base = ic ? info(ic).sk[sk] : 0;
  drawToken(false);
  log(pname(p) + ' 技能檢定 ' + AH.SKILLS[sk] + '（' + TEST.base + (TEST.mod ? (TEST.mod > 0 ? '+' : '') + TEST.mod : '') + '）vs 難度 ' + TEST.diff);
  save(); renderBag(); broadcast();
}
function setManual(i, v) { if (!TEST) return; TEST.manual[i] = v === '' ? undefined : +v; renderBag(); }
function testResultHTML() {
  var tot = TEST.base + TEST.mod, unknown = false, fail = false, lines = [];
  S.bagOut.forEach(function (t, i) {
    var tv = tokenValue(t, TEST.p), v = TEST.manual[i] != null ? TEST.manual[i] : tv.v;
    if (tv.fail) fail = true;
    else if (v == null) unknown = true;
    else tot += v;
    var desc = '標記 ' + (TOKEN_NAME[t] || t) + (tv.fail || !TOKEN_NAME[t] ? '' : '：' + (v == null ? '?' : (v >= 0 ? '+' : '') + v));
    if (tv.text && TOKEN_NAME[t]) desc += '<div style="font-size:11px;color:#ccc">' + AH.fmt(tv.text) + '</div>';
    if (!tv.fail && TOKEN_NAME[t]) desc += ' 數值 <input size="2" value="' + (TEST.manual[i] != null ? TEST.manual[i] : '') + '" placeholder="' + (tv.v == null ? 'X' : tv.v) + '" onchange="setManual(' + i + ',this.value)">';
    lines.push(desc);
  });
  if (!S.bagOut.length) return '';
  var res;
  if (fail) res = '<b style="color:#ff5252">失敗（自動失敗）</b>';
  else if (unknown) res = '<b style="color:#ffd54f">請輸入標記數值</b>';
  else { tot = Math.max(0, tot); res = '最終技能值 <b>' + tot + '</b> vs 難度 <b>' + TEST.diff + '</b>：' + (tot >= TEST.diff ? '<b style="color:#69f0ae">成功（+' + (tot - TEST.diff) + '）</b>' : '<b style="color:#ff5252">失敗（−' + (TEST.diff - tot) + '）</b>'); }
  return lines.map(function (l) { return '<div>' + l + '</div>'; }).join('') + '<div style="margin-top:3px">' + res + '</div><div style="font-size:11px;color:#999">（投入卡片、支援加值請加在「修正」）</div>';
}

// ======================================================================
// 右鍵選單
// ======================================================================
function ctxShow(items, x, y) {
  var m = $('ctx');
  m.innerHTML = items.map(function (it, i) {
    if (it === '-') return '<hr>';
    if (it.hd) return '<div class="hd">' + AH.esc(it.hd) + '</div>';
    return '<div data-i="' + i + '">' + AH.esc(it[0]) + '</div>';
  }).join('');
  m.style.display = 'block';
  var w = m.offsetWidth, h = m.offsetHeight;
  m.style.left = Math.min(x, innerWidth - w - 4) + 'px';
  m.style.top = Math.max(4, Math.min(y, innerHeight - h - 4)) + 'px';
  m.onclick = function (e) {
    var d = e.target.closest('[data-i]'); if (!d) return;
    ctxHide(); items[+d.dataset.i][1]();
  };
}
function ctxHide() { $('ctx').style.display = 'none'; }
function openCtxFor(id, e) { var r = e.target.getBoundingClientRect(); ctxShow(cardMenu(C(id)), r.left, r.bottom); }
function mv(id, to, pos, msg) {
  return function () {
    var c = C(id), nm = c.face === 'back' && !DECK_ZONES[zoneBase(to)] ? info(c).n : cname(c);
    act(nm + ' → ' + zoneLabel(to) + (msg || ''), function () { moveCard(id, to, pos); });
  };
}
function cardMenu(c) {
  var ci = info(c), it = [], id = c.id, z = c.zone;
  it.push({ hd: ci.n + '（' + zoneLabel(z) + '）' });
  it.push(['翻面', function () { flipCard(id); }]);
  it.push([c.exh ? '重置' : '消耗（橫置）', function () { toggleExh(id); }]);
  if (ci.t === 'location' && z === 'map') {
    if (c.face === 'b') it.push(['揭示地點（放置線索）', function () { revealLoc(id); }]);
    S.players.forEach(function (pl, p) { it.push([pname(p) + ' 移動到這裡', function () { act(pname(p) + ' 移動到「' + ci.n + '」', function () { pl.loc = id; }); }]); });
  }
  if ((z === 'agenda' || z === 'act') && Z(z)[0] === id) it.push(['推進', function () { advance(z); }]);
  it.push(['＋1 傷害', function () { tokAdj(id, 'dmg', 1); }], ['＋1 恐懼', function () { tokAdj(id, 'hor', 1); }],
    ['＋1 線索', function () { tokAdj(id, 'clue', 1); }], ['＋1 毀滅', function () { tokAdj(id, 'doom', 1); }]);
  it.push('-');
  if (ci.t === 'enemy') {
    S.players.forEach(function (pl, p) { if (z !== pz(p, 'threat')) it.push(['與 ' + pname(p) + ' 交戰', mv(id, pz(p, 'threat'))]); });
    var o = zoneOwner(z);
    if (o >= 0 && S.players[o].loc && C(S.players[o].loc)) it.push(['脫離交戰（放在 ' + pname(o) + ' 所在地點）', mv(id, 'loc:' + S.players[o].loc)]);
  }
  if (ci.player) {
    var p = c.owner >= 0 ? c.owner : 0;
    it.push({ hd: pname(p) });
    [['hand', '手牌'], ['play', '場上'], ['threat', '威脅區']].forEach(function (b) { if (z !== pz(p, b[0])) it.push(['→ ' + b[1], mv(id, pz(p, b[0]))]); });
    it.push(['→ 棄牌堆', mv(id, pz(p, 'discard'))], ['→ 牌庫頂', mv(id, pz(p, 'deck'), 'top')], ['→ 牌庫底', mv(id, pz(p, 'deck'), 'bottom')], ['→ 洗入牌庫', mv(id, pz(p, 'deck'), 'shuffle')]);
  } else {
    if (z !== 'enc_discard') it.push(['→ 遭遇棄牌堆', mv(id, 'enc_discard')]);
    it.push(['→ 遭遇牌堆頂', mv(id, 'enc_deck', 'top')], ['→ 遭遇牌堆底', mv(id, 'enc_deck', 'bottom')], ['→ 洗入遭遇牌堆', mv(id, 'enc_deck', 'shuffle')]);
    if (z !== 'enc_reveal') it.push(['→ 揭示區', mv(id, 'enc_reveal')]);
    if (ci.t !== 'location') S.players.forEach(function (pl, p) {
      if (z !== pz(p, 'threat') && ci.t !== 'enemy') it.push(['→ ' + pname(p) + ' 威脅區', mv(id, pz(p, 'threat'))]);
      if (ci.t === 'asset' || ci.t === 'story') it.push(['→ ' + pname(p) + ' 場上', mv(id, pz(p, 'play'))]);
    });
    if (ci.t === 'location' && z !== 'map') it.push(['→ 放入地點區（未揭示）', mv(id, 'map')]);
    if (Z('extra').length || S.extraName) it.push(['→ ' + (S.extraName || '其他牌堆'), mv(id, 'extra', 'top')]);
  }
  it.push('-');
  if (z !== 'victory') it.push(['→ 勝利區', mv(id, 'victory')]);
  if (z !== 'aside') it.push(['→ 暫放區', mv(id, 'aside')]);
  if (z !== 'removed') it.push(['→ 移出遊戲', mv(id, 'removed')]);
  return it;
}
function pileMenu(k) {
  var it = [{ hd: zoneLabel(k) + '（' + Z(k).length + '）' }], b = zoneBase(k), o = zoneOwner(k);
  it.push(['查看全部', function () { openView(k); }]);
  if (b === 'deck') { it.push(['抽 1 張', function () { drawP(o, 1); }], ['抽 3 張', function () { drawP(o, 3); }], ['查看頂部 3 張', function () { openView(k, 3); }]); }
  if (b === 'enc_deck') {
    S.players.forEach(function (pl, p) { it.push([pname(p) + ' 抽遭遇卡', function () { drawEnc(p); }]); });
    it.push(['查看頂部 3 張', function () { openView(k, 3); }]);
  }
  if (b === 'extra') it.push(['抽 1 張到揭示區', function () { var id = Z('extra')[0]; if (id) mv(id, 'enc_reveal')(); }]);
  if (b === 'deck' || b === 'enc_deck' || b === 'extra') it.push(['洗牌', function () { shuffleZone(k); }]);
  if (b === 'discard') it.push(['棄牌堆洗回牌庫', function () { act(zoneLabel(k) + ' 洗回牌庫', function () { Z(k).slice().forEach(function (id) { moveCard(id, pz(o, 'deck'), 'bottom'); }); shuffle(Z(pz(o, 'deck'))); }); }]);
  if (b === 'enc_discard') it.push(['遭遇棄牌堆洗回遭遇牌堆', function () { act('遭遇棄牌堆洗回', function () { Z(k).slice().forEach(function (id) { moveCard(id, 'enc_deck', 'bottom'); }); shuffle(Z('enc_deck')); }); }]);
  if (b === 'agenda' || b === 'act') it.push(['推進', function () { advance(b); }]);
  return it;
}

// ======================================================================
// 查看牌堆
// ======================================================================
function openView(k, topN) { VIEW = { k: k, n: topN || 0 }; renderView(); $('viewModal').style.display = 'block'; }
function closeView() { VIEW = null; $('viewModal').style.display = 'none'; }
function renderView() {
  var z = Z(VIEW.k), ids = VIEW.n ? z.slice(0, VIEW.n) : z.slice();
  $('viewTitle').textContent = zoneLabel(VIEW.k) + '（' + z.length + ' 張' + (VIEW.n ? '，顯示頂部 ' + VIEW.n + ' 張' : '') + '）' + (isPile(VIEW.k) ? '　← 左邊＝頂部' : '');
  var b = zoneBase(VIEW.k), btn = '';
  if (DECK_ZONES[b]) btn = '<button onclick="shuffleZone(\'' + VIEW.k + '\')">洗牌</button>';
  $('viewBtns').innerHTML = btn;
  $('viewCards').innerHTML = ids.map(function (id) {
    var c = C(id), f = c.face;
    if (f === 'back') { c.face = 'a'; }
    var h = cardHTML(c); c.face = f; return h;
  }).join('') || '<span style="color:#999">（空）</span>';
}

// ======================================================================
// 拖曳
// ======================================================================
document.addEventListener('dragstart', function (e) {
  var pawn = e.target.closest && e.target.closest('[data-pawn]');
  if (pawn) { DRAG = { pawn: +pawn.dataset.pawn }; e.dataTransfer.setData('text/plain', 'pawn'); return; }
  var el = e.target.closest && e.target.closest('.card[data-id]');
  if (!el) return;
  var r = el.getBoundingClientRect();
  DRAG = { id: el.dataset.id, ox: e.clientX - r.left, oy: e.clientY - r.top };
  e.dataTransfer.setData('text/plain', el.dataset.id);
  e.dataTransfer.effectAllowed = 'move';
  hideZoom();
  if (VIEW) setTimeout(closeView, 0);
});
document.addEventListener('dragend', function () { DRAG = null; clearOver(); });
function clearOver() { document.querySelectorAll('.over').forEach(function (el) { el.classList.remove('over', 'over-foreign'); }); }
function dropTarget(e) {
  var t = e.target.closest && e.target.closest('[data-zone]');
  if (!t || !DRAG) return null;
  if (DRAG.pawn != null) return t.dataset.loc ? t : null;
  var c = C(DRAG.id);
  if (t.dataset.loc && c && (info(c).t === 'location' || t.dataset.loc === c.id)) return $('map');
  return t;
}
document.addEventListener('dragover', function (e) {
  var t = dropTarget(e); clearOver();
  if (!t) return;
  e.preventDefault(); e.dataTransfer.dropEffect = 'move';
  t.classList.add('over');
  var c = DRAG.id && C(DRAG.id), o = zoneOwner(t.dataset.zone);
  if (c && info(c).player && o >= 0 && o !== c.owner) t.classList.add('over-foreign');
});
document.addEventListener('drop', function (e) {
  var t = dropTarget(e); clearOver();
  if (!t) return;
  e.preventDefault();
  var d = DRAG; DRAG = null;
  if (d.pawn != null) {
    var lid = t.dataset.loc;
    act(pname(d.pawn) + ' 移動到「' + info(C(lid)).n + '」', function () { S.players[d.pawn].loc = lid; });
    return;
  }
  var c = C(d.id); if (!c) return;
  var to = t.dataset.zone;
  if (to === 'map') {
    var mr = $('mapInner').getBoundingClientRect();
    var x = Math.max(0, Math.round(e.clientX - mr.left - d.ox)), y = Math.max(0, Math.round(e.clientY - mr.top - d.oy));
    if (c.zone === 'map') { act(null, function () { c.x = x; c.y = y; }); return; }
    act(info(c).n + ' 放入地點區', function () { moveCard(c.id, 'map'); c.x = x; c.y = y; });
    return;
  }
  if (to === c.zone && !isPile(to)) {
    // 同區重新排序：放到最後
    act(null, function () { var z = Z(to); z.splice(z.indexOf(c.id), 1); z.push(c.id); });
    return;
  }
  if (to === c.zone) return;
  var nm = (c.face === 'back' && !DECK_ZONES[zoneBase(to)]) ? info(c).n : cname(c);
  if (DECK_ZONES[zoneBase(to)] && c.face !== 'back') nm = info(c).n;
  act(nm + ' → ' + zoneLabel(to), function () { moveCard(c.id, to); });
});

// ======================================================================
// 滑鼠：點選、雙擊、右鍵、放大
// ======================================================================
document.addEventListener('click', function (e) {
  if (!e.target.closest('#ctx')) ctxHide();
  var el = e.target.closest('.card[data-id]');
  if (!el) { var pl0 = e.target.closest('[data-pile]'); if (pl0 && Z(pl0.dataset.zone).length) openView(pl0.dataset.zone); return; }
  var c = C(el.dataset.id); if (!c) return;
  var pileEl = el.closest('[data-pile]');
  if (MULL[c.owner] && c.zone === pz(c.owner, 'hand')) {
    if (MULL[c.owner][c.id]) delete MULL[c.owner][c.id]; else MULL[c.owner][c.id] = 1;
    renderBoards(); return;
  }
  if (pileEl && !e.target.closest('#viewModal') && (DECK_ZONES[zoneBase(c.zone)] || zoneBase(c.zone) === 'removed')) { openView(c.zone); return; }
  SEL = c.id; renderInfo();
  document.querySelectorAll('.card.sel').forEach(function (x) { x.classList.remove('sel'); });
  document.querySelectorAll('.card[data-id="' + c.id + '"]').forEach(function (x) { x.classList.add('sel'); });
});
document.addEventListener('dblclick', function (e) {
  var el = e.target.closest('.card[data-id]'); if (!el || e.target.closest('#viewModal')) return;
  var c = C(el.dataset.id); if (!c) return;
  var b = zoneBase(c.zone);
  if (b === 'deck') { drawP(zoneOwner(c.zone), 1); return; }
  if (b === 'enc_deck') { drawEnc(S.lead); return; }
  if (isPile(c.zone)) { openView(c.zone); return; }
  toggleExh(c.id);
});
document.addEventListener('contextmenu', function (e) {
  if (e.target.closest('input,textarea')) return;
  var el = e.target.closest('.card[data-id]');
  var pile = e.target.closest('[data-pile]');
  var inView = e.target.closest('#viewModal');
  if (el && (!pile || inView)) { e.preventDefault(); SEL = el.dataset.id; renderInfo(); ctxShow(cardMenu(C(el.dataset.id)), e.clientX, e.clientY); return; }
  if (pile) {
    e.preventDefault();
    var items = pileMenu(pile.dataset.zone);
    if (el && !DECK_ZONES[zoneBase(pile.dataset.zone)]) { SEL = el.dataset.id; renderInfo(); items = items.concat(['-']).concat(cardMenu(C(el.dataset.id))); }
    ctxShow(items, e.clientX, e.clientY); return;
  }
});
document.addEventListener('mouseover', function (e) {
  var el = e.target.closest && e.target.closest('.card[data-id]');
  if (!el || !$('zoomChk').checked || DRAG) { hideZoom(); return; }
  var c = C(el.dataset.id); if (!c) return;
  var src = imgSrc(c);
  if (el.closest('#viewModal') && c.face === 'back') src = AH.img(c.code);
  if (!src) { hideZoom(); return; }
  var z = $('zoom'), im = $('zoomImg'), h = isHoriz(c) || (el.closest('#viewModal') && info(c).t === 'investigator');
  var W = h ? 420 : 300, H = h ? 300 : 420;
  im.src = src; im.style.width = W + 'px';
  var showTxt = $('zoomTxtChk').checked;
  var fakeC = { face: (el.closest('#viewModal') && c.face === 'back') ? 'a' : c.face };
  $('zoomInfo').innerHTML = showTxt ? infoText(info(c), fakeC) : '';
  z.style.display = 'flex';
  var TW = W + (showTxt ? 310 : 0);
  var r = el.getBoundingClientRect();
  var x = r.right + 10; if (x + TW > innerWidth) x = r.left - TW - 10; if (x < 0) x = Math.max(4, innerWidth - TW - 4);
  var zh = Math.max(H, z.offsetHeight);
  var y = Math.max(4, Math.min(r.top - 40, innerHeight - zh - 6));
  z.style.left = x + 'px'; z.style.top = y + 'px';
});
function hideZoom() { $('zoom').style.display = 'none'; }
document.addEventListener('keydown', function (e) {
  if (e.target.closest('input,textarea,select')) return;
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'z') { e.preventDefault(); undo(); return; }
  if (e.code === 'Space' && $('setupModal').style.display !== 'block' && $('storyEdit').style.display !== 'block') {
    e.preventDefault(); if (document.activeElement && document.activeElement.blur) document.activeElement.blur(); nextPhase();
  }
  if (e.key === 'Escape') { ctxHide(); closeView(); closeStory(); }
});
function flash(msg) {
  var f = $('flash'); f.textContent = msg; f.style.display = 'block';
  clearTimeout(flash.t); flash.t = setTimeout(function () { f.style.display = 'none'; }, 2200);
}
try { var zt = localStorage.getItem('AH_SIM_ZOOMTXT'); if (zt === '0') document.getElementById('zoomTxtChk').checked = false; } catch (e) {}
document.getElementById('zoomTxtChk').addEventListener('change', function () { localStorage.setItem('AH_SIM_ZOOMTXT', this.checked ? '1' : '0'); });
// ======================================================================
// 劇情
// ======================================================================
var STORY_SEEN = -1, STORY_IDX = -1;
var RES_KEYS = [['intro', '前言（劇本開始時顯示）'], ['r0', '無結局（所有調查員都撤退或被擊敗）'], ['r1', '結局 1'], ['r2', '結局 2'], ['r3', '結局 3']];
function storyAll() { try { return JSON.parse(localStorage.getItem('AH_STORY_TEXT') || '{}'); } catch (e) { return {}; } }
// 內建劇情摘要（依戰役手冊內容自行改寫的簡短中文摘要；使用者在「編輯劇本文字」貼上的全文優先）
var STORY_DEFAULT = {
  torch: {
    intro: '1925 年 9 月，阿卡姆。漫長悶熱的夏天接近尾聲，鎮上的人卻越來越暴躁。最近幾週有居民失蹤，屍體後來在樹林裡被發現，像是被野獸啃食過。警方說是野獸所為，你們卻覺得事情沒那麼簡單，於是聚集在隊長家中討論這些怪事。',
    r0: '你們勉強逃出了房子，客廳裡那位紅髮女子也跟著逃出，並堵住大門。她說只有你們能阻止地底的威脅蔓延到整座城市，要你們跟她走。你們跟著她往河岸城跑去。\n\n【戰役紀錄】你的房子仍在；食屍鬼祭司仍存活。隊長獲得「麗塔·錢德勒」（可加入牌組，不計入牌組張數）。每位調查員獲得經驗＝勝利區卡片的勝利 X 總和＋2。',
    r1: '你們同意讓紅髮女子放火燒掉房子。火勢迅速蔓延，你們在房子化為灰燼前逃了出來。她說要帶你們去了解地底的威脅，單獨行動必死無疑，合作才有機會。\n\n【戰役紀錄】你的房子已燒毀。隊長獲得「麗塔·錢德勒」（不計入牌組張數），並受到 1 點精神創傷。每位調查員獲得經驗＝勝利 X 總和＋2。',
    r2: '你們怕她擅自放火，把她趕出了家門，她警告你們犯下大錯。事後你們還是決定聽聽她的說法，但她顯然不太信任你們。\n\n【戰役紀錄】你的房子仍在。隊長獲得 1 經驗。每位調查員獲得經驗＝勝利 X 總和＋2。',
    r3: '你們想從走廊找出路，但灼熱的屏障依然擋住去路，湧入屋內的食屍鬼將你們團團圍住。\n\n【戰役紀錄】麗塔被迫另尋幫手；你的房子仍在；食屍鬼祭司仍存活。沒有撤退的調查員被殺死（人數不足以繼續戰役時，戰役失敗）。若隊長被殺，另選一位調查員獲得「麗塔·錢德勒」。'
  },
  arkham: {
    intro: '（若戰役紀錄有「麗塔被迫另尋幫手」）紅髮女子慌張地找上門，說她在河岸城附近困住了一批從地底冒出的怪物，但還有更多。\n（否則）在你家發生的那場災難後，紅髮女子向你們說明了一切。\n\n她自稱麗塔·錢德勒：那些怪物叫做食屍鬼，出沒在阿卡姆地底的墓穴與隧道，靠人類屍體為生；城裡有個邪教替牠們提供屍體，崇拜牠們古老的主人。最近牠們存放屍體的巢穴被毀，食屍鬼變得更活躍，教團也正策劃某件將在今晚午夜過後實現的事。教徒平時看起來像普通人，聚會時則戴著動物頭骨面具——在午夜前揭穿越多教徒越好。',
    r0: '（沒有達成結局：依結局 1 處理）\n\n你們從教徒身上問出了一些關於教團與其計畫的情報，只希望這樣就夠了。\n\n【戰役紀錄】在「審問過的邪教徒」下記錄勝利區中每個獨特的〔邪教徒〕敵人；在「逃走的邪教徒」下記錄仍在邪教徒牌堆或場上的每個獨特敵人（若還在密謀 1，也記下「假面獵手」）。若食屍鬼祭司在勝利區，劃掉「食屍鬼祭司仍存活」。每位調查員獲得經驗＝勝利 X 總和。',
    r1: '你們從教徒身上問出了一些關於教團與其計畫的情報，只希望這樣就夠了。\n\n【戰役紀錄】在「審問過的邪教徒」下記錄勝利區中每個獨特的〔邪教徒〕敵人；在「逃走的邪教徒」下記錄仍在邪教徒牌堆或場上的每個獨特敵人（若還在密謀 1，也記下「假面獵手」）。若食屍鬼祭司在勝利區，劃掉「食屍鬼祭司仍存活」。每位調查員獲得經驗＝勝利 X 總和。',
    r2: '午夜鐘聲響起，時間到了，教團的儀式即將開始。你們只能帶著目前掌握的情報離開。\n\n【戰役紀錄】記錄「審問過的邪教徒」與「逃走的邪教徒」（同結局 1，但不加記假面獵手）；記錄「已過午夜」。若食屍鬼祭司在勝利區，劃掉「食屍鬼祭司仍存活」。每位調查員獲得經驗＝勝利 X 總和。'
  },
  tentacles: {
    intro: '你們徹夜追查並審問教徒，得知他們崇拜一個名叫烏默爾多斯的異界存在。你們也證實了麗塔的說法——但還發現，當初闖入巢穴、引發今晚一切的正是麗塔本人。她似乎只說了足以把你們拉進來的部分，卻也確實在保護阿卡姆。\n\n教徒的日記記載，今晚將在阿卡姆南方的樹林深處舉行儀式，一旦完成就會開啟通道，讓他們的主人降臨。麗塔警告，若不阻止，烏默爾多斯的復仇將吞沒一切。你們動身前往樹林……',
    r0: '麗塔在恐懼中逃走了。烏默爾多斯的觸鬚蔓延整座城市四處搜尋她，從此潛伏在阿卡姆的每個陰暗角落。\n\n【戰役紀錄】阿卡姆屈服於烏默爾多斯可怕的復仇。所有存活的調查員被殺死，調查員失敗。',
    r1: '你們阻止了教團召喚他們的主人。阿卡姆至少暫時安全了，你們也抓到不少教徒，但幾乎沒有鎮民相信你們的遭遇。\n\n【戰役紀錄】召喚烏默爾多斯的儀式被破壞。每位調查員受到 2 點精神創傷。每位調查員獲得經驗＝勝利 X 總和＋5。調查員獲勝！',
    r2: '你們硬是重創了烏默爾多斯，把牠逼回原本的次元，附近的食屍鬼也逃回地底。陰謀雖被阻止，你們的身心也付出了代價，並對這世界更深處的恐怖感到渺小。\n\n【戰役紀錄】調查員擊退了烏默爾多斯。每位調查員受到 2 點身體創傷與 2 點精神創傷。每位調查員獲得經驗＝勝利 X 總和＋10。調查員獲勝！',
    r3: '你們把麗塔推向那團怪物作為獻祭。教徒宣稱烏默爾多斯只取有罪者與死者，於是放過了你們——但這份罪惡感將永遠糾纏著你們。\n\n【戰役紀錄】調查員將麗塔·錢德勒獻給了烏默爾多斯。每位調查員受到 2 點身體創傷與 2 點精神創傷，並從收藏中隨機加入一張〔瘋狂〕弱點到牌組。每位調查員獲得經驗＝勝利 X 總和。調查員存活了下來。'
  }
};
function storyText(scen) {
  var d = STORY_DEFAULT[scen] || {}, u = storyAll()[scen] || {}, o = {};
  Object.keys(d).forEach(function (k) { o[k] = d[k]; });
  Object.keys(u).forEach(function (k) { if (u[k]) o[k] = u[k]; });
  return o;
}
function pushStory(title, fl, tx, html) {
  if (!S.story) S.story = [];
  var h = html || '';
  if (!html) {
    if (fl) h += '<div class="stfl">' + AH.fmt(fl) + '</div>';
    if (tx) h += '<div class="cardtext sttx">' + AH.fmt(tx) + '</div>';
  }
  if (!h) return;
  S.story.push({ t: title, h: h, r: S.round });
}
function checkStory() {
  var n = (S.story || []).length;
  if (STORY_SEEN < 0) { STORY_SEEN = n; return; }
  if (n > STORY_SEEN) { STORY_SEEN = n; if ($('storyAuto').checked) openStory(n - 1); }
  else STORY_SEEN = n;
}
function openStory(i) {
  var a = S.story || [];
  STORY_IDX = i == null ? a.length - 1 : i;
  $('storyModal').style.display = 'block';
  renderStory();
}
function closeStory() { $('storyModal').style.display = 'none'; }
function renderStory() {
  var a = S.story || [], e = a[STORY_IDX];
  $('storyNav').innerHTML = '<button onclick="openStory(' + (STORY_IDX - 1) + ')"' + (STORY_IDX <= 0 ? ' disabled' : '') + '>‹ 上一段</button> ' +
    '<span>' + (a.length ? (STORY_IDX + 1) + ' / ' + a.length : '0 / 0') + '</span> ' +
    '<button onclick="openStory(' + (STORY_IDX + 1) + ')"' + (STORY_IDX >= a.length - 1 ? ' disabled' : '') + '>下一段 ›</button>';
  $('storyTitle').textContent = e ? e.t : '劇情';
  $('storyBody').innerHTML = e ? e.h : '<span style="color:#aaa">還沒有劇情。準備遊戲、推進密謀/場景時會記錄在這裡。</span>';
  var st = storyText(S.scen);
  $('storyRes').innerHTML = S.scen ? '結局：' + RES_KEYS.slice(1).filter(function (k) { return st[k[0]]; }).map(function (k) {
    return '<button onclick="showResolution(\'' + k[0] + '\')">' + k[1].replace(/（.*）/, '') + '</button>';
  }).join('') : '';
}
function showResolution(k) {
  var st = storyText(S.scen), label = RES_KEYS.filter(function (x) { return x[0] === k; })[0][1].replace(/（.*）/, '');
  if (!st[k]) { if (confirm('還沒有輸入「' + label + '」的文字，要現在編輯嗎？')) openStoryEdit(); return; }
  act('劇情：' + label, function () { pushStory(label, null, null, AH.esc(st[k]).replace(/\n/g, '<br>')); });
}
function openStoryEdit() {
  var scen = S.scen || Object.keys(SCEN)[0];
  $('seScen').innerHTML = Object.keys(SCEN).map(function (k) { return '<option value="' + k + '"' + (k === scen ? ' selected' : '') + '>' + SCEN[k].name + '</option>'; }).join('');
  fillStoryEdit();
  $('storyEdit').style.display = 'block';
}
function fillStoryEdit() {
  var sc = $('seScen').value, st = storyAll()[sc] || {}, df = STORY_DEFAULT[sc] || {};
  $('seFields').innerHTML = RES_KEYS.map(function (k) {
    return '<div style="margin:6px 0"><b>' + k[1] + '</b>' + (df[k[0]] ? ' <small style="color:#aaa">（空白＝使用內建摘要，灰字為摘要內容）</small>' : '') + '<br><textarea data-k="' + k[0] + '" placeholder="' + AH.esc(df[k[0]] || '') + '" style="width:100%;height:' + (k[0] === 'intro' ? 140 : 80) + 'px">' + AH.esc(st[k[0]] || '') + '</textarea></div>';
  }).join('');
}
function saveStoryEdit() {
  var all = storyAll(), o = {};
  document.querySelectorAll('#seFields textarea').forEach(function (t) { if (t.value.trim()) o[t.dataset.k] = t.value; });
  all[$('seScen').value] = o;
  localStorage.setItem('AH_STORY_TEXT', JSON.stringify(all));
  $('storyEdit').style.display = 'none'; flash('已儲存劇本文字'); if ($('storyModal').style.display === 'block') renderStory();
}
function exportStory() {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([JSON.stringify(storyAll(), null, 1)], { type: 'application/json' }));
  a.download = 'arkham_story_text.json'; a.click();
}
function importStory(inp) {
  var f = inp.files[0]; if (!f) return;
  f.text().then(function (t) {
    try { var o = JSON.parse(t), all = storyAll(); Object.keys(o).forEach(function (k) { all[k] = o[k]; }); localStorage.setItem('AH_STORY_TEXT', JSON.stringify(all)); fillStoryEdit(); flash('已匯入'); }
    catch (e) { alert('檔案格式錯誤'); }
  });
  inp.value = '';
}
try { if (localStorage.getItem('AH_STORY_AUTO') === '0') document.getElementById('storyAuto').checked = false; } catch (e) {}
document.getElementById('storyAuto').addEventListener('change', function () { localStorage.setItem('AH_STORY_AUTO', this.checked ? '1' : '0'); });

function setSeat(v) { SEAT = +v; localStorage.setItem('AH_SIM_SEAT', v); render(); }

// ======================================================================
// 連線（PeerJS）
// ======================================================================
var NET = { peer: null, conns: [], host: false };
function peerOpts() {
  var q = new URLSearchParams(location.search), o = { debug: 1 };
  if (q.get('peerhost')) { o.host = q.get('peerhost'); o.port = +(q.get('peerport') || 9000); o.path = q.get('peerpath') || '/'; o.secure = false; }
  return o;
}
function netStat(s) { $('netStat').textContent = s; }
function hostRoom() {
  if (typeof Peer === 'undefined') { alert('PeerJS 載入失敗（需要網路）'); return; }
  leaveRoom(true);
  var code = String(Math.floor(100000 + Math.random() * 900000));
  NET.host = true;
  NET.peer = new Peer('ahsim-' + code, peerOpts());
  NET.peer.on('open', function () { netStat('房主・房間代碼 ' + code + '（等待加入…）'); $('joinId').value = code; });
  NET.peer.on('connection', function (conn) { wireConn(conn); });
  NET.peer.on('error', function (err) { netStat('連線錯誤：' + err.type); });
}
function joinRoom() {
  if (typeof Peer === 'undefined') { alert('PeerJS 載入失敗（需要網路）'); return; }
  var code = $('joinId').value.trim(); if (!code) { alert('請輸入房間代碼'); return; }
  leaveRoom(true);
  NET.host = false;
  NET.peer = new Peer(peerOpts());
  NET.peer.on('open', function () { wireConn(NET.peer.connect('ahsim-' + code, { reliable: true })); netStat('連線中…'); });
  NET.peer.on('error', function (err) { netStat('連線錯誤：' + err.type); });
}
function wireConn(conn) {
  conn.on('open', function () {
    NET.conns.push(conn);
    netStat(NET.host ? '房主・房間代碼 ' + $('joinId').value + '・連線人數 ' + (NET.conns.length + 1) : '已加入房間 ' + $('joinId').value);
    if (NET.host) conn.send({ t: 'state', s: S });
  });
  conn.on('data', function (m) {
    if (!m || m.t !== 'state') return;
    UNDO.push(JSON.stringify(S)); if (UNDO.length > 60) UNDO.shift();
    S = m.s; save(); render();
    if (NET.host) NET.conns.forEach(function (c2) { if (c2 !== conn && c2.open) c2.send(m); });
  });
  conn.on('close', function () {
    NET.conns = NET.conns.filter(function (c2) { return c2 !== conn; });
    netStat(NET.host ? '房主・連線人數 ' + (NET.conns.length + 1) : '已離線');
  });
}
function broadcast() {
  NET.conns.forEach(function (c) { if (c.open) c.send({ t: 'state', s: S }); });
}
function leaveRoom(quiet) {
  NET.conns.forEach(function (c) { try { c.close(); } catch (e) {} });
  NET.conns = [];
  if (NET.peer) { try { NET.peer.destroy(); } catch (e) {} }
  NET.peer = null;
  if (!quiet) netStat('本機模式');
}

// ======================================================================
// 初始化
// ======================================================================
(function init() {
  if (!window.AH_PLAYER) { document.body.innerHTML = '<div style="padding:30px;color:#fff">找不到 js/card_data.js。請在 ARKHAM_LCG_deckeditor 資料夾內開啟 simulator.html。</div>'; return; }
  try { S = JSON.parse(localStorage.getItem(SAVE_KEY)); } catch (e) { S = null; }
  if (!S || S.v !== 1) S = blankState();
  SEAT = +(localStorage.getItem('AH_SIM_SEAT') || 0);
  if (SEAT >= Math.max(1, S.n)) SEAT = 0;
  var q = new URLSearchParams(location.search);
  if (q.get('room')) { $('joinId').value = q.get('room'); }
  render();
})();
