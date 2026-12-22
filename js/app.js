/* LVUPBC Locker Room v1 — prototype app (100% client-side, localStorage v1) */
(function () {
  'use strict';

  var STORAGE_KEY = 'lvupbc_locker_v1';
  var S = null;                 // persisted state
  var pendingSel = null;        // unsaved review-item picks in 우리팀 tab
  var adminPreview = null;      // item id being previewed while admin drawer is open
  var modalType = null;         // 'pin' | 'add' | 'admin' | 'face' | 'bench' | 'edit' | 'del' | 'delpin' | 'confirm-reset'
  var editCtx = null;
  var popId = null;
  var gearOrig = {};            // in-memory original uploads (not persisted)
  var fileHandler = null;       // current hidden-file consumer
  var uidN = 0;

  // face studio working vars
  var facePhoto = null;         // { img, name }
  var faceEdit = { z: 1, tx: 0, ty: 0 };
  var faceDrag = null;

  var AVATAR_DATA = {};         // dataURL cache for card export
  var IMG_CACHE = {};

  // ───────────────────────── helpers ─────────────────────────
  function $(id) { return document.getElementById(id); }
  function esc(s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }
  function r1(n) { return Math.round(n * 10) / 10; }
  function r2(n) { return Math.round(n * 100) / 100; }
  function clone(o) { return JSON.parse(JSON.stringify(o)); }
  function pad2(n) { return String(n).padStart(2, '0'); }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast');
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2200);
  }

  function copyText(text) {
    if (navigator.clipboard && window.isSecureContext) {
      return navigator.clipboard.writeText(text).then(function () { return true; }).catch(function () { return fallbackCopy(text); });
    }
    return Promise.resolve(fallbackCopy(text));
  }
  function fallbackCopy(text) {
    var ta = document.createElement('textarea');
    ta.value = text; ta.setAttribute('readonly', '');
    ta.style.position = 'fixed'; ta.style.left = '-9999px'; ta.style.opacity = '0';
    document.body.appendChild(ta); ta.select();
    var ok = false;
    try { ok = document.execCommand('copy'); } catch (e) { ok = false; }
    ta.remove();
    return ok;
  }

  function loadImg(src) {
    return new Promise(function (resolve, reject) {
      if (IMG_CACHE[src]) { resolve(IMG_CACHE[src]); return; }
      var img = new Image();
      img.onload = function () { IMG_CACHE[src] = img; resolve(img); };
      img.onerror = function () { reject(new Error('image load failed: ' + src)); };
      img.src = src;
    });
  }
  function fetchDataURL(url) {
    if (AVATAR_DATA[url]) return Promise.resolve(AVATAR_DATA[url]);
    return fetch(url).then(function (r) { return r.blob(); }).then(function (b) {
      return new Promise(function (res, rej) {
        var fr = new FileReader();
        fr.onload = function () { AVATAR_DATA[url] = fr.result; res(fr.result); };
        fr.onerror = rej;
        fr.readAsDataURL(b);
      });
    });
  }

  // ───────────────────────── state ─────────────────────────
  function defaultActive() {
    var m = {}; LV.ITEMS.forEach(function (it) { m[it.id] = true; }); return m;
  }
  function defaultSelected() {
    // 아바타에 실제로 입혀진(적용된) 비교 품목 — 처음에는 클린 유니폼 상태(아무것도 적용 안 함)
    var m = {}; LV.ITEMS.forEach(function (it) { if (it.group !== 'owned') m[it.id] = false; }); return m;
  }

  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    var st = clone(LV.DEFAULTS);
    Object.keys(raw).forEach(function (k) { if (k !== 'active' && k !== 'selected') st[k] = raw[k]; });

    if (!Array.isArray(st.players) || !st.players.length) st.players = clone(LV.DEFAULTS.players);
    st.players = st.players.filter(function (p) { return p && typeof p === 'object'; }).map(function (p, i) {
      return { id: String(p.id || ('p' + (i + 1))), name: String(p.name || '선수'), number: String(p.number == null ? (i + 1) : p.number), face: p.face || null };
    });
    if (!st.players.length) st.players = clone(LV.DEFAULTS.players);
    if (!st.players.some(function (p) { return p.id === st.activePlayer; })) st.activePlayer = st.players[0].id;
    if (st.bg !== 'blue' && st.bg !== 'wood') st.bg = 'blue';
    if (st.view !== 'front' && st.view !== 'back') st.view = 'front';
    if (!LV.TABS.some(function (t) { return t.id === st.tab; })) st.tab = 's1';
    if (!/^\d{4}$/.test(String(st.adminPin || ''))) st.adminPin = '0000';
    if (!Array.isArray(st.votes) || st.votes.length !== 4) st.votes = [0, 0, 0, 0];
    st.votes = st.votes.map(function (n) { return Math.max(0, parseInt(n, 10) || 0); });
    if (typeof st.myVote !== 'number' || st.myVote < 0 || st.myVote > 3) st.myVote = null;
    if (!Array.isArray(st.board)) st.board = [];
    st.board = st.board.filter(function (c) { return c && typeof c.text === 'string'; });
    st.gear = (raw.gear && typeof raw.gear === 'object') ? raw.gear : {};
    Object.keys(st.gear).forEach(function (id) {
      var g = st.gear[id];
      if (!g || typeof g.img !== 'string' || !g.img) { delete st.gear[id]; return; }
      g.scale = (typeof g.scale === 'number' && g.scale > 0) ? g.scale : 1;
      g.ox = typeof g.ox === 'number' ? g.ox : 0;
      g.oy = typeof g.oy === 'number' ? g.oy : 0;
      g.iw = g.iw || 1; g.ih = g.ih || 1;
    });

    st.active = Object.assign(defaultActive(), (raw.active && typeof raw.active === 'object') ? raw.active : {});
    st.selected = Object.assign(defaultSelected(), (raw.selected && typeof raw.selected === 'object') ? raw.selected : {});
    st.reviewed = !!raw.reviewed;   // false = 우리팀 목록은 전부 ON(기본)이지만 아직 아바타에는 적용 전
    return st;
  }

  var saveWarned = false;
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); }
    catch (e) {
      if (!saveWarned) { saveWarned = true; toast('기기 저장 공간이 부족해요. 이미지를 줄이거나 정리해 주세요.'); }
    }
  }
  function currentPlayer() {
    for (var i = 0; i < S.players.length; i++) if (S.players[i].id === S.activePlayer) return S.players[i];
    S.activePlayer = S.players[0].id; return S.players[0];
  }

  // ───────────────────────── background & screens ─────────────────────────
  function applyBg() {
    document.body.classList.toggle('bg-blue', S.bg === 'blue');
    document.body.classList.toggle('bg-wood', S.bg === 'wood');
    document.querySelectorAll('[data-bgset]').forEach(function (b) { b.classList.toggle('on', b.dataset.bgset === S.bg); });
  }
  function setBg(bg) {
    if (S.bg === bg) return;
    S.bg = bg; save(); applyBg();
  }
  function showScreen(name) {
    ['intro', 'squad', 'personal'].forEach(function (n) {
      $('scr-' + n).classList.toggle('active', n === name);
    });
    document.body.dataset.screen = name;
    if (name === 'personal') requestAnimationFrame(fitStage);
  }

  // ───────────────────────── avatar SVG ─────────────────────────
  var NUM_FONT = "'Arial Black', Impact, 'Noto Sans CJK KR', 'Malgun Gothic', sans-serif";
  var KFONT = "'Noto Sans CJK KR', 'Noto Sans KR', 'Malgun Gothic', sans-serif";

  function numberSVG(view, num) {
    var s = String(num == null ? '' : num);
    if (view === 'front') {
      var fs = s.length >= 3 ? 44 : 58;
      var tl = s.length === 1 ? 38 : (s.length === 2 ? 68 : 92);
      var y = s.length >= 3 ? 646 : 651;
      return '<g data-num="front"><text x="452" y="' + y + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" font-family="' + NUM_FONT + '" fill="#12306e" textLength="' + tl + '" lengthAdjust="spacingAndGlyphs" paint-order="stroke" stroke="#ffffff" stroke-width="6" stroke-linejoin="round">' + esc(s) + '</text></g>';
    }
    var fsB = s.length >= 3 ? 112 : 150;
    var tlB = s.length === 1 ? 104 : (s.length === 2 ? 168 : 174);
    var yB = 540 + fsB * 0.36;
    return '<g data-num="back"><text x="512" y="' + r1(yB) + '" text-anchor="middle" font-size="' + fsB + '" font-weight="900" font-family="' + NUM_FONT + '" fill="#12306e" textLength="' + tlB + '" lengthAdjust="spacingAndGlyphs" paint-order="stroke" stroke="#ffffff" stroke-width="10" stroke-linejoin="round">' + esc(s) + '</text></g>';
  }

  function backpackBody() {
    return '<rect x="352" y="432" width="320" height="356" rx="72" fill="#1c49c2" stroke="#0c2352" stroke-width="5"/>' +
      '<path d="M464 438 Q512 398 560 438" fill="none" stroke="#0c2352" stroke-width="16" stroke-linecap="round"/>' +
      '<path d="M418 524 Q512 472 606 524" fill="none" stroke="#163ca6" stroke-width="10" stroke-linecap="round"/>';
  }
  function backpackBackView() {
    return backpackBody() +
      '<rect x="428" y="596" width="168" height="150" rx="28" fill="#163ca6" stroke="#0c2352" stroke-width="4"/>' +
      '<line x1="428" y1="596" x2="596" y2="596" stroke="#0c2352" stroke-width="6"/>' +
      '<circle cx="512" cy="566" r="12" fill="#eaf4ff"/>';
  }

  function builtinGear(id, view) {
    switch (id) {
      case 'basic6':
        return '<g class="g-badge"><rect x="664" y="292" width="200" height="54" rx="27" fill="#12306e" opacity=".93"/>' +
          '<text x="764" y="328" text-anchor="middle" font-size="26" font-weight="900" fill="#ffffff" font-family="' + KFONT + '">기본 6종</text></g>';

      case 'pullover':
        return '<path d="M394 494 Q404 458 456 450 L568 450 Q620 458 630 494 L644 712 Q644 736 620 736 L404 736 Q380 736 380 712 Z" fill="#e9f3ff" fill-opacity=".95" stroke="#1f5be0" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M448 452 Q512 492 576 452" fill="none" stroke="#1f5be0" stroke-width="5"/>' +
          '<path d="M432 690 Q512 678 592 690" fill="none" stroke="#b9d4fb" stroke-width="6" stroke-linecap="round"/>';

      case 'jacket':
        return '<path d="M392 468 L320 486 Q290 520 282 610 L238 844 Q234 880 264 890 L298 898 Q324 900 330 868 L368 646 Z" fill="#163a9a" stroke="#0b2257" stroke-width="4" stroke-linejoin="round"/>' +
          '<path d="M632 468 L704 486 Q734 520 742 610 L786 844 Q790 880 760 890 L726 898 Q700 900 694 868 L656 646 Z" fill="#163a9a" stroke="#0b2257" stroke-width="4" stroke-linejoin="round"/>' +
          '<path d="M242 862 L326 880" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M782 862 L698 880" stroke="#ffffff" stroke-width="10" stroke-linecap="round"/>' +
          '<path d="M396 466 Q512 448 628 466 L642 706 Q644 734 616 736 L408 736 Q380 734 382 706 Z" fill="#1c4fc8" stroke="#0b2257" stroke-width="5" stroke-linejoin="round"/>' +
          '<line x1="512" y1="474" x2="512" y2="734" stroke="#0b2257" stroke-width="6"/>' +
          '<path d="M452 460 Q512 492 572 460" fill="none" stroke="#0b2257" stroke-width="6"/>';

      case 'summer':
        return '<path d="M442 390 Q512 372 582 390 L590 446 Q512 468 434 446 Z" fill="#7db8ff" stroke="#1f5be0" stroke-width="5" stroke-linejoin="round"/>' +
          '<path d="M446 420 Q512 438 578 420" fill="none" stroke="#eaf4ff" stroke-width="7" stroke-linecap="round"/>' +
          '<rect x="220" y="836" width="80" height="28" rx="14" fill="#7db8ff" stroke="#1f5be0" stroke-width="4" transform="rotate(10 260 850)"/>' +
          '<rect x="724" y="836" width="80" height="28" rx="14" fill="#7db8ff" stroke="#1f5be0" stroke-width="4" transform="rotate(-10 764 850)"/>';

      case 'backpack':
        if (view === 'front') {
          return '<path d="M436 470 Q406 560 400 694" fill="none" stroke="#0c2352" stroke-width="22" stroke-linecap="round"/>' +
            '<path d="M588 470 Q618 560 624 694" fill="none" stroke="#0c2352" stroke-width="22" stroke-linecap="round"/>';
        }
        return backpackBackView();

      case 'batglove':
        return '<path d="M214 880 Q214 856 244 854 L272 856 Q290 860 290 886 L288 940 Q286 962 262 962 L240 962 Q220 960 218 938 Z" fill="#1f5be0" stroke="#0c2352" stroke-width="4"/>' +
          '<path d="M810 880 Q810 856 780 854 L752 856 Q734 860 734 886 L736 940 Q738 962 762 962 L784 962 Q804 960 806 938 Z" fill="#1f5be0" stroke="#0c2352" stroke-width="4"/>' +
          '<rect x="222" y="898" width="62" height="12" rx="6" fill="#ffffff"/>' +
          '<rect x="740" y="898" width="62" height="12" rx="6" fill="#ffffff"/>';

      case 'shoes':
        return '<path d="M316 1420 Q322 1388 366 1386 Q420 1388 432 1418 L436 1462 Q436 1471 426 1471 L326 1471 Q314 1471 314 1458 Z" fill="#14306e" stroke="#0c2352" stroke-width="4"/>' +
          '<path d="M588 1420 Q594 1388 638 1386 Q692 1388 704 1418 L708 1462 Q708 1471 698 1471 L598 1471 Q586 1471 586 1458 Z" fill="#14306e" stroke="#0c2352" stroke-width="4"/>' +
          '<path d="M330 1438 L424 1438" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>' +
          '<path d="M600 1438 L694 1438" stroke="#ffffff" stroke-width="7" stroke-linecap="round"/>';

      case 'glove':
        return '<path d="M206 918 Q196 870 238 854 Q284 846 298 884 Q306 912 288 940 Q268 966 238 962 Q212 958 206 918 Z" fill="#b5672d" stroke="#7c3f12" stroke-width="5"/>' +
          '<path d="M228 880 Q252 902 246 946" fill="none" stroke="#7c3f12" stroke-width="5"/>' +
          '<path d="M250 866 Q272 888 268 934" fill="none" stroke="#7c3f12" stroke-width="4" opacity=".7"/>';

      case 'bat':
        return '<g transform="rotate(9 800 905)">' +
          '<rect x="789" y="596" width="40" height="344" rx="20" fill="#d9a45b" stroke="#a4682a" stroke-width="4"/>' +
          '<rect x="801" y="934" width="16" height="120" rx="8" fill="#d9a45b" stroke="#a4682a" stroke-width="4"/>' +
          '<rect x="789" y="1046" width="40" height="18" rx="9" fill="#a4682a"/>' +
          '<rect x="799" y="612" width="8" height="300" rx="4" fill="#f0c98a" opacity=".7"/>' +
          '</g>';
    }
    return '';
  }

  var GEAR_ORDER = ['tracksuit', 'turtleneck', 'belt', 'socks', 'hat', 'top', 'pants', 'pullover', 'jacket', 'summer', 'shoes', 'backpack', 'glove', 'bat', 'batglove', 'basic6'];

  function gearItemSVG(id, view, item) {
    var g = S.gear[id];
    if (g && g.img) {
      var w = item.w * (g.scale || 1);
      var h = w * ((g.ih || 1) / (g.iw || 1));
      var x = item.ax + (g.ox || 0) - w / 2;
      var y = item.ay + (g.oy || 0) - h / 2;
      return '<g data-gear="' + id + '" class="gear-custom"><image href="' + g.img + '" x="' + r2(x) + '" y="' + r2(y) + '" width="' + r2(w) + '" height="' + r2(h) + '" preserveAspectRatio="xMidYMid meet"/></g>';
    }
    var b = builtinGear(id, view);
    return b ? '<g data-gear="' + id + '">' + b + '</g>' : '';
  }

  function stageHTML(player, view, gearSet, opts) {
    opts = opts || {};
    var uid = 'u' + (++uidN);
    var backPart = '';
    if (view === 'front' && gearSet.backpack) {
      var gb = S.gear.backpack;
      if (!(gb && gb.img)) backPart = '<g data-gear="backpack-back">' + backpackBody() + '</g>';
    }
    var gears = '';
    GEAR_ORDER.forEach(function (id) {
      if (!gearSet[id]) return;
      var it = LV.byId(id); if (!it) return;
      gears += gearItemSVG(id, view, it);
    });
    var face = (view === 'front' && player.face && !opts.noFace)
      ? '<image class="face-img" data-face="1" href="' + player.face + '" x="434.5" y="201.5" width="155" height="155" preserveAspectRatio="xMidYMid slice" clip-path="url(#fc-' + uid + ')"/>'
      : '';
    var num = opts.noNumber ? '' : numberSVG(view, player.number);
    var label = '#' + player.number + ' ' + player.name + ' ' + (view === 'front' ? '앞면' : '뒷면') + ' 아바타';
    return '<svg class="stage-svg" data-uid="' + uid + '" data-view="' + view + '" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" role="img" aria-label="' + esc(label) + '">' +
      '<defs><clipPath id="fc-' + uid + '"><circle cx="512" cy="279" r="77.5"/></clipPath></defs>' +
      backPart +
      '<image class="av-base" href="assets/avatar-' + view + '.png" x="0" y="0" width="1024" height="1536"/>' +
      '<g class="gear-layer">' + gears + '</g>' +
      num + face +
      '</svg>';
  }

  function equippedSet() {
    var set = {};
    LV.ITEMS.forEach(function (it) {
      if (S.active[it.id] === false) return;
      if (it.group === 'owned') {
        if (S.gear[it.id] && S.gear[it.id].img) set[it.id] = true;
      } else if (S.reviewed && S.selected[it.id]) {
        set[it.id] = true;
      }
    });
    if (adminPreview) set[adminPreview] = true;
    return set;
  }

  // ───────────────────────── squad locker ─────────────────────────
  function renderSquad() {
    var html = '';
    S.players.forEach(function (p) {
      html += '<button type="button" class="locker-card' + (popId === p.id ? ' pop' : '') + '" data-player="' + esc(p.id) + '" aria-label="' + esc('#' + p.number + ' ' + p.name + ' 라커룸 열기') + '">' +
        '<div class="mini">' + stageHTML(p, 'front', {}, {}) + '</div>' +
        '<div class="meta"><span class="num">#' + esc(p.number) + '</span><span class="nm">' + esc(p.name) + '</span></div>' +
        '</button>';
    });
    html += '<button type="button" class="locker-card add" data-add="1"><span class="plus">+</span><b>선수 추가</b></button>';
    html += '<button type="button" class="locker-card empty" data-add="1"><span class="plus-ghost">+</span><span>빈 라커</span></button>';
    html += '<button type="button" class="locker-card empty" data-add="1"><span class="plus-ghost">+</span><span>빈 라커</span></button>';
    $('squadGrid').innerHTML = html;
    popId = null;
  }

  function openPlayer(id) {
    var found = S.players.some(function (p) { return p.id === id; });
    if (!found) return;
    S.activePlayer = id; S.view = 'front'; pendingSel = null;
    save();
    showScreen('personal');
    renderPersonal();
  }

  // ───────────────────────── personal locker room ─────────────────────────
  function renderPersonal() {
    var p = currentPlayer();
    $('pBadge').innerHTML = '<span class="pn">#' + esc(p.number) + '</span><span class="pname">' + esc(p.name) + '</span>';
    updateFlipUI();
    updateStage();
    renderTabs();
    renderTab();
    fitStage();
  }

  function updateFlipUI() {
    document.querySelectorAll('#btnFlip .fv').forEach(function (el) {
      el.classList.toggle('on', el.dataset.view === S.view);
    });
  }

  function updateStage() {
    var p = currentPlayer();
    $('stage').innerHTML = stageHTML(p, S.view, equippedSet(), {});
    var hint = $('faceHint');
    var showHint = (S.view === 'front' && !p.face);
    hint.classList.toggle('show', showHint);
    fitStage();
  }

  function fitStage() {
    if (!$('scr-personal').classList.contains('active')) return;
    var wrap = $('stageWrap'), st = $('stage');
    if (!wrap || !st || !wrap.clientWidth) return;
    var cs = getComputedStyle(wrap);
    var W = wrap.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
    var H = wrap.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
    if (W <= 0 || H <= 0) return;
    var h = Math.max(150, Math.min(H, W * 1.5));
    st.style.height = h + 'px';
    var hint = $('faceHint');
    var r = st.getBoundingClientRect(), wr = wrap.getBoundingClientRect();
    hint.style.left = (r.left - wr.left + r.width * 0.5) + 'px';
    hint.style.top = (r.top - wr.top + r.height * (279 / 1536)) + 'px';
  }

  function renderTabs() {
    var html = '';
    LV.TABS.forEach(function (t) {
      var on = S.tab === t.id;
      html += '<button type="button" class="tab' + (on ? ' on' : '') + '" role="tab" aria-selected="' + on + '" data-tab="' + t.id + '"><b>' + esc(t.label) + '</b><span>' + esc(t.sub) + '</span></button>';
    });
    $('tabs').innerHTML = html;
  }

  function setTab(id) {
    if (S.tab === id) return;
    pendingSel = null;
    S.tab = id; save();
    renderTabs(); renderTab();
    $('tabBody').scrollTop = 0;
  }

  function renderTab() {
    var tab = LV.TABS.find(function (t) { return t.id === S.tab; }) || LV.TABS[0];
    if (tab.tier === 'our') renderOurTab();
    else if (tab.tier === 'vote') renderVoteTab();
    else renderTierTab(tab);
    $('tabBody').scrollTop = 0;
  }

  // ── tier tabs (실속팀 / 표준팀 / 엘리트팀)
  function renderTierTab(tab) {
    var m = LV.TIER_META[tab.tier];
    var teamT = LV.sum('team', tab.tier), persT = LV.sum('personal', tab.tier), all = teamT + persT;
    var html = '<div class="sumcard">' +
      '<div class="sumhead"><span class="tag">' + esc(m.name) + '</span><span class="basis">' + esc(m.basis) + '</span></div>' +
      '<div class="sumtot"><span>전체</span><b data-sum="all">' + LV.fmt(all) + '</b></div>' +
      '<div class="sumrows">' +
        '<div><span>단체 공통</span><b data-sum="team">' + LV.fmt(teamT) + '</b></div>' +
        '<div><span>개인 장비</span><b data-sum="personal">' + LV.fmt(persT) + '</b></div>' +
      '</div>' +
      '<p class="sumcap">' + esc(m.caption) + '</p>' +
      '</div>';

    html += '<div class="sechead">단체 공통 비교 품목 <span>7항목 · 탭해서 시세 보기</span></div>';
    LV.itemsByGroup('team').forEach(function (it) {
      html += itemRowHTML(it, tab.tier);
    });
    html += '<div class="sechead">개인 자유 장비 <span>분리 표기 · 2항목</span></div>';
    LV.itemsByGroup('personal').forEach(function (it) {
      html += itemRowHTML(it, tab.tier);
    });
    html += '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>';
    $('tabBody').innerHTML = html;
  }
  function itemRowHTML(it, tier) {
    return '<button type="button" class="itemrow" data-bench="' + it.id + '">' +
      '<span class="iname">' + esc(it.name) + '</span>' +
      '<span class="iprice">' + LV.fmt(it[tier]) + '</span>' +
      '<span class="chev" aria-hidden="true">›</span></button>';
  }

  // ── our team tab (우리팀 LVUPBC)
  function appliedSel(id) {
    return S.reviewed && !!S.selected[id];
  }
  function getPending() {
    if (!pendingSel) {
      pendingSel = {};
      LV.ITEMS.forEach(function (it) {
        if (it.group === 'owned') return;
        if (S.active[it.id] === false) { pendingSel[it.id] = false; return; }
        // 처음(아직 적용 전)에는 모든 품목이 ON — 관리자 설정으로 끈 품목만 빠짐
        pendingSel[it.id] = S.reviewed ? !!S.selected[it.id] : true;
      });
    }
    return pendingSel;
  }
  function ourTotals(pending) {
    var t = { count: 0, avg: 0, low: 0, high: 0 };
    LV.ITEMS.forEach(function (it) {
      if (it.group === 'owned' || S.active[it.id] === false || !pending[it.id]) return;
      t.count++; t.avg += it.avg; t.low += it.low; t.high += it.high;
    });
    return t;
  }
  function pickRowHTML(it, on) {
    return '<div class="pickrow' + (on ? ' on' : '') + '" data-item="' + it.id + '">' +
      '<button type="button" class="pick" data-pick="' + it.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="check" aria-hidden="true">✓</span>' +
        '<span class="piname">' + esc(it.name) + '</span>' +
        '<span class="piprice">평균 ' + LV.fmt(it.avg) + '</span>' +
      '</button>' +
      '<button type="button" class="infobtn" data-info="' + it.id + '" aria-label="' + esc(it.name + ' 최저·평균·최고 시세 보기') + '">i</button>' +
      '</div>';
  }

  function renderOurTab() {
    var pending = getPending();
    var t = ourTotals(pending);
    var ownedActive = LV.itemsByGroup('owned').filter(function (it) { return S.active[it.id] !== false; });
    var teamActive = LV.itemsByGroup('team').filter(function (it) { return S.active[it.id] !== false; });
    var persActive = LV.itemsByGroup('personal').filter(function (it) { return S.active[it.id] !== false; });

    var html = '<div class="ourtop">' +
      '<div class="olt"><span>선택 <b id="ourCount">' + t.count + '</b>종 · 평균가 기준</span><b class="amt" id="ourTotal">' + LV.fmt(t.avg) + '</b></div>' +
      '<div class="orange">최저 <span id="ourLow">' + LV.fmt(t.low) + '</span><br>최고 <span id="ourHigh">' + LV.fmt(t.high) + '</span></div>' +
      '</div>';

    html += '<div class="ownedbox"><div class="sechead">이미 보유 ' + ownedActive.length + '종 · LVUPBC 기본 체크</div><div class="chips">';
    ownedActive.forEach(function (it) {
      html += '<span class="chip"><span class="ck">✓</span>' + esc(it.name) + '</span>';
    });
    html += '</div></div>';

    html += '<div class="sechead">단체 공통 비교 품목 <span>탭해서 고르기</span></div>';
    if (!teamActive.length) html += '<p class="empty-note">관리자 설정으로 숨긴 품목이에요.</p>';
    teamActive.forEach(function (it) { html += pickRowHTML(it, !!pending[it.id]); });

    html += '<div class="sechead">개인 자유 장비 <span>분리 표기</span></div>';
    if (!persActive.length) html += '<p class="empty-note">관리자 설정으로 숨긴 품목이에요.</p>';
    persActive.forEach(function (it) { html += pickRowHTML(it, !!pending[it.id]); });

    html += '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>';

    html += '<div class="applybar">' +
      '<div class="lt"><span id="pendInfo">변경 없음</span><b>고른 장비를 아바타에 입혀요</b></div>' +
      '<button type="button" class="btn primary" id="btnApply">적용</button>' +
      '</div>';

    $('tabBody').innerHTML = html;
    updateOurLive();
  }

  function updateOurLive() {
    var pending = getPending();
    var t = ourTotals(pending);
    var compare = LV.ITEMS.filter(function (it) { return it.group !== 'owned' && S.active[it.id] !== false; });
    var changes = compare.filter(function (it) { return !!pending[it.id] !== appliedSel(it.id); }).length;

    document.querySelectorAll('#tabBody .pickrow').forEach(function (row) {
      var on = !!pending[row.dataset.item];
      row.classList.toggle('on', on);
      var b = row.querySelector('.pick');
      if (b) b.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    var setT = function (id, v) { var el = $(id); if (el) el.textContent = v; };
    setT('ourCount', String(t.count));
    setT('ourTotal', LV.fmt(t.avg));
    setT('ourLow', LV.fmt(t.low));
    setT('ourHigh', LV.fmt(t.high));
    setT('pendInfo', changes ? ('변경 ' + changes + '건') : '변경 없음');
    var btn = $('btnApply');
    if (btn) btn.disabled = (changes === 0);
  }

  function togglePick(id) {
    var it = LV.byId(id); if (!it || it.group === 'owned') return;
    if (S.active[id] === false) return;
    var pending = getPending();
    pending[id] = !pending[id];
    updateOurLive();
  }

  function applyPicks() {
    var pending = getPending();
    var compare = LV.ITEMS.filter(function (it) { return it.group !== 'owned'; });
    var activeCompare = compare.filter(function (it) { return S.active[it.id] !== false; });
    var before = activeCompare.filter(function (it) { return !!pending[it.id] !== appliedSel(it.id); }).length;
    if (!before) { toast('바뀐 내용이 없어요'); return; }
    compare.forEach(function (it) {
      S.selected[it.id] = (S.active[it.id] !== false) && !!pending[it.id];
    });
    S.reviewed = true;
    pendingSel = null;
    save();
    updateStage();
    updateOurLive();
    toast('아바타에 적용했어요!');
  }

  // ── benchmark modal
  function openBenchmark(id) {
    var it = LV.byId(id); if (!it || it.group === 'owned') return;
    var curTab = LV.TABS.find(function (t) { return t.id === S.tab; });
    var curTier = curTab ? curTab.tier : null;
    var rows = [['low', '최저'], ['avg', '평균'], ['high', '최고']].map(function (r) {
      var key = r[0], val = it[key], pct = Math.max(8, Math.round(val / it.high * 100));
      var cur = curTier === key ? ' cur' : '';
      return '<div class="bm-row' + cur + '">' +
        '<span class="bl">' + r[1] + (cur ? ' · 현재' : '') + '</span>' +
        '<span class="bm-bar"><i style="width:' + pct + '%"></i></span>' +
        '<span class="bamt">' + LV.fmt(val) + '</span></div>';
    }).join('');
    var grp = LV.GROUPS[it.group];
    openModal(
      '<div class="sheet-head"><h3>시세 참고 카드</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="bm-item">' + esc(it.name) + '</p>' +
      '<p class="bm-sub">' + esc(grp.title) + (grp.sub ? ' · ' + esc(grp.sub) : '') + '</p>' +
      '<div class="bm-rows">' + rows + '</div>' +
      '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>닫기</button></div>',
      { center: true, type: 'bench' }
    );
  }

  // ── vote tab & anonymous board
  function voteOptionsHTML() {
    var total = S.votes.reduce(function (a, b) { return a + b; }, 0);
    var html = '';
    LV.VOTE_OPTIONS.forEach(function (txt, i) {
      var c = S.votes[i];
      var pct = total ? Math.round(c / total * 100) : 0;
      var mine = S.myVote === i;
      html += '<button type="button" class="vopt' + (mine ? ' mine' : '') + '" data-vote="' + i + '" aria-pressed="' + mine + '">' +
        '<span class="fill" style="width:' + (total ? (c / total * 100) : 0) + '%"></span>' +
        '<span class="vin">' +
          '<span class="vtext">' + (i + 1) + '. ' + esc(txt) + (mine ? '<span class="minebadge">내 선택</span>' : '') + '</span>' +
          '<span class="vmeta"><span class="vcnt">' + c + '표</span><span class="vpct">' + pct + '%</span></span>' +
        '</span></button>';
    });
    html += '<div class="vote-tools"><span class="who" id="voteWho">총 ' + total + '명 참여</span>' +
      '<button type="button" class="btn soft small" id="btnCopyVote">📋 집계만 복사</button></div>';
    return html;
  }

  function renderVoteTab() {
    var html = '<p class="vote-note">' + esc(LV.COPY.voteNote) + '</p>' +
      '<p class="vote-q">새 단체 장비, 학부모님 생각은?</p>' +
      '<div id="voteBlock">' + voteOptionsHTML() + '</div>' +
      '<div class="sechead">한 줄 의견 <span>익명 · 자유롭게</span></div>' +
      '<div class="board-form">' +
        '<div class="row">' +
          '<input class="f-nick" id="bNick" maxlength="12" placeholder="닉네임 (선택)" aria-label="닉네임 (선택)" autocomplete="off">' +
          '<input class="f-pin" id="bPin" inputmode="numeric" maxlength="4" placeholder="PIN 4자리(선택)" aria-label="수정용 PIN 4자리 (선택)" autocomplete="off">' +
        '</div>' +
        '<div class="row">' +
          '<textarea id="bText" maxlength="90" placeholder="한 줄 의견을 남겨 주세요 (90자)" aria-label="한 줄 의견"></textarea>' +
          '<button type="button" class="btn primary f-send" id="bSend">등록</button>' +
        '</div>' +
      '</div>' +
      '<div id="boardList"></div>';
    $('tabBody').innerHTML = html;
    renderBoardList();
  }

  function refreshVoteBlock() {
    var box = $('voteBlock');
    if (box) box.innerHTML = voteOptionsHTML();
  }

  function castVote(i) {
    if (i < 0 || i > 3) return;
    if (S.myVote === i) { toast('이미 선택한 항목이에요'); return; }
    if (S.myVote !== null && S.votes[S.myVote] > 0) S.votes[S.myVote]--;
    S.votes[i]++; S.myVote = i;
    save(); refreshVoteBlock();
    toast('익명으로 집계됐어요');
  }

  function voteSummaryText() {
    var total = S.votes.reduce(function (a, b) { return a + b; }, 0);
    var lines = ['[LVUPBC 학부모 익명 투표 집계]', '참여 ' + total + '명'];
    LV.VOTE_OPTIONS.forEach(function (t, i) {
      var c = S.votes[i];
      var pct = total ? Math.round(c / total * 100) : 0;
      lines.push((i + 1) + '. ' + t + ' — ' + c + '표 (' + pct + '%)');
    });
    lines.push('※ 익명 집계 · 개인 식별 정보 없음');
    return lines.join('\n');
  }
  function copyVoteSummary() {
    copyText(voteSummaryText()).then(function (ok) { toast(ok ? '집계를 복사했어요' : '복사할 수 없어요'); });
  }

  function fmtTime(ts) {
    var d = new Date(ts); var diff = Date.now() - ts;
    if (diff < 60000) return '방금 전';
    if (diff < 3600000) return Math.floor(diff / 60000) + '분 전';
    var today = new Date();
    if (d.toDateString() === today.toDateString()) return pad2(d.getHours()) + ':' + pad2(d.getMinutes());
    return (d.getMonth() + 1) + '/' + d.getDate() + ' ' + pad2(d.getHours()) + ':' + pad2(d.getMinutes());
  }

  function renderBoardList() {
    var box = $('boardList'); if (!box) return;
    if (!S.board.length) {
      box.innerHTML = '<p class="empty-note">아직 남긴 의견이 없어요. 첫 한 줄을 남겨 보세요!</p>';
      return;
    }
    var html = '';
    S.board.forEach(function (c) {
      html += '<div class="cmt" data-cmt="' + esc(c.id) + '">' +
        '<div class="ch"><span class="nick">' + esc(c.nick || '익명 학부모') + '</span>' +
        '<span class="time">' + esc(fmtTime(c.ts)) + '</span>' + (c.edited ? '<span class="edited">· 수정됨</span>' : '') + '</div>' +
        '<p class="ctext" data-ctext="' + esc(c.id) + '">' + esc(c.text) + '</p>' +
        '<div class="cact"><button type="button" class="linkbtn" data-edit="' + esc(c.id) + '">수정</button>' +
        '<button type="button" class="linkbtn" data-del="' + esc(c.id) + '">삭제</button></div>' +
        '</div>';
    });
    box.innerHTML = html;
  }

  function addComment() {
    var textEl = $('bText'), nickEl = $('bNick'), pinEl = $('bPin');
    if (!textEl) return;
    var text = textEl.value.trim();
    var nick = nickEl.value.trim() || '익명 학부모';
    var pin = pinEl.value.trim();
    if (!text) { toast('의견을 입력해 주세요'); textEl.focus(); return; }
    if (pin && !/^\d{4}$/.test(pin)) { toast('PIN은 숫자 4자리로 입력해 주세요'); pinEl.focus(); return; }
    S.board.unshift({
      id: 'c' + Date.now().toString(36) + Math.floor(Math.random() * 1e4).toString(36),
      nick: nick, text: text, pin: pin || null, ts: Date.now(), edited: false
    });
    save();
    textEl.value = ''; pinEl.value = '';
    renderBoardList();
    toast('등록했어요');
  }

  function findCmt(id) { return S.board.find(function (c) { return c.id === id; }); }

  function startEditComment(id) {
    var c = findCmt(id); if (!c) return;
    if (c.pin) { editCtx = { id: id, mode: 'verify-edit' }; openPinAsk(c, '수정'); }
    else { editCtx = { id: id, mode: 'edit' }; openEditModal(c); }
  }
  function startDeleteComment(id) {
    var c = findCmt(id); if (!c) return;
    if (c.pin) { editCtx = { id: id, mode: 'verify-del' }; openPinAsk(c, '삭제'); }
    else { editCtx = { id: id, mode: 'delete' }; openDeleteConfirm(c); }
  }
  function openPinAsk(c, purpose) {
    openModal(
      '<div class="sheet-head"><h3>PIN 확인</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">이 의견을 ' + esc(purpose) + '하려면 등록할 때 정한 PIN 4자리를 입력해 주세요.</p>' +
      '<input class="pin-input" id="cPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN 4자리" autocomplete="off">' +
      '<p class="err" id="cPinErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="cPinOk">확인</button></div>',
      { center: true, type: 'delpin' }
    );
    var el = $('cPin'); if (el) el.focus();
  }
  function verifyCommentPin() {
    var c = editCtx && findCmt(editCtx.id);
    var el = $('cPin'), err = $('cPinErr');
    if (!c || !el) return;
    var v = el.value.trim();
    if (v !== String(c.pin)) {
      if (err) err.textContent = 'PIN이 맞지 않아요.';
      return;
    }
    if (editCtx.mode === 'verify-del') { editCtx.mode = 'delete'; openDeleteConfirm(c); }
    else { editCtx.mode = 'edit'; openEditModal(c); }
  }
  function openEditModal(c) {
    openModal(
      '<div class="sheet-head"><h3>의견 수정</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="field"><label for="eText">한 줄 의견</label><textarea id="eText" maxlength="90" style="height:72px;border:1.5px solid #dbe6f7;border-radius:11px;padding:9px 11px;font-size:14px;width:100%">' + esc(c.text) + '</textarea></div>' +
      '<p class="err" id="eErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="eSave">저장</button></div>',
      { center: true, type: 'edit' }
    );
  }
  function saveEdit() {
    var c = editCtx && findCmt(editCtx.id); var el = $('eText'); var err = $('eErr');
    if (!c || !el) return;
    var v = el.value.trim();
    if (!v) { if (err) err.textContent = '내용을 입력해 주세요.'; return; }
    c.text = v; c.edited = true; c.ts = Date.now();
    save(); closeModal(); renderBoardList(); toast('수정했어요');
  }
  function openDeleteConfirm(c) {
    openModal(
      '<div class="sheet-head"><h3>의견 삭제</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">“' + esc(c.text) + '” 의견을 삭제할까요?</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn danger" id="dYes">삭제</button></div>',
      { center: true, type: 'del' }
    );
  }
  function deleteComment() {
    if (!editCtx) return;
    S.board = S.board.filter(function (c) { return c.id !== editCtx.id; });
    editCtx = null;
    save(); closeModal(); renderBoardList(); toast('삭제했어요');
  }

  // ───────────────────────── modal plumbing ─────────────────────────
  function openModal(innerHTML, opts) {
    opts = opts || {};
    modalType = opts.type || null;
    var overlayCls = 'overlay' + (opts.center ? ' center' : '') + (opts.overlayClass ? ' ' + opts.overlayClass : '');
    var sheetCls = 'sheet' + (opts.center ? ' center' : '') + (opts.sheetClass ? ' ' + opts.sheetClass : '');
    var root = $('modalRoot');
    root.innerHTML = '<div class="' + overlayCls + '" data-overlay="1"><div class="' + sheetCls + '" role="dialog" aria-modal="true">' + innerHTML + '</div></div>';
    root.classList.add('open');
  }
  function closeModal() {
    var wasType = modalType;
    $('modalRoot').classList.remove('open');
    $('modalRoot').innerHTML = '';
    modalType = null; editCtx = null;
    if (wasType === 'admin') {
      adminPreview = null;
      pendingSel = null;
      save();
      updateStage();
      renderTabs(); renderTab();
      toast('관리자 설정을 저장했어요');
    }
    if (wasType === 'face') {
      facePhoto = null;
    }
  }

  // ───────────────────────── add player ─────────────────────────
  function openAddPlayer() {
    openModal(
      '<div class="sheet-head"><h3>선수 추가</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="field"><label for="apName">이름</label><input id="apName" maxlength="12" placeholder="예: 준성" autocomplete="off"></div>' +
      '<div class="field"><label for="apNum">배번</label><input id="apNum" inputmode="numeric" maxlength="2" placeholder="예: 7" autocomplete="off"></div>' +
      '<p class="err" id="apErr"></p>' +
      '<p class="admin-hint">배번은 아바타 앞가슴과 등번호에 바로 새겨져요. 입력한 내용은 이 기기에만 저장돼요.</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="apAdd">추가</button></div>',
      { center: true, type: 'add' }
    );
    var el = $('apName'); if (el) el.focus();
  }
  function submitAddPlayer() {
    var nameEl = $('apName'), numEl = $('apNum'), err = $('apErr');
    if (!nameEl || !numEl) return;
    var name = nameEl.value.trim();
    var numStr = numEl.value.trim();
    if (!name) { if (err) err.textContent = '이름을 입력해 주세요.'; nameEl.focus(); return; }
    if (!/^\d{1,2}$/.test(numStr)) { if (err) err.textContent = '배번은 숫자 1~2자리(0~99)로 입력해 주세요.'; numEl.focus(); return; }
    var num = String(parseInt(numStr, 10));
    var id = 'p' + Date.now().toString(36) + Math.floor(Math.random() * 100);
    S.players.push({ id: id, name: name, number: num, face: null });
    popId = id;
    save(); closeModal();
    showScreen('squad'); renderSquad();
    var sc = $('squadScroll'); if (sc) sc.scrollTop = 0;
    toast('#' + num + ' ' + name + ' 추가!');
  }

  // ───────────────────────── face photo studio ─────────────────────────
  function guideSilhouetteSVG() {
    return '<svg viewBox="0 0 120 150" aria-hidden="true">' +
      '<text x="60" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#1f6bff" font-family="sans-serif">눈높이 정면</text>' +
      '<circle cx="60" cy="70" r="36" fill="#ffffff" opacity=".75" stroke="#1f6bff" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<path d="M14 148 Q18 112 60 108 Q102 112 106 148 Z" fill="#ffffff" opacity=".75" stroke="#1f6bff" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<line x1="28" y1="66" x2="92" y2="66" stroke="#1f6bff" stroke-width="2.5" stroke-dasharray="4 3"/>' +
      '<circle cx="46" cy="64" r="3" fill="#1f6bff"/><circle cx="74" cy="64" r="3" fill="#1f6bff"/>' +
      '<path d="M48 86 Q60 94 72 86" fill="none" stroke="#1f6bff" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>';
  }

  function openFaceStudio() {
    facePhoto = null; faceEdit = { z: 1, tx: 0, ty: 0 };
    openModal(faceStudioHTML(), { type: 'face' });
    wireFaceStudio();
  }

  function faceStudioHTML() {
    var p = currentPlayer();
    var html = '<div class="sheet-head"><h3>📷 얼굴 사진 스튜디오</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="privacy">🔒 ' + esc(LV.COPY.facePrivacy) + '</p>';

    if (!facePhoto) {
      html += '<p class="guide-title">직찍 촬영 가이드</p>' +
        '<div class="guide-row">' +
          '<div class="guide-fig">' + guideSilhouetteSVG() + '</div>' +
          '<div class="guide-list">' +
            '<div class="guide-item"><span class="g-ic">✅</span><span>정면 · 눈높이 · 밝은 곳</span></div>' +
            '<div class="guide-item bad"><span class="g-ic">❌</span><span>고개 갸우뚱 · 옆모습 · 손 가림</span></div>' +
            '<div class="guide-item bad"><span class="g-ic">❌</span><span>위아래 각도 · 역광</span></div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn primary pick-photo-btn" id="facePick">📷 사진 고르기 / 촬영</button>' +
        '<p class="admin-hint" style="margin-top:8px;text-align:center">촬영하거나 앨범에서 고르면 이 화면에서 바로 얼굴에 맞춰요.</p>' +
        (p.face ? '<div class="modal-actions"><button type="button" class="btn soft" id="faceRemove">🗑 지금 얼굴 빼기</button></div>' : '');
      return html;
    }

    html += '<div class="face-stage">' +
      '<div class="face-canvas-wrap"><canvas id="faceCanvas" width="360" height="360" aria-label="얼굴 사진 자르기"></canvas></div>' +
      '<div class="face-ctl">' +
        '<div class="zoomline"><span>축소</span><input type="range" id="faceZoom" min="0.6" max="3" step="0.01" value="' + faceEdit.z + '" aria-label="확대 축소"><span>확대</span></div>' +
        '<p class="admin-hint" style="text-align:center;margin:4px 0 0">사진을 끌어서 위치를 맞추고, 슬라이더로 크기를 조절하세요.</p>' +
        '<div class="face-tiny-tools">' +
          '<button type="button" class="btn soft small" id="faceReset">초기화</button>' +
          '<button type="button" class="btn soft small" id="faceRepick">다른 사진</button>' +
        '</div>' +
      '</div>' +
      '</div>' +
      '<div class="modal-actions">' +
        '<button type="button" class="btn soft" data-close>취소</button>' +
        '<button type="button" class="btn primary" id="faceApply">적용</button>' +
      '</div>';
    return html;
  }

  function redrawFaceStudio() {
    var inner = $('modalRoot').querySelector('.sheet');
    if (!inner) return;
    // only rebuild the dynamic parts: simplest is to re-render but keep scroll & listeners
    var sc = inner.scrollTop;
    inner.innerHTML = faceStudioHTML();
    inner.scrollTop = sc;
    wireFaceStudio();
  }

  function wireFaceStudio() {
    var pick = $('facePick');
    if (pick) pick.addEventListener('click', function () { pickFile(handleFaceFile); });
    var repick = $('faceRepick');
    if (repick) repick.addEventListener('click', function () { pickFile(handleFaceFile); });
    var rm = $('faceRemove');
    if (rm) rm.addEventListener('click', function () {
      currentPlayer().face = null; save(); closeModal(); renderPersonal(); toast('얼굴 사진을 뺐어요');
    });
    var cv = $('faceCanvas');
    if (cv && facePhoto) {
      drawFaceEditor();
      var onDown = function (e) {
        e.preventDefault();
        faceDrag = { x: e.clientX, y: e.clientY, id: e.pointerId };
        try { cv.setPointerCapture(e.pointerId); } catch (err) {}
        cv.classList.add('drag');
      };
      var onMove = function (e) {
        if (!faceDrag) return;
        var rect = cv.getBoundingClientRect();
        var k = cv.width / rect.width;
        faceEdit.tx += (e.clientX - faceDrag.x) * k;
        faceEdit.ty += (e.clientY - faceDrag.y) * k;
        faceDrag.x = e.clientX; faceDrag.y = e.clientY;
        drawFaceEditor();
      };
      var onUp = function () { faceDrag = null; cv.classList.remove('drag'); };
      cv.addEventListener('pointerdown', onDown);
      cv.addEventListener('pointermove', onMove);
      cv.addEventListener('pointerup', onUp);
      cv.addEventListener('pointercancel', onUp);
      cv.addEventListener('lostpointercapture', onUp);
    }
    var zoom = $('faceZoom');
    if (zoom) zoom.addEventListener('input', function () {
      faceEdit.z = parseFloat(zoom.value) || 1;
      drawFaceEditor();
    });
    var reset = $('faceReset');
    if (reset) reset.addEventListener('click', function () {
      faceEdit = { z: 1, tx: 0, ty: 0 };
      if (zoom) zoom.value = '1';
      drawFaceEditor();
    });
    var apply = $('faceApply');
    if (apply) apply.addEventListener('click', applyFace);
  }

  function drawFaceEditor() {
    var cv = $('faceCanvas'); if (!cv || !facePhoto) return;
    var W = cv.width, H = cv.height;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#e9f1fd'; ctx.fillRect(0, 0, W, H);
    var img = facePhoto;
    var s0 = Math.max(W / img.naturalWidth, H / img.naturalHeight);
    var s = s0 * faceEdit.z;
    var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
    var dx = W / 2 + faceEdit.tx - dw / 2;
    var dy = H / 2 + faceEdit.ty - dh / 2;
    ctx.drawImage(img, dx, dy, dw, dh);

    // circular guide: dim outside
    ctx.save();
    ctx.beginPath(); ctx.rect(0, 0, W, H); ctx.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2, true);
    ctx.fillStyle = 'rgba(9, 24, 60, .46)'; ctx.fill('evenodd');
    ctx.restore();
    ctx.beginPath(); ctx.arc(W / 2, H / 2, W / 2 - 2, 0, Math.PI * 2);
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = W * 0.014; ctx.setLineDash([W * 0.035, W * 0.025]); ctx.stroke(); ctx.setLineDash([]);
    // eye line hint
    ctx.beginPath(); ctx.moveTo(W * 0.24, H * 0.46); ctx.lineTo(W * 0.76, H * 0.46);
    ctx.strokeStyle = 'rgba(255,255,255,.8)'; ctx.lineWidth = W * 0.009; ctx.stroke();
    ctx.beginPath(); ctx.moveTo(W * 0.5, H * 0.06); ctx.lineTo(W * 0.5, H * 0.14);
    ctx.strokeStyle = 'rgba(255,255,255,.65)'; ctx.lineWidth = W * 0.008; ctx.stroke();
  }

  function handleFaceFile(file) {
    if (!file) return;
    loadImg(URL.createObjectURL(file)).then(function (img) {
      facePhoto = img;
      faceEdit = { z: 1, tx: 0, ty: 0 };
      redrawFaceStudio();
      toast('사진을 불러왔어요. 얼굴에 맞춰 보세요');
    }).catch(function () { toast('이미지를 읽을 수 없어요'); });
  }

  function applyFace() {
    var cv = $('faceCanvas'); if (!cv || !facePhoto) return;
    var W = cv.width;
    var out = document.createElement('canvas'); out.width = 512; out.height = 512;
    var o = out.getContext('2d');
    o.fillStyle = '#f1d3bc'; o.fillRect(0, 0, 512, 512);
    var img = facePhoto;
    var k = 512 / W;
    var s0 = Math.max(W / img.naturalWidth, W / img.naturalHeight);
    var s = s0 * faceEdit.z;
    var dw = img.naturalWidth * s * k, dh = img.naturalHeight * s * k;
    var dx = (W / 2 + faceEdit.tx) * k - dw / 2;
    var dy = (W / 2 + faceEdit.ty) * k - dh / 2;
    o.drawImage(img, dx, dy, dw, dh);
    var url = out.toDataURL('image/jpeg', 0.86);
    currentPlayer().face = url;
    save();
    facePhoto = null;
    closeModal();
    renderPersonal();
    toast('얼굴을 끼웠어요!');
  }

  function pickFile(handler) {
    var inp = $('hiddenFile');
    fileHandler = handler;
    inp.value = '';
    inp.click();
  }
  function onHiddenFileChange(e) {
    var f = e.target.files && e.target.files[0];
    if (f && fileHandler) { var h = fileHandler; fileHandler = null; h(f); }
    e.target.value = '';
  }

  // ───────────────────────── admin ─────────────────────────
  function openPinModal() {
    openModal(
      '<div class="sheet-head"><h3>🔒 관리자 확인</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">관리자 PIN 4자리를 입력해 주세요. (기본 PIN 0000 · 변경은 관리자 설정에서)</p>' +
      '<input class="pin-input" id="pinIn" type="password" inputmode="numeric" maxlength="4" placeholder="PIN 4자리" autocomplete="off">' +
      '<p class="err" id="pinErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="pinOk">확인</button></div>',
      { center: true, type: 'pin' }
    );
    var el = $('pinIn'); if (el) el.focus();
  }
  function submitPin() {
    var el = $('pinIn'), err = $('pinErr'); if (!el) return;
    var v = el.value.trim();
    if (v !== S.adminPin) { if (err) err.textContent = 'PIN이 맞지 않아요.'; el.select(); return; }
    closeModal();
    openAdmin();
  }

  function adminHTML() {
    var html = '<div class="admin-h"><h3>🔒 ADMIN 설정</h3>' +
      '<div class="bgseg small" role="group" aria-label="아바타 보기 방향">' +
        '<button type="button" data-aview="front" class="' + (S.view === 'front' ? 'on' : '') + '">앞면</button>' +
        '<button type="button" data-aview="back" class="' + (S.view === 'back' ? 'on' : '') + '">뒷면</button>' +
      '</div>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';

    html += '<div class="admin-sec"><h4>1. 품목 활성 / 비활성</h4>' +
      '<p class="admin-hint">끄면 ‘우리팀 LVUPBC’ 목록과 아바타 장비 레이어에서 빠져요. 이미지를 올리면 흰 배경을 지우고 크기·위치를 맞출 수 있어요. (슬라이더를 움직이면 아바타에 바로 보여요)</p>';

    LV.ITEMS.forEach(function (it) {
      var on = S.active[it.id] !== false;
      var g = S.gear[it.id];
      var grpLabel = it.group === 'owned' ? '보유' : (it.group === 'team' ? '단체' : '개인');
      html += '<div class="arow' + (on ? '' : ' off') + '" data-arow="' + it.id + '">' +
        '<div class="amain">' +
          '<span class="grp">' + grpLabel + '</span>' +
          '<span class="aname">' + esc(it.name) + '</span>' +
          '<button type="button" class="switch' + (on ? ' on' : '') + '" role="switch" aria-checked="' + on + '" data-atoggle="' + it.id + '" aria-label="' + esc(it.name + ' 활성/비활성') + '"><span class="stxt">ON</span></button>' +
        '</div>' +
        '<div class="agear">';
      if (g && g.img) {
        html += '<span class="custom-note">✓ 이미지 적용 중</span>' +
          (g.removed ? '' : '<button type="button" class="btn soft" data-awhite="' + it.id + '">흰 배경 자동 지우기</button>') +
          '<button type="button" class="btn soft" data-aclear="' + it.id + '">이미지 빼기</button>';
      } else {
        html += '<button type="button" class="btn soft" data-aup="' + it.id + '">이미지 넣기</button>';
      }
      html += '</div>';
      if (g && g.img) {
        html += '<div class="sliderbox">' +
          '<div class="sliderline"><label>크기</label><input type="range" min="20" max="400" step="1" value="' + Math.round((g.scale || 1) * 100) + '" data-aslider="scale" data-aid="' + it.id + '" aria-label="' + esc(it.name + ' 크기') + '"><output data-aout="scale-' + it.id + '">' + Math.round((g.scale || 1) * 100) + '%</output></div>' +
          '<div class="sliderline"><label>좌우</label><input type="range" min="-400" max="400" step="1" value="' + (g.ox || 0) + '" data-aslider="ox" data-aid="' + it.id + '" aria-label="' + esc(it.name + ' 좌우 위치') + '"><output data-aout="ox-' + it.id + '">' + (g.ox || 0) + '</output></div>' +
          '<div class="sliderline"><label>상하</label><input type="range" min="-400" max="400" step="1" value="' + (g.oy || 0) + '" data-aslider="oy" data-aid="' + it.id + '" aria-label="' + esc(it.name + ' 상하 위치') + '"><output data-aout="oy-' + it.id + '">' + (g.oy || 0) + '</output></div>' +
        '</div>';
      }
      html += '</div>';
    });
    html += '</div>';

    html += '<div class="admin-sec"><h4>2. 관리자 PIN 변경</h4>' +
      '<div class="pinrow"><input class="pin-input" id="newPin" type="password" inputmode="numeric" maxlength="4" placeholder="새 PIN 4자리" aria-label="새 관리자 PIN 4자리" autocomplete="off">' +
      '<button type="button" class="btn soft" id="pinSave">변경</button></div>' +
      '<p class="err" id="pinSaveErr"></p></div>';

    html += '<div class="admin-sec"><h4>3. 데모 데이터 초기화</h4>' +
      '<p class="admin-hint">선수 · 얼굴 · 업로드 이미지 · 투표 · 의견 · PIN이 모두 처음 상태로 돌아가요.</p>' +
      '<button type="button" class="btn danger" id="resetAll">초기화</button></div>';
    return html;
  }

  function openAdmin() {
    adminPreview = null;
    openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
  }

  function adminToggle(id) {
    var was = S.active[id] !== false;
    S.active[id] = !was;
    if (!was && S.reviewed) S.selected[id] = true; // re-activating turns it back on for our team
    pendingSel = null;
    save();
    openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    updateStage();
  }

  function adminSetView(v) {
    if (S.view === v) return;
    S.view = v; save();
    updateFlipUI();
    openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    updateStage();
  }

  function adminUploadPick(id) {
    adminPreview = id;
    updateStage();
    pickFile(function (file) { handleGearUpload(id, file); });
  }

  function handleGearUpload(id, file) {
    if (!file) return;
    loadImg(URL.createObjectURL(file)).then(function (img) {
      var maxSide = 420;
      var k = Math.min(1, maxSide / Math.max(img.naturalWidth, img.naturalHeight));
      var w = Math.max(1, Math.round(img.naturalWidth * k)), h = Math.max(1, Math.round(img.naturalHeight * k));
      var c = document.createElement('canvas'); c.width = w; c.height = h;
      var ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0, w, h);
      var url = c.toDataURL('image/png');
      gearOrig[id] = url;
      S.gear[id] = { img: url, iw: w, ih: h, scale: 1, ox: 0, oy: 0, removed: false };
      save();
      adminPreview = id;
      openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
      updateStage();
      toast('이미지를 넣었어요. [흰 배경 자동 지우기]를 눌러 보세요');
    }).catch(function () { toast('이미지를 읽을 수 없어요'); });
  }

  function processWhite(id) {
    var g = S.gear[id]; if (!g) return;
    var src = gearOrig[id] || g.img;
    loadImg(src).then(function (img) {
      var W = img.naturalWidth, H = img.naturalHeight;
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var ctx = c.getContext('2d'); ctx.drawImage(img, 0, 0);
      var idat = ctx.getImageData(0, 0, W, H); var d = idat.data;
      var removed = new Uint8Array(W * H);
      var q = new Int32Array(W * H); var qh = 0, qt = 0;
      function nearWhite(idx) {
        var i = idx * 4;
        var a = d[i + 3]; if (a < 40) return true;
        var r = d[i], gg = d[i + 1], b = d[i + 2];
        var mn = Math.min(r, gg, b), mx = Math.max(r, gg, b);
        return mn >= 222 && (mx - mn) <= 30;
      }
      function push(idx) { if (!removed[idx] && nearWhite(idx)) { removed[idx] = 1; q[qt++] = idx; } }
      for (var x = 0; x < W; x++) { push(x); push((H - 1) * W + x); }
      for (var y = 0; y < H; y++) { push(y * W); push(y * W + W - 1); }
      while (qh < qt) {
        var idx = q[qh++]; var cx = idx % W, cy = (idx / W) | 0;
        if (cx > 0) push(idx - 1);
        if (cx < W - 1) push(idx + 1);
        if (cy > 0) push(idx - W);
        if (cy < H - 1) push(idx + W);
      }
      var orig = new Uint8ClampedArray(d);
      var countRemoved = 0;
      for (var p = 0; p < W * H; p++) {
        if (removed[p]) { d[p * 4 + 3] = 0; countRemoved++; continue; }
        // feather: bright pixels touching removed background
        var px = p % W, py = (p / W) | 0;
        var touch = (px > 0 && removed[p - 1]) || (px < W - 1 && removed[p + 1]) || (py > 0 && removed[p - W]) || (py < H - 1 && removed[p + W]);
        if (touch) {
          var i2 = p * 4;
          var mn2 = Math.min(d[i2], d[i2 + 1], d[i2 + 2]);
          if (mn2 >= 185) {
            var f = Math.max(0, Math.min(1, (255 - mn2) / 60));
            d[i2 + 3] = Math.round(orig[i2 + 3] * f);
          }
        }
      }
      ctx.putImageData(idat, 0, 0);
      g.img = c.toDataURL('image/png');
      g.removed = true; g.iw = W; g.ih = H;
      // keep the unprocessed original around so slider edits stay clean
      gearOrig[id] = src;
      save();
      adminPreview = id;
      openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
      updateStage();
      toast('흰 배경을 지웠어요! (' + Math.round(countRemoved / (W * H) * 100) + '% 지움)');
    }).catch(function () { toast('이미지를 처리하지 못했어요'); });
  }

  function adminClearGear(id) {
    delete S.gear[id]; delete gearOrig[id];
    adminPreview = null;
    save();
    openModal(adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    updateStage();
    toast('이미지를 뺐어요');
  }

  var saveTimer = null;
  function adminSlider(e) {
    var el = e.target;
    if (!el || el.dataset.aslider == null || !el.dataset.aid) return;
    var id = el.dataset.aid, key = el.dataset.aslider;
    var g = S.gear[id]; if (!g) return;
    var v = parseFloat(el.value);
    if (key === 'scale') g.scale = Math.max(0.2, Math.min(4, v / 100));
    else if (key === 'ox') g.ox = v;
    else if (key === 'oy') g.oy = v;
    var out = document.querySelector('[data-aout="' + key + '-' + id + '"]');
    if (out) out.textContent = key === 'scale' ? (Math.round(g.scale * 100) + '%') : String(Math.round(v));
    adminPreview = id;
    updateStage();
    clearTimeout(saveTimer);
    saveTimer = setTimeout(save, 250);
  }

  function saveNewPin() {
    var el = $('newPin'), err = $('pinSaveErr');
    if (!el) return;
    var v = el.value.trim();
    if (!/^\d{4}$/.test(v)) { if (err) err.textContent = 'PIN은 숫자 4자리로 입력해 주세요.'; return; }
    S.adminPin = v; save();
    if (err) err.textContent = '';
    el.value = '';
    toast('관리자 PIN을 바꿨어요');
  }

  function askReset() {
    openModal(
      '<div class="sheet-head"><h3>데모 데이터 초기화</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">선수 · 얼굴 사진 · 업로드 이미지 · 투표 · 의견 · 관리자 PIN이 모두 처음 상태로 돌아가요. 계속할까요?</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn danger" id="resetYes">초기화</button></div>',
      { center: true, type: 'confirm-reset' }
    );
  }
  function doReset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    gearOrig = {}; pendingSel = null; adminPreview = null; AVATAR_DATA = {};
    S = loadState();
    $('modalRoot').classList.remove('open'); $('modalRoot').innerHTML = ''; modalType = null;
    applyBg();
    renderSquad();
    showScreen('intro');
    toast('데모 데이터를 초기화했어요');
  }

  // ───────────────────────── save card (Canvas → PNG) ─────────────────────────
  function roundRect(ctx, x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r);
    ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r);
    ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }
  function downloadBlob(blob, name) {
    var url = URL.createObjectURL(blob);
    var a = document.createElement('a');
    a.href = url; a.download = name;
    document.body.appendChild(a); a.click(); a.remove();
    setTimeout(function () { URL.revokeObjectURL(url); }, 5000);
  }

  var cardBusy = false;
  function saveCard() {
    if (cardBusy) return;
    cardBusy = true;
    toast('카드를 만드는 중…');
    var p = currentPlayer();
    var bgSrc = (S.bg === 'wood') ? 'assets/locker-room-wood.png' : 'assets/locker-room-blue.png';
    var bgImg, avUrl, svgImg;
    loadImg(bgSrc).then(function (im) {
      bgImg = im;
      return fetchDataURL('assets/avatar-' + S.view + '.png');
    }).then(function (dataUrl) {
      avUrl = dataUrl;
      var stageSvg = document.querySelector('#stage svg');
      if (!stageSvg) throw new Error('no stage');
      var cloneEl = stageSvg.cloneNode(true);
      cloneEl.setAttribute('width', '1024'); cloneEl.setAttribute('height', '1536');
      cloneEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
      var baseEl = cloneEl.querySelector('.av-base');
      if (baseEl) baseEl.setAttribute('href', avUrl);
      var xml = new XMLSerializer().serializeToString(cloneEl);
      var blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
      return loadImg(URL.createObjectURL(blob));
    }).then(function (im) {
      svgImg = im;
      var W = 1080, H = 1620;
      var c = document.createElement('canvas'); c.width = W; c.height = H;
      var ctx = c.getContext('2d');
      // background cover
      var k = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
      var bw = bgImg.naturalWidth * k, bh = bgImg.naturalHeight * k;
      ctx.drawImage(bgImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
      // soft floor veil
      var gr = ctx.createLinearGradient(0, H * 0.55, 0, H);
      gr.addColorStop(0, 'rgba(8,24,64,0)'); gr.addColorStop(1, 'rgba(8,24,64,.34)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);

      // avatar (2:3 stage)
      var aw = 730, ah = 1095, ax = (W - aw) / 2, ay = 96;
      ctx.save();
      ctx.shadowColor = 'rgba(8,24,62,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18;
      ctx.drawImage(svgImg, ax, ay, aw, ah);
      ctx.restore();

      // info panel
      ctx.save();
      ctx.shadowColor = 'rgba(8,24,62,.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = -6;
      roundRect(ctx, 36, 1206, W - 72, 384, 38); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
      ctx.restore();

      var F = "'Noto Sans KR', 'Noto Sans CJK KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
      // badge
      roundRect(ctx, 76, 1240, 356, 50, 25); ctx.fillStyle = '#e7f1ff'; ctx.fill();
      ctx.fillStyle = '#1a5be0'; ctx.font = '800 23px ' + F; ctx.textBaseline = 'middle';
      ctx.fillText('LVUPBC · 웅상 레벨업 BC', 98, 1266);

      // name / number
      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#12306e'; ctx.font = '900 68px ' + F;
      ctx.fillText('#' + p.number + ' ' + p.name, 76, 1384);

      // selected totals (review selection — before first apply it is the full 기본 구성)
      var sel = { count: 0, avg: 0, low: 0, high: 0 };
      LV.ITEMS.forEach(function (it) {
        if (it.group === 'owned' || S.active[it.id] === false) return;
        var on = S.reviewed ? !!S.selected[it.id] : true;
        if (!on) return;
        sel.count++; sel.avg += it.avg; sel.low += it.low; sel.high += it.high;
      });
      ctx.fillStyle = '#5b6d8e'; ctx.font = '700 26px ' + F;
      ctx.fillText('우리팀 LVUPBC 구성 · 선택 ' + sel.count + '종', 78, 1438);

      ctx.textAlign = 'right';
      ctx.fillStyle = '#7c8ba6'; ctx.font = '700 22px ' + F;
      ctx.fillText('평균가 기준', 1004, 1438);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#1652d8'; ctx.font = '900 58px ' + F;
      ctx.fillText(LV.fmt(sel.avg), 76, 1512);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#5b6d8e'; ctx.font = '700 22px ' + F;
      ctx.fillText('최저 ' + LV.fmt(sel.low) + ' ~ 최고 ' + LV.fmt(sel.high), 1004, 1508);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#8a99b3'; ctx.font = '600 19px ' + F;
      ctx.fillText(LV.COPY.priceNote, 78, 1556);

      // return blob
      return new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png'); });
    }).then(function (blob) {
      downloadBlob(blob, 'LVUPBC_' + p.name + '_' + p.number + (S.view === 'back' ? '_뒤' : '') + '.png');
      toast('카드를 저장했어요!');
    }).catch(function (err) {
      console.error(err);
      toast('카드를 만들지 못했어요');
    }).then(function () { cardBusy = false; });
  }

  // ───────────────────────── event handlers ─────────────────────────
  function onSquadClick(e) {
    var card = e.target.closest('[data-player]');
    if (card) { openPlayer(card.dataset.player); return; }
    if (e.target.closest('[data-add]')) openAddPlayer();
  }

  function onTabClick(e) {
    var b = e.target.closest('[data-tab]');
    if (b) setTab(b.dataset.tab);
  }

  function onTabBodyClick(e) {
    var t = e.target;
    var bm = t.closest('[data-bench]');
    if (bm) { openBenchmark(bm.dataset.bench); return; }
    var info = t.closest('[data-info]');
    if (info) { openBenchmark(info.dataset.info); return; }
    var pick = t.closest('[data-pick]');
    if (pick) { togglePick(pick.dataset.pick); return; }
    if (t.closest('#btnApply')) { applyPicks(); return; }
    var vt = t.closest('[data-vote]');
    if (vt) { castVote(parseInt(vt.dataset.vote, 10)); return; }
    if (t.closest('#btnCopyVote')) { copyVoteSummary(); return; }
    if (t.closest('#bSend')) { addComment(); return; }
    var ed = t.closest('[data-edit]');
    if (ed) { startEditComment(ed.dataset.edit); return; }
    var dl = t.closest('[data-del]');
    if (dl) { startDeleteComment(dl.dataset.del); return; }
  }

  function onModalClick(e) {
    var t = e.target;
    if (t.closest('[data-close]')) { closeModal(); return; }
    if (t.dataset && t.dataset.overlay) { closeModal(); return; }
    if (t.closest('#apAdd')) { submitAddPlayer(); return; }
    if (t.closest('#pinOk')) { submitPin(); return; }
    if (t.closest('#pinSave')) { saveNewPin(); return; }
    if (t.closest('#resetAll')) { askReset(); return; }
    if (t.closest('#resetYes')) { doReset(); return; }
    if (t.closest('#faceApply')) { applyFace(); return; }
    if (t.closest('#cPinOk')) { verifyCommentPin(); return; }
    if (t.closest('#eSave')) { saveEdit(); return; }
    if (t.closest('#dYes')) { deleteComment(); return; }
    if (t.closest('[data-aview]')) { adminSetView(t.closest('[data-aview]').dataset.aview); return; }
    var tg = t.closest('[data-atoggle]');
    if (tg) { adminToggle(tg.dataset.atoggle); return; }
    var up = t.closest('[data-aup]');
    if (up) { adminUploadPick(up.dataset.aup); return; }
    var wh = t.closest('[data-awhite]');
    if (wh) { processWhite(wh.dataset.awhite); return; }
    var cl = t.closest('[data-aclear]');
    if (cl) { adminClearGear(cl.dataset.aclear); return; }
  }

  function onModalInput(e) {
    var t = e.target;
    if (t && t.dataset && t.dataset.aslider) adminSlider(e);
  }

  function onModalKeydown(e) {
    if (e.key !== 'Enter') return;
    var t = e.target;
    if (!t) return;
    if (t.id === 'pinIn') { e.preventDefault(); submitPin(); }
    else if (t.id === 'apNum' || t.id === 'apName') { e.preventDefault(); submitAddPlayer(); }
    else if (t.id === 'cPin') { e.preventDefault(); verifyCommentPin(); }
    else if (t.id === 'newPin') { e.preventDefault(); saveNewPin(); }
  }

  function preloadAvatars() {
    fetchDataURL('assets/avatar-front.png').catch(function () {});
    fetchDataURL('assets/avatar-back.png').catch(function () {});
    loadImg('assets/locker-room-blue.png').catch(function () {});
    loadImg('assets/locker-room-wood.png').catch(function () {});
  }

  function init() {
    S = loadState();
    applyBg();

    document.querySelectorAll('[data-bgset]').forEach(function (b) {
      b.addEventListener('click', function () { setBg(b.dataset.bgset); });
    });
    $('btnEnter').addEventListener('click', function () { showScreen('squad'); renderSquad(); });
    $('btnSquadBack').addEventListener('click', function () { showScreen('intro'); });
    $('btnBackSquad').addEventListener('click', function () { showScreen('squad'); renderSquad(); });
    $('btnFlip').addEventListener('click', function () {
      S.view = (S.view === 'front') ? 'back' : 'front';
      save(); updateFlipUI(); updateStage();
    });
    $('btnAdmin').addEventListener('click', openPinModal);
    $('btnFace').addEventListener('click', openFaceStudio);
    $('faceHint').addEventListener('click', openFaceStudio);
    $('btnCard').addEventListener('click', saveCard);
    $('squadGrid').addEventListener('click', onSquadClick);
    $('tabs').addEventListener('click', onTabClick);
    $('tabBody').addEventListener('click', onTabBodyClick);
    $('hiddenFile').addEventListener('change', onHiddenFileChange);
    var mr = $('modalRoot');
    mr.addEventListener('click', onModalClick);
    mr.addEventListener('input', onModalInput);
    mr.addEventListener('keydown', onModalKeydown);
    // some browsers do not bubble input events from range inputs consistently; also listen on change
    mr.addEventListener('change', onModalInput);

    window.addEventListener('resize', function () { fitStage(); });
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { fitStage(); }).observe($('stageWrap')); } catch (e) {}
    }
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 120); });

    showScreen('intro');
    renderSquad();
    preloadAvatars();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // expose a tiny debug hook for automated tests
  window.__LV = {
    state: function () { return S; },
    modal: function () { return modalType; }
  };
})();
