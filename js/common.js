// 共用：卡片索引、卡圖網址、文字圖示
var AH = (function () {
  var byCode = {};
  (window.AH_PLAYER || []).forEach(function (c) { c.player = true; byCode[c.c] = c; });
  (window.AH_ENCOUNTER || []).forEach(function (c) { c.player = false; byCode[c.c] = c; });

  var FACTIONS = { guardian: '守衛者', seeker: '探求者', rogue: '流浪者', mystic: '潛修者', survivor: '求生者', neutral: '中立', mythos: '神話' };
  var FACTION_COLOR = { guardian: '#2b80c5', seeker: '#ec8426', rogue: '#107116', mystic: '#4331b9', survivor: '#cc3038', neutral: '#606060', mythos: '#3a3a3a' };
  var TYPES = { investigator: '調查員', asset: '支援', event: '事件', skill: '技能', treachery: '詭計', enemy: '敵人',
    location: '地點', agenda: '密謀', act: '場景', scenario: '劇本參考卡', story: '故事' };
  var SUBTYPES = { weakness: '弱點', basicweakness: '基礎弱點' };
  var SKILLS = ['意志', '智力', '戰力', '敏捷', '萬能'];
  var SKILL_KEYS = ['willpower', 'intellect', 'combat', 'agility', 'wild'];
  var HORIZ = { investigator: 1, agenda: 1, act: 1 };

  var ICON = {
    action: ['➜', 'ic-act', '行動'], reaction: ['↺', 'ic-react', '反應'], free: ['⚡', 'ic-free', '快速'], fast: ['⚡', 'ic-free', '快速'],
    willpower: ['意', 'ic-wil', '意志'], intellect: ['智', 'ic-int', '智力'], combat: ['戰', 'ic-com', '戰力'], agility: ['敏', 'ic-agi', '敏捷'], wild: ['?', 'ic-wild', '萬能'],
    skull: ['骷', 'ic-skull', '骷髏'], cultist: ['教', 'ic-cult', '邪教徒'], tablet: ['板', 'ic-tab', '石板'], elder_thing: ['古', 'ic-eth', '古神'],
    auto_fail: ['✖', 'ic-fail', '自動失敗'], elder_sign: ['★', 'ic-es', '遠古印記'], per_investigator: ['人', 'ic-per', '每位調查員'],
    guardian: ['守', 'ic-fac guardian', '守衛者'], seeker: ['探', 'ic-fac seeker', '探求者'], rogue: ['流', 'ic-fac rogue', '流浪者'],
    mystic: ['潛', 'ic-fac mystic', '潛修者'], survivor: ['求', 'ic-fac survivor', '求生者'], bless: ['祝', 'ic-es', '祝福'], curse: ['咒', 'ic-fail', '詛咒']
  };

  function esc(s) { return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;'); }

  function icon(k) {
    var i = ICON[k];
    if (!i) return '[' + esc(k) + ']';
    return '<span class="ic ' + i[1] + '" title="' + i[2] + '">' + i[0] + '</span>';
  }

  // 卡片文字 → HTML（保留 <b><i>，轉換 [icon]、[[特性]]）
  function fmt(t) {
    if (!t) return '';
    var s = esc(t);
    s = s.replace(/&lt;(\/?)(b|i|em|strong|cite|u)&gt;/g, '<$1$2>');
    s = s.replace(/\[\[([^\]]+)\]\]/g, '<b><i>$1</i></b>');
    s = s.replace(/\[([a-z_]+)\]/g, function (m, k) { return icon(k); });
    return s.replace(/\n/g, '<br>');
  }

  function img(code, back) { return 'https://arkhamdb.com/bundles/cards/' + code + (back ? 'b' : '') + '.png'; }
  function get(code) { return byCode[code]; }
  function horiz(c, face) {
    if (!c) return false;
    return !!HORIZ[c.t];
  }
  function title(c) { return c ? c.n + (c.s ? '：' + c.s : '') : ''; }
  function isWeak(c) { return c && (c.st === 'weakness' || c.st === 'basicweakness'); }

  return { byCode: byCode, get: get, img: img, fmt: fmt, icon: icon, esc: esc, horiz: horiz, title: title, isWeak: isWeak,
    FACTIONS: FACTIONS, FACTION_COLOR: FACTION_COLOR, TYPES: TYPES, SUBTYPES: SUBTYPES, SKILLS: SKILLS, SKILL_KEYS: SKILL_KEYS, ICON: ICON };
})();

// localStorage 牌組
var AHDecks = {
  KEY: 'AHDeckList',
  all: function () { try { return JSON.parse(localStorage.getItem(this.KEY) || '{}'); } catch (e) { return {}; } },
  save: function (o) { localStorage.setItem(this.KEY, JSON.stringify(o)); },
  // deck: {inv:'01501', cards:{code:n}}
  toCode: function (d) {
    var parts = ['inv:' + d.inv];
    Object.keys(d.cards).sort().forEach(function (c) { if (d.cards[c] > 0) parts.push(c + 'x' + d.cards[c]); });
    return parts.join(';');
  },
  fromCode: function (s) {
    s = String(s || '').trim();
    var d = { inv: '', cards: {} };
    // 也接受 "2x 卡號" 或 "卡號 x2" 的多行格式
    s.split(/[;\n\r,]+/).forEach(function (p) {
      p = p.trim(); if (!p) return;
      var m;
      if ((m = p.match(/^inv\s*:\s*(\d{5})$/i))) { d.inv = m[1]; return; }
      if ((m = p.match(/^(\d{5}[ab]?)\s*x\s*(\d+)$/i))) { d.cards[m[1]] = (d.cards[m[1]] || 0) + (+m[2]); return; }
      if ((m = p.match(/^(\d+)\s*x\s*(\d{5}[ab]?)$/i))) { d.cards[m[2]] = (d.cards[m[2]] || 0) + (+m[1]); return; }
      if ((m = p.match(/^(\d{5})$/))) {
        var c = AH.get(m[1]);
        if (c && c.t === 'investigator' && !d.inv) d.inv = m[1]; else d.cards[m[1]] = (d.cards[m[1]] || 0) + 1;
      }
    });
    // 原版核心 (01xxx) 卡號換成 Revised Core 卡號
    var b2r = {};
    AH_PLAYER.forEach(function (c) { b2r[c.b] = c.c; });
    var cards = {};
    Object.keys(d.cards).forEach(function (c) {
      var rc = AH.get(c) && AH.get(c).player ? c : b2r[c];
      if (rc) cards[rc] = (cards[rc] || 0) + d.cards[c];
    });
    if (!AH.get(d.inv) && b2r[d.inv]) d.inv = b2r[d.inv];
    d.cards = cards;
    return d;
  }
};

// ---- ArkhamDB 匯入 ----
// 接受：牌組網址（arkhamdb.com/decklist/view/123、/deck/view/123）、純數字（視為已發表的 decklist）、d123（視為分享的 deck）
AHDecks.isArkhamDBRef = function (s) {
  s = String(s || '').trim();
  return /arkhamdb\.com\/(decklist|deck)\//i.test(s) || /^\d{1,8}$/.test(s) || /^d\d{1,8}$/i.test(s);
};
AHDecks.parseArkhamDBRef = function (s) {
  s = String(s || '').trim(); var m;
  if ((m = s.match(/arkhamdb\.com\/decklist\/(?:view\/)?(\d+)/i))) return { kind: 'decklist', id: m[1] };
  if ((m = s.match(/arkhamdb\.com\/deck\/(?:view\/|export\/\w+\/)?(\d+)/i))) return { kind: 'deck', id: m[1] };
  if ((m = s.match(/^d(\d+)$/i))) return { kind: 'deck', id: m[1] };
  if ((m = s.match(/^(\d+)$/))) return { kind: 'decklist', id: m[1] };
  return null;
};
// 回傳 Promise<{deck:{inv,cards}, name, missing:[{code,name,n}], randomWeakness:bool}>
AHDecks.fetchArkhamDB = function (ref) {
  var r = typeof ref === 'string' ? AHDecks.parseArkhamDBRef(ref) : ref;
  if (!r) return Promise.reject(new Error('看不懂的 ArkhamDB 網址或編號'));
  var url = 'https://arkhamdb.com/api/public/' + r.kind + '/' + r.id + '.json';
  return fetch(url).then(function (res) {
    if (!res.ok) throw new Error(res.status === 404 ? '找不到這副牌組（編號錯誤，或是未公開分享的私人牌組）' : 'ArkhamDB 回應 ' + res.status);
    return res.json();
  }, function () {
    throw new Error(r.kind === 'deck' ? '讀不到這副牌組（私人牌組需在 ArkhamDB 設定為公開分享，或網路無法連到 ArkhamDB）' : '讀不到這副牌組（網路無法連到 ArkhamDB，或編號不存在；未發表的牌組請貼完整 /deck/view/ 網址）');
  }).then(function (j) {
    var b2r = {};
    AH_PLAYER.forEach(function (c) { b2r[c.b] = c.c; b2r[c.c] = c.c; });
    var inv = b2r[j.investigator_code];
    if (!inv) throw new Error('調查員「' + (j.investigator_name || j.investigator_code) + '」不在 Revised Core 裡');
    var cards = {}, missing = [], rw = false;
    Object.keys(j.slots || {}).forEach(function (code) {
      var n = j.slots[code];
      if (code === '01000') { rw = true; return; }
      var rc = b2r[code];
      if (rc) cards[rc] = (cards[rc] || 0) + n; else missing.push({ code: code, n: n, name: code });
    });
    var d = { inv: inv, cards: cards };
    var iv = AH.get(inv);
    (iv.sig || []).forEach(function (sg) { delete d.cards[sg]; });
    var res = { deck: d, name: j.name || ('ArkhamDB ' + r.id), missing: missing, randomWeakness: rw };
    if (!missing.length) return res;
    return Promise.all(missing.map(function (m) {
      return fetch('https://zh.arkhamdb.com/api/public/card/' + m.code + '.json').then(function (x) { return x.json(); })
        .then(function (c) { m.name = c.name + (c.xp ? ' (' + c.xp + ')' : ''); }, function () {});
    })).then(function () { return res; });
  });
};
AHDecks.addRandomWeakness = function (d) {
  var pool = [];
  AH_PLAYER.forEach(function (c) {
    if (c.st !== 'basicweakness') return;
    for (var i = (d.cards[c.c] || 0); i < (c.q || 1); i++) pool.push(c.c);
  });
  if (!pool.length) return null;
  var code = pool[Math.floor(Math.random() * pool.length)];
  d.cards[code] = (d.cards[code] || 0) + 1;
  return code;
};

// 規則書（Revised Core Set Learn to Play）的 5 副起始牌組；出處：ArkhamDB decklist 50512~50516
var AH_PRESETS = [
  {"name":"規則書起始牌組｜羅蘭·班克斯","deck":{"inv":"01501","cards":{"01516":1,"01517":1,"01518":1,"01519":1,"01520":1,"01521":1,"01522":1,"01523":1,"01524":1,"01525":1,"01530":1,"01531":1,"01532":1,"01533":1,"01534":1,"01535":1,"01536":1,"01537":1,"01538":1,"01539":1,"01586":2,"01587":2,"01588":2,"01589":2,"01592":2,"01602":1}}},
  {"name":"規則書起始牌組｜黛西·沃克","deck":{"inv":"01502","cards":{"01530":1,"01531":1,"01532":1,"01533":1,"01534":1,"01535":1,"01536":1,"01537":1,"01538":1,"01539":1,"01558":1,"01559":1,"01560":1,"01561":1,"01562":1,"01563":1,"01564":1,"01565":1,"01566":1,"01567":1,"01586":2,"01587":2,"01588":2,"01590":2,"01592":2,"01597":1}}},
  {"name":"規則書起始牌組｜\"倒霉蛋\"奧圖爾","deck":{"inv":"01503","cards":{"01516":1,"01517":1,"01518":1,"01519":1,"01520":1,"01521":1,"01522":1,"01523":1,"01524":1,"01525":1,"01544":1,"01545":1,"01546":1,"01547":1,"01548":1,"01549":1,"01550":1,"01551":1,"01552":1,"01553":1,"01586":2,"01587":2,"01588":2,"01589":2,"01591":2,"01601":1}}},
  {"name":"規則書起始牌組｜艾格尼絲·貝克","deck":{"inv":"01504","cards":{"01558":1,"01559":1,"01560":1,"01561":1,"01562":1,"01563":1,"01564":1,"01565":1,"01566":1,"01567":1,"01572":1,"01573":1,"01574":1,"01575":1,"01576":1,"01577":1,"01578":1,"01579":1,"01580":1,"01581":1,"01586":2,"01587":2,"01588":2,"01590":2,"01593":2,"01598":1}}},
  {"name":"規則書起始牌組｜溫蒂·亞當斯","deck":{"inv":"01505","cards":{"01544":1,"01545":1,"01546":1,"01547":1,"01548":1,"01549":1,"01550":1,"01551":1,"01552":1,"01553":1,"01572":1,"01573":1,"01574":1,"01575":1,"01576":1,"01577":1,"01578":1,"01579":1,"01580":1,"01581":1,"01586":2,"01587":2,"01588":2,"01591":2,"01593":2,"01596":1}}}
];
