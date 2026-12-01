// 詭鎮奇談 卡牌版 Deck Builder
var deck = { inv: '', cards: {} };
var INVS = AH_PLAYER.filter(function (c) { return c.t === 'investigator'; });
var PLAYABLE = AH_PLAYER.filter(function (c) { return c.t !== 'investigator'; });

function $(id) { return document.getElementById(id); }
function inv() { return AH.get(deck.inv); }
function lv(c) { return c.xp || 0; }
function isSig(c) { return !!c.res; }

function legal(c, iv) {
  if (!iv || c.t === 'investigator') return false;
  if (c.res) return c.res === iv.c;
  if (c.st === 'basicweakness') return true;
  if (c.st === 'weakness') return false;
  return (iv.opt || []).some(function (o) {
    var fs = o.faction || [];
    var okF = fs.indexOf(c.f) >= 0 || (c.f2 && fs.indexOf(c.f2) >= 0);
    var l = o.level || { min: 0, max: 5 };
    return okF && lv(c) >= l.min && lv(c) <= l.max;
  });
}

function titleCount(c) {
  var n = 0;
  Object.keys(deck.cards).forEach(function (k) { var x = AH.get(k); if (x && x.e === c.e) n += deck.cards[k]; });
  return n;
}

function addCard(code, silent) {
  var c = AH.get(code), iv = inv();
  if (!c || !c.player) return;
  if (c.t === 'investigator') { setInv(code); return; }
  if (!iv) { if (!silent) alert('請先選擇調查員'); return; }
  if (c.res && c.res !== iv.c) { if (!silent) alert('這是其他調查員的專屬卡'); return; }
  if (isSig(c)) return; // 專屬卡自動加入
  var lim = c.lim || 2;
  if (titleCount(c) >= lim) { if (!silent) flash('同名卡最多 ' + lim + ' 張'); return; }
  deck.cards[code] = (deck.cards[code] || 0) + 1;
  render();
}
function removeCard(code) {
  var c = AH.get(code);
  if (c && isSig(c)) return;
  if (!deck.cards[code]) return;
  if (--deck.cards[code] <= 0) delete deck.cards[code];
  render();
}
function addRandomWeakness() {
  if (!inv()) { alert('請先選擇調查員'); return; }
  var pool = [];
  PLAYABLE.forEach(function (c) {
    if (c.st !== 'basicweakness') return;
    var left = (c.q || 1) - (deck.cards[c.c] || 0);
    for (var i = 0; i < left; i++) pool.push(c.c);
  });
  if (!pool.length) return;
  var code = pool[Math.floor(Math.random() * pool.length)];
  deck.cards[code] = (deck.cards[code] || 0) + 1;
  render();
  flash('加入隨機基礎弱點：' + AH.get(code).n);
}
function setInv(code) {
  if (deck.inv === code) return;
  deck.inv = code;
  // 移除其他調查員的專屬卡
  Object.keys(deck.cards).forEach(function (k) { var c = AH.get(k); if (c.res && c.res !== code) delete deck.cards[k]; });
  render(); search();
}
function clearDeck() { if (confirm('清空牌組（保留調查員）？')) { deck.cards = {}; render(); } }
function newDeck() { deck = { inv: '', cards: {} }; $('deckName').value = 'New Deck'; $('deckList').value = ''; render(); search(); }

function fullList() {
  // 包含專屬卡的完整牌組 {code:n}
  var all = {}, iv = inv();
  Object.keys(deck.cards).forEach(function (k) { all[k] = deck.cards[k]; });
  if (iv) (iv.sig || []).forEach(function (s) { all[s] = Math.max(all[s] || 0, 1); });
  return all;
}

function render() {
  var iv = inv();
  // investigator picker
  $('invPick').innerHTML = INVS.map(function (c) {
    return '<img src="' + AH.img(c.c) + '" data-code="' + c.c + '" class="' + (c.c === deck.inv ? 'sel' : '') + '" title="' + AH.esc(c.n) + '">';
  }).join('');
  $('invName').textContent = iv ? AH.title(iv) + '（' + AH.FACTIONS[iv.f] + '）' : '（點下方圖片選擇）';
  $('invRule').innerHTML = iv ? '<span class="cardtext">' + AH.fmt(iv.bt) + '</span>' : '';
  var all = fullList(), groups = { asset: [], event: [], skill: [], weak: [] };
  var cnt = 0, xp = 0, problems = [];
  Object.keys(all).forEach(function (k) {
    var c = AH.get(k); if (!c) return;
    var g = AH.isWeak(c) ? 'weak' : (groups[c.t] ? c.t : 'asset');
    if (c.res && !AH.isWeak(c)) g = c.t;
    groups[g].push(c);
    if (!AH.isWeak(c) && !isSig(c)) { cnt += all[k]; xp += lv(c) * all[k]; }
    if (iv && !legal(c, iv)) problems.push(c.n + ' 不符合構築規則');
  });
  var need = iv ? iv.deck_size || 30 : 30;
  var bw = 0; Object.keys(all).forEach(function (k) { if (AH.get(k).st === 'basicweakness') bw += all[k]; });
  if (iv && bw < 1) problems.push('需要 1 張隨機基礎弱點');
  if (iv && cnt !== need) problems.push('牌組張數需為 ' + need + ' 張（不含專屬卡與弱點），目前 ' + cnt + ' 張');
  $('deckCount').textContent = cnt + ' / ' + need;
  $('deckCount').className = 'cnt ' + (cnt === need ? 'ok' : 'ng');
  $('stats').textContent = '經驗值合計 ' + xp;
  var names = { asset: '支援', event: '事件', skill: '技能', weak: '弱點' };
  function grp(g) {
    var arr = groups[g].sort(sorter(1)), n = 0;
    arr.forEach(function (c) { n += all[c.c]; });
    if (!arr.length) return '';
    return '<div class="dgroup"><b>' + names[g] + '（' + n + '）</b>' + arr.map(function (c) {
      var bad = iv && !legal(c, iv);
      return '<div class="drow" data-code="' + c.c + '"><span class="q">' + all[c.c] + '×</span>' +
        '<span class="fc" style="background:' + AH.FACTION_COLOR[c.f] + '"></span>' +
        '<span>' + AH.esc(c.n) + '</span>' + (lv(c) ? '<span class="lv">(' + lv(c) + ')</span>' : '') +
        (c.cost != null ? '<span class="lv">費' + c.cost + '</span>' : '') +
        (isSig(c) ? '<span class="sig">專屬</span>' : '') + (bad ? '<span class="bad">✖</span>' : '') + '</div>';
    }).join('') + '</div>';
  }
  $('colA').innerHTML = grp('asset');
  $('colB').innerHTML = grp('event') + grp('skill') + grp('weak');
  $('problems').innerHTML = problems.map(AH.esc).join('<br>');
  // 結果中的張數徽章
  document.querySelectorAll('#results .rc').forEach(function (el) {
    var q = all[el.dataset.code] || 0, b = el.querySelector('.qb');
    b.textContent = q; b.style.display = q ? '' : 'none';
  });
  try { localStorage.setItem('AH_DE_CUR', JSON.stringify({ deck: deck, name: $('deckName').value })); } catch (e) {}
}

function sorter(mode) {
  var fo = ['guardian', 'seeker', 'rogue', 'mystic', 'survivor', 'neutral'], to = ['investigator', 'asset', 'event', 'skill', 'treachery', 'enemy'];
  return function (a, b) {
    var r = 0;
    if (mode === 1) r = fo.indexOf(a.f) - fo.indexOf(b.f) || (a.cost || 0) - (b.cost || 0);
    if (mode === 2) r = to.indexOf(a.t) - to.indexOf(b.t) || (a.cost || 0) - (b.cost || 0);
    if (mode === 3) r = lv(a) - lv(b) || (a.cost || 0) - (b.cost || 0);
    return r || (a.c < b.c ? -1 : 1);
  };
}

function search() {
  var fs = [].map.call(document.querySelectorAll('.ff:checked'), function (e) { return e.value; });
  var ts = [].map.call(document.querySelectorAll('.ft:checked'), function (e) { return e.value; });
  var ls = [].map.call(document.querySelectorAll('.fl:checked'), function (e) { return +e.value; });
  var only = $('onlyLegal').checked, iv = inv();
  var kws = $('kw').value.trim().toLowerCase().split(/\s+/).filter(Boolean);
  var list = AH_PLAYER.filter(function (c) {
    var tk = AH.isWeak(c) ? 'weak' : c.t;
    if (ts.indexOf(tk) < 0) return false;
    if (fs.indexOf(c.f) < 0 && !(c.f2 && fs.indexOf(c.f2) >= 0)) return false;
    if (c.t !== 'investigator' && !AH.isWeak(c) && ls.indexOf(lv(c)) < 0) return false;
    if (only && iv && c.t !== 'investigator' && !legal(c, iv)) return false;
    if (only && iv && c.st === 'weakness' && c.res !== iv.c) return false;
    if (kws.length) {
      var hay = [c.n, c.e, c.s, c.tx, c.tr, c.c, c.b, c.sl].join(' ').toLowerCase();
      if (!kws.every(function (k) { return hay.indexOf(k) >= 0; })) return false;
    }
    return true;
  }).sort(sorter(+$('sort').value));
  $('total').textContent = 'Total: ' + list.length;
  $('results').innerHTML = list.map(function (c) {
    var il = iv && c.t !== 'investigator' && !legal(c, iv);
    return '<div class="rc' + (il ? ' illegal' : '') + '" data-code="' + c.c + '"><img loading="lazy" src="' + AH.img(c.c) + '">' +
      '<div class="nm">' + AH.esc(c.n) + (lv(c) ? ' (' + lv(c) + ')' : '') + '</div><span class="qb" style="display:none">0</span></div>';
  }).join('');
  render();
}

// ---- preview ----
function infoHTML(c) {
  var h = '<div style="font-size:16px;font-weight:bold">' + (c.u ? '✦' : '') + AH.esc(c.n) + (c.xp ? ' (' + c.xp + ')' : '') + '</div>';
  if (c.s) h += '<div style="color:#777">' + AH.esc(c.s) + '</div>';
  h += '<div style="color:#777">' + AH.esc(c.e) + '・' + c.c + '</div>';
  var meta = [(AH.FACTIONS[c.f] || '') + (c.f2 ? '/' + AH.FACTIONS[c.f2] : ''), AH.TYPES[c.t] + (c.st ? '・' + AH.SUBTYPES[c.st] : '')];
  if (c.cost != null) meta.push('費用 ' + c.cost);
  if (c.sl) meta.push('槽位 ' + c.sl);
  h += '<div>' + meta.join('｜') + '</div>';
  if (c.tr) h += '<div><b><i>' + AH.esc(c.tr) + '</i></b></div>';
  if (c.sk) {
    var icons = [];
    if (c.t === 'investigator') icons = c.sk.slice(0, 4).map(function (v, i) { return AH.SKILLS[i] + ' ' + v; });
    else c.sk.forEach(function (v, i) { for (var k = 0; k < v; k++) icons.push(AH.icon(AH.SKILL_KEYS[i])); });
    h += '<div>' + (c.t === 'investigator' ? icons.join('　') : '投入圖示 ' + icons.join('')) + '</div>';
  }
  if (c.hp || c.sn) h += '<div>' + (c.hp ? '生命 ' + c.hp + '　' : '') + (c.sn ? '神智 ' + c.sn : '') + '</div>';
  if (c.fight != null) h += '<div>戰鬥 ' + c.fight + '　生命 ' + (c.hp || '-') + '　躲避 ' + c.evade + '　傷害 ' + (c.dmg || 0) + '　恐懼 ' + (c.hor || 0) + '</div>';
  if (c.tx) h += '<div class="cardtext" style="margin-top:6px;border-top:1px solid #ccc;padding-top:6px">' + AH.fmt(c.tx) + '</div>';
  if (c.fl) h += '<div class="flv">' + AH.fmt(c.fl) + '</div>';
  if (c.bt && c.t !== 'investigator') h += '<div class="cardtext" style="margin-top:6px;border-top:1px dashed #ccc;padding-top:6px">' + AH.fmt(c.bt) + '</div>';
  if (c.t === 'investigator' && c.bt) h += '<div class="cardtext" style="margin-top:6px;border-top:1px dashed #ccc;padding-top:6px">' + AH.fmt(c.bt) + '</div>';
  return h;
}
function showPreview(code, ev) {
  var c = AH.get(code); if (!c) return;
  var p = $('preview');
  $('pvImg').src = AH.img(code);
  $('pvImg').className = AH.horiz(c) ? 'h' : '';
  $('pvInfo').innerHTML = infoHTML(c);
  p.style.display = 'block';
  var x = ev.clientX + 20, y = ev.clientY - 100;
  if (x + 660 > innerWidth) x = ev.clientX - 670;
  if (x < 0) x = 4;
  y = Math.max(4, Math.min(y, innerHeight - p.offsetHeight - 6));
  p.style.left = x + 'px'; p.style.top = y + 'px';
}
function hidePreview() { $('preview').style.display = 'none'; }

// ---- saved decks ----
function refreshList() {
  var all = AHDecks.all(), sel = $('deckList'), cur = sel.value;
  sel.innerHTML = '<option value="">--Select Deck--</option>' + Object.keys(all).map(function (k) {
    return '<option value="' + AH.esc(k) + '">' + AH.esc(k) + '</option>';
  }).join('') + '<optgroup label="規則書起始牌組">' + AH_PRESETS.map(function (pr, i) {
    return '<option value="preset:' + i + '">' + AH.esc(pr.name) + '</option>';
  }).join('') + '</optgroup>';
  sel.value = cur;
}
function saveDeck() {
  var name = $('deckName').value.trim();
  if (!name) { alert('請輸入牌組名稱'); return; }
  if (!deck.inv) { alert('請先選擇調查員'); return; }
  var all = AHDecks.all();
  if (all[name] && $('deckList').value !== name && !confirm('「' + name + '」已存在，要覆蓋嗎？')) return;
  all[name] = JSON.parse(JSON.stringify(deck));
  AHDecks.save(all); refreshList(); $('deckList').value = name; flash('已儲存');
}
function loadDeck(name) {
  if (!name) return;
  var pm = /^preset:(\d+)$/.exec(name), d = pm ? AH_PRESETS[+pm[1]].deck : AHDecks.all()[name]; if (!d) return;
  deck = JSON.parse(JSON.stringify(d)); $('deckName').value = pm ? AH_PRESETS[+pm[1]].name : name; render(); search();
}
function deleteDeck() {
  var name = $('deckList').value; if (!name) return;
  if (/^preset:/.test(name)) { flash('規則書起始牌組不能刪除'); return; }
  if (!confirm('刪除「' + name + '」？')) return;
  var all = AHDecks.all(); delete all[name]; AHDecks.save(all); refreshList();
}
function openCode() { $('codeText').value = deck.inv ? AHDecks.toCode(deck) : ''; $('codeMsg').textContent = ''; $('codeModal').style.display = 'block'; }
function copyCode() { navigator.clipboard.writeText($('codeText').value); $('codeMsg').textContent = '已複製'; }
function loadCode() {
  if (AHDecks.isArkhamDBRef($('codeText').value) && !/inv:/i.test($('codeText').value)) { $('codeModal').style.display = 'none'; openAdb(); $('adbUrl').value = $('codeText').value.trim(); importAdb(); return; }
  var d = AHDecks.fromCode($('codeText').value);
  if (!AH.get(d.inv)) { $('codeMsg').textContent = '找不到調查員（inv:卡號）'; return; }
  var iv = AH.get(d.inv);
  (iv.sig || []).forEach(function (s) { delete d.cards[s]; });
  deck = d; render(); search(); $('codeModal').style.display = 'none';
}
function downloadCode() {
  var a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([AHDecks.toCode(deck)], { type: 'text/plain' }));
  a.download = ($('deckName').value || 'deck') + '.txt'; a.click();
}
function openAdb() { $('adbMsg').innerHTML = ''; $('adbModal').style.display = 'block'; $('adbUrl').focus(); }
function importAdb() {
  var v = $('adbUrl').value.trim();
  if (!AHDecks.parseArkhamDBRef(v)) { $('adbMsg').innerHTML = '<span style="color:#c62828">請貼上 ArkhamDB 牌組網址或編號</span>'; return; }
  $('adbMsg').textContent = '讀取中…';
  AHDecks.fetchArkhamDB(v).then(function (r) {
    deck = r.deck;
    var wk = r.randomWeakness ? AHDecks.addRandomWeakness(deck) : null;
    $('deckName').value = r.name; $('deckList').value = '';
    render(); search();
    var h = '<span style="color:#2e7d32">已匯入「' + AH.esc(r.name) + '」（' + AH.esc(AH.get(deck.inv).n) + '）。確認後按 💾 Save 存到 Deck List。</span>';
    if (wk) h += '<br>牌組含「隨機基礎弱點」→ 已隨機加入：' + AH.esc(AH.get(wk).n);
    if (r.missing.length) h += '<br><span style="color:#c62828">Revised Core 沒有、未加入的卡：</span><br>' + r.missing.map(function (m) { return m.n + '× ' + AH.esc(m.name) + '（' + m.code + '）'; }).join('<br>');
    $('adbMsg').innerHTML = h;
  }, function (e) { $('adbMsg').innerHTML = '<span style="color:#c62828">' + AH.esc(e.message) + '</span>'; });
}
function toggleDark() {
  document.body.classList.toggle('dark-mode');
  localStorage.setItem('ah_dark_mode', document.body.classList.contains('dark-mode') ? '1' : '0');
}
var flashT;
function flash(msg) {
  var el = $('flash');
  if (!el) { el = document.createElement('div'); el.id = 'flash'; el.style.cssText = 'position:fixed;left:50%;top:12px;transform:translateX(-50%);background:#333;color:#fff;padding:8px 16px;border-radius:8px;z-index:200'; document.body.appendChild(el); }
  el.textContent = msg; el.style.display = 'block'; clearTimeout(flashT); flashT = setTimeout(function () { el.style.display = 'none'; }, 1800);
}

// ---- events ----
document.addEventListener('mouseover', function (e) {
  var t = e.target.closest('[data-code]');
  if (t) showPreview(t.dataset.code, e); else hidePreview();
});
document.addEventListener('mousemove', function (e) {
  var t = e.target.closest('[data-code]');
  if (t && $('preview').style.display === 'block') showPreview(t.dataset.code, e);
});
$('results').addEventListener('click', function (e) { var t = e.target.closest('.rc'); if (t) addCard(t.dataset.code); });
$('results').addEventListener('contextmenu', function (e) { var t = e.target.closest('.rc'); if (t) { e.preventDefault(); removeCard(t.dataset.code); } });
$('invPick').addEventListener('click', function (e) { var t = e.target.closest('[data-code]'); if (t) setInv(t.dataset.code); });
['colA', 'colB'].forEach(function (id) {
  $(id).addEventListener('click', function (e) { var t = e.target.closest('.drow'); if (t) removeCard(t.dataset.code); });
  $(id).addEventListener('contextmenu', function (e) { var t = e.target.closest('.drow'); if (t) { e.preventDefault(); addCard(t.dataset.code); } });
});
document.querySelectorAll('#filters input[type=checkbox], #sort').forEach(function (el) { el.addEventListener('change', search); });
$('kw').addEventListener('input', search);

refreshList();
try { var cur = JSON.parse(localStorage.getItem('AH_DE_CUR')); if (cur && cur.deck) { deck = cur.deck; $('deckName').value = cur.name || 'New Deck'; } } catch (e) {}
search();
