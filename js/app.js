/* LVUPBC Locker Room v2 — prototype app
   (100% client-side, localStorage v2 · 3D gear PNG layers · ◀/▶ 4-team corridor tour) */
(function () {
  'use strict';

  var STORAGE_KEY = 'lvupbc_locker_v2';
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
  var faceMaskImg = null;       // assets/face-mask.png (measured 1024×1536 face silhouette)
  var faceGuideImg = null;      // assets/face-guide.png (dashed silhouette outline)

  // Measured blank-skin face boundary of avatar-front-v3.png (1024×1536):
  // x 412..609 (w 198), y 219..359 (h 141), centroid (511.5, 286.7) → square photo box 264px around (511, 287)
  var FACE = { cx: 511, cy: 287, size: 264 };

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
    if (!LV.tabById(st.tab)) st.tab = 's1';
    if (LV.TEAM_ORDER.indexOf(st.lastTeam) < 0) st.lastTeam = (LV.tabById(st.tab) && LV.tabById(st.tab).team) ? st.tab : 's1';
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

  // ───────────────────────── background, tone & screens ─────────────────────────
  function applyBg() {
    document.body.classList.toggle('bg-blue', S.bg === 'blue');
    document.body.classList.toggle('bg-wood', S.bg === 'wood');
    document.querySelectorAll('[data-bgset]').forEach(function (b) { b.classList.toggle('on', b.dataset.bgset === S.bg); });
  }
  function setBg(bg) {
    if (S.bg === bg) return;
    S.bg = bg; save(); applyBg();
  }

  /* 팀별 라커룸 분위기(CSS 조명·그라데이션·오버레이) */
  function applyTeamTone() {
    var cl = document.body.classList;
    ['team-s1', 'team-s2', 'team-s3', 'team-our'].forEach(function (c) { cl.remove(c); });
    var personal = $('scr-personal').classList.contains('active');
    var tone = 'our';
    if (personal) {
      var tb = LV.tabById(S.tab);
      tone = (tb && tb.team) ? S.tab : 'our';
    }
    cl.add('team-' + tone);
  }

  function showScreen(name) {
    ['intro', 'squad', 'personal'].forEach(function (n) {
      $('scr-' + n).classList.toggle('active', n === name);
    });
    document.body.dataset.screen = name;
    applyTeamTone();
    if (name === 'personal') requestAnimationFrame(fitStage);
  }

  // ───────────────────────── avatar stage (HTML 3D PNG layers) ─────────────────────────
  var NUM_FONT = "'Arial Black', Impact, 'Noto Sans CJK KR', 'Malgun Gothic', sans-serif";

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

  /* 뒷면 백팩을 켜면 등번호가 백팩에 가려지므로, 백팩 상단 손잡이 위에 작은 배번 배지를 보조 표시한다 */
  function backpackBadgeSVG(num) {
    var s = String(num == null ? '' : num);
    var fs = s.length >= 3 ? 34 : 42;
    var tl = s.length === 1 ? 24 : (s.length === 2 ? 50 : 72);
    return '<g data-num="badge"><rect x="454" y="390" width="116" height="58" rx="29" fill="#ffffff" fill-opacity=".96" stroke="#12306e" stroke-width="4"/>' +
      '<text x="512" y="432" text-anchor="middle" font-size="' + fs + '" font-weight="900" font-family="' + NUM_FONT + '" fill="#12306e" textLength="' + tl + '" lengthAdjust="spacingAndGlyphs">' + esc(s) + '</text></g>';
  }

  function faceLayerHTML(faceUrl) {
    var bx = FACE.cx - FACE.size / 2, by = FACE.cy - FACE.size / 2;
    var st = 'left:' + r2(bx / 1024 * 100) + '%;top:' + r2(by / 1536 * 100) + '%;width:' + r2(FACE.size / 1024 * 100) + '%;height:' + r2(FACE.size / 1536 * 100) + '%;';
    return '<div class="stage-layer face-layer" data-face="1" style="z-index:' + LV.Z_FACE + '">' +
      '<img class="face-img" src="' + faceUrl + '" alt="" draggable="false" style="' + st + '"></div>';
  }

  /* gearSet: { itemId: true } — 3D PNG 레이어만 그리고, 별도 PNG가 없는 품목은 절대 2D 도형을 그리지 않는다 */
  function stageHTML(player, view, gearSet, opts) {
    opts = opts || {};
    var uid = 'u' + (++uidN);
    var layers = [];

    // 1) base avatar (z 10)
    layers.push({ z: LV.Z_BASE, html: '<img class="stage-layer img av-base" data-layer="base" src="assets/avatar-' + view + '.png" alt="" draggable="false" style="z-index:' + LV.Z_BASE + '">' });

    // 2) face photo (front) or clean dashed guide line when not applied yet (z 15)
    if (view === 'front' && !opts.noFace) {
      if (player.face) {
        layers.push({ z: LV.Z_FACE, html: faceLayerHTML(player.face) });
      } else if (!opts.mini) {
        layers.push({ z: LV.Z_FACE, html: '<img class="stage-layer img face-guide" data-face-guide src="assets/face-guide.png" alt="" draggable="false" style="z-index:' + LV.Z_FACE + '">' });
      }
    }

    // 3) gear layers — order: shoes → pullover → windbreaker → jacket → (배번) → batglove → glove → bat → backpack
    Object.keys(gearSet || {}).forEach(function (id) {
      if (!gearSet[id]) return;
      var g = S.gear[id];
      if (g && g.img) {
        // ADMIN 사용자 업로드 이미지(기본 3D 레이어 위에 덮어쓰기)
        var it = LV.byId(id) || { ax: 512, ay: 760, w: 400 };
        var w = it.w * (g.scale || 1);
        var h = w * ((g.ih || 1) / (g.iw || 1));
        var x = it.ax + (g.ox || 0) - w / 2;
        var y = it.ay + (g.oy || 0) - h / 2;
        var st = 'left:' + r2(x / 1024 * 100) + '%;top:' + r2(y / 1536 * 100) + '%;width:' + r2(w / 1024 * 100) + '%;height:' + r2(h / 1536 * 100) + '%;right:auto;bottom:auto;z-index:' + LV.Z_CUSTOM + ';';
        layers.push({ z: LV.Z_CUSTOM, html: '<img class="stage-layer img gear layer-custom" data-gear="' + id + '" data-mode="custom" src="' + g.img + '" alt="" draggable="false" style="' + st + '">' });
        return;
      }
      var file = LV.GEAR_FILES[id];
      if (!file) return;                       // 별도 3D PNG 없음 → 2D 도형 대신 상태 배지로만 안내
      if (view === 'back' && LV.FRONT_ONLY[id]) return;   // 배팅장갑·글러브·배트는 앞면 전용
      var z = LV.GEAR_Z[id] || 50;
      layers.push({ z: z, html: '<img class="stage-layer img gear layer-' + id + '" data-gear="' + id + '" data-view="' + view + '" src="assets/gear/gear-' + file + '-' + view + '.png" alt="" draggable="false" style="z-index:' + z + '">' });
    });

    // 4) number overlay (z 55): 앞면 가슴 배번 · 뒷면 등번호
    if (!opts.noNumber) {
      layers.push({ z: LV.Z_NUM, html: '<svg class="stage-layer num-layer" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="z-index:' + LV.Z_NUM + '">' + numberSVG(view, player.number) + '</svg>' });
      if (view === 'back' && gearSet && gearSet.backpack) {
        layers.push({ z: LV.Z_BADGE, html: '<svg class="stage-layer badge-layer" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="z-index:' + LV.Z_BADGE + '">' + backpackBadgeSVG(player.number) + '</svg>' });
      }
    }

    layers.sort(function (a, b) { return a.z - b.z; });

    // 5) face corner button (small translucent icon, top-right of the avatar frame)
    var hint = '';
    if (view === 'front' && !player.face && !opts.mini && !opts.noHint) {
      hint = '<button type="button" class="facehint" id="faceHint" aria-label="얼굴 사진 끼우기" title="얼굴 사진 끼우기"><span aria-hidden="true">📷</span></button>';
    }

    var label = '#' + player.number + ' ' + player.name + ' ' + (view === 'front' ? '앞면' : '뒷면') + ' 아바타';
    return '<div class="stage-inner" role="img" aria-label="' + esc(label) + '" data-view="' + view + '" data-uid="' + uid + '">' +
      layers.map(function (l) { return l.html; }).join('') + hint + '</div>';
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
    return set;
  }

  /* 현재 팀 라커룸에서 아바타에 보여 줄 장비 조합 */
  function displaySet() {
    var team = LV.teamById(S.tab);
    var set = {};
    if (team && team.gear) {
      team.gear.forEach(function (id) { set[id] = true; });   // 실속형·중급형·최상급 팀의 고정 3D 장비 조합
    } else {
      set = equippedSet();                                    // 우리팀(관리자 ON + 자유 토글) · 투표 탭
    }
    if (adminPreview) set[adminPreview] = true;
    return set;
  }

  // ───────────────────────── squad locker ─────────────────────────
  function renderSquad() {
    var html = '';
    S.players.forEach(function (p) {
      html += '<button type="button" class="locker-card' + (popId === p.id ? ' pop' : '') + '" data-player="' + esc(p.id) + '" aria-label="' + esc('#' + p.number + ' ' + p.name + ' 라커룸 열기') + '">' +
        '<div class="mini"><div class="stage">' + stageHTML(p, 'front', {}, { mini: true, noHint: true }) + '</div></div>' +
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
    applyTeamTone();
    renderCorridor();
    fitStage();
  }

  function updateFlipUI() {
    document.querySelectorAll('#btnFlip .fv').forEach(function (el) {
      el.classList.toggle('on', el.dataset.view === S.view);
    });
  }

  function updateStage() {
    var p = currentPlayer();
    var set = displaySet();
    var st = $('stage');
    st.innerHTML = stageHTML(p, S.view, set, {});
    st.dataset.view = S.view;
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
  }

  /* ◀ / ▶ 복도 투어 배지 (상단 4개 팀 탭과 양방향 동기화) */
  function renderCorridor() {
    var tb = LV.tabById(S.tab);
    var main = $('corrMain'), sub = $('corrSub');
    if (!main) return;
    if (tb && tb.team) {
      var t = LV.teamById(S.tab);
      main.textContent = t.order + ' / 4 · ' + t.short;
      sub.textContent = t.title;
    } else {
      main.textContent = '투표 · 의견';
      sub.textContent = '익명 학부모 공간';
    }
  }
  function stepTeam(dir) {
    var order = LV.TEAM_ORDER;
    var tb = LV.tabById(S.tab);
    var cur = (tb && tb.team) ? S.tab : S.lastTeam;
    var i = order.indexOf(cur);
    if (i < 0) i = 0;
    var next = order[(i + dir + order.length) % order.length];
    if (next === S.tab) return;
    setTab(next);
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
    var tb = LV.tabById(id); if (!tb) return;
    pendingSel = null;
    S.tab = id;
    if (tb.team) S.lastTeam = id;
    save();
    renderTabs(); renderTab(); updateStage(); applyTeamTone(); renderCorridor();
    $('tabBody').scrollTop = 0;
  }

  function renderTab() {
    var tab = LV.tabById(S.tab) || LV.TABS[0];
    var dock = $('applyDock');
    var body = $('tabBody');
    if (tab.tier === 'our') {
      if (dock) dock.hidden = false;
      if (body) body.classList.add('dock-on');
      renderOurTab();
    } else {
      if (dock) dock.hidden = true;
      if (body) body.classList.remove('dock-on');
      if (tab.tier === 'vote') renderVoteTab();
      else renderTierTab(LV.teamById(tab.id));
    }
    $('tabBody').scrollTop = 0;
  }

  // ── team guide card (하단 팀 안내 카드: 구성 요약 · 단체/개인/합계 비용 · 특징)
  function teamCardHTML(team, costs, opts) {
    opts = opts || {};
    var isOur = !!opts.ours;
    var html = '<section class="teamcard tc-' + team.id + (isOur ? ' ours' : '') + '" data-teamcard="' + team.id + '" aria-label="' + esc(team.label) + ' 팀 안내 카드">';
    html += '<div class="tc-head">' +
      '<span class="tc-step">' + team.order + ' / 4</span>' +
      '<span class="tc-tier">' + esc(team.basis) + '</span>' +
      '<span class="tc-spacer"></span>' +
      '<span class="tc-cursor">' + (isOur ? '우리 팀' : '타 팀 비교') + '</span>' +
      '</div>';
    html += '<h3 class="tc-title">' + esc(team.label) + '</h3>';
    html += '<p class="tc-tag">' + esc(team.tagline) + '</p>';
    html += '<p class="tc-gear"><span>장착 구성</span><b' + (isOur ? ' id="ourGearLine"' : '') + '>' + esc(isOur ? appliedGearLine() : team.gearLine) + '</b></p>';
    if (isOur) {
      html += '<p class="tc-sel"><span>선택 <b id="ourCount">0</b>종 · 평균가 기준</span><span class="tc-range">최저 <b id="ourLow">0원</b> · 최고 <b id="ourHigh">0원</b></span></p>';
    }
    html += '<div class="tc-total"><span>합계</span><b data-sum="all"' + (isOur ? ' id="ourTotal"' : '') + '>' + LV.fmt(costs.all) + '</b></div>';
    html += '<div class="tc-two">' +
      '<div><span>단체</span><b data-sum="team"' + (isOur ? ' id="ourTeam"' : '') + '>' + LV.fmt(costs.team) + '</b></div>' +
      '<div><span>개인</span><b data-sum="personal"' + (isOur ? ' id="ourPersonal"' : '') + '>' + LV.fmt(costs.personal) + '</b></div>' +
      '</div>';
    html += '<ul class="tc-points">' + team.points.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('') + '</ul>';
    html += '</section>';
    return html;
  }

  // ── tier team tabs (실속형 / 중급형 / 최상급)
  function renderTierTab(team) {
    var tier = team.tier;
    var teamT = LV.sum('team', tier), persT = LV.sum('personal', tier), all = teamT + persT;
    var html = teamCardHTML(team, { team: teamT, personal: persT, all: all });
    html += '<div class="sechead">단체 공통 비교 품목 <span>8항목 · 탭해서 시세 보기</span></div>';
    LV.itemsByGroup('team').forEach(function (it) {
      html += itemRowHTML(it, tier);
    });
    html += '<div class="sechead">개인 자유 장비 <span>분리 표기 · 2항목</span></div>';
    LV.itemsByGroup('personal').forEach(function (it) {
      html += itemRowHTML(it, tier);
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

  // ── our team tab (우리팀 · 웅상 LVUPBC)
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
  function calcPending(pending) {
    var t = { count: 0, avg: 0, low: 0, high: 0, team: 0, personal: 0 };
    LV.ITEMS.forEach(function (it) {
      if (it.group === 'owned' || S.active[it.id] === false || !pending[it.id]) return;
      t.count++; t.avg += it.avg; t.low += it.low; t.high += it.high;
      if (it.group === 'team') t.team += it.avg; else t.personal += it.avg;
    });
    return t;
  }
  function appliedGearLine() {
    if (!S.reviewed) return '기본 LVUPBC 유니폼 (아직 적용 전)';
    var names = [];
    LV.ITEMS.forEach(function (it) {
      if (it.group === 'owned' || S.active[it.id] === false) return;
      if (S.selected[it.id] && LV.GEAR_FILES[it.id]) names.push(LV.GEAR_NAMES[it.id]);
    });
    return names.length ? names.join(' · ') : '기본 LVUPBC 유니폼';
  }
  function pickRowHTML(it, on) {
    return '<div class="pickrow' + (on ? ' on' : '') + '" data-item="' + it.id + '">' +
      '<button type="button" class="pick" data-pick="' + it.id + '" aria-pressed="' + (on ? 'true' : 'false') + '">' +
        '<span class="check" aria-hidden="true">✓</span>' +
        '<span class="ptxt">' +
          '<span class="piname">' + esc(it.name) + '</span>' +
          '<span class="pmeta"><span class="piprice">평균 ' + LV.fmt(it.avg) + '</span>' +
          (it.badge ? '<em class="tagbadge">' + esc(it.badge) + '</em>' : '') + '</span>' +
        '</span>' +
      '</button>' +
      '<button type="button" class="infobtn" data-info="' + it.id + '" aria-label="' + esc(it.name + ' 최저·평균·최고 시세 보기') + '">i</button>' +
      '</div>';
  }

  function renderOurTab() {
    var pending = getPending();
    var t = calcPending(pending);
    var ownedActive = LV.itemsByGroup('owned').filter(function (it) { return S.active[it.id] !== false; });
    var teamActive = LV.itemsByGroup('team').filter(function (it) { return S.active[it.id] !== false; });
    var persActive = LV.itemsByGroup('personal').filter(function (it) { return S.active[it.id] !== false; });

    var html = teamCardHTML(LV.TEAMS.our, { team: t.team, personal: t.personal, all: t.avg }, { ours: true });

    html += '<div class="ownedbox"><div class="sechead">이미 보유 ' + ownedActive.length + '종 · LVUPBC 기본 체크</div><div class="chips">';
    ownedActive.forEach(function (it) {
      html += '<span class="chip"><span class="ck">✓</span>' + esc(it.name) + (it.badge ? '<em class="tagbadge">' + esc(it.badge) + '</em>' : '') + '</span>';
    });
    html += '</div></div>';

    html += '<div class="sechead">단체 공통 비교 품목 <span>탭해서 고르기</span></div>';
    if (!teamActive.length) html += '<p class="empty-note">관리자 설정으로 숨긴 품목이에요.</p>';
    teamActive.forEach(function (it) { html += pickRowHTML(it, !!pending[it.id]); });

    html += '<div class="sechead">개인 자유 장비 <span>분리 표기</span></div>';
    if (!persActive.length) html += '<p class="empty-note">관리자 설정으로 숨긴 품목이에요.</p>';
    persActive.forEach(function (it) { html += pickRowHTML(it, !!pending[it.id]); });

    html += '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>';

    $('tabBody').innerHTML = html;
    updateOurLive();
  }

  function updateOurLive() {
    var pending = getPending();
    var t = calcPending(pending);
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
    setT('ourTeam', LV.fmt(t.team));
    setT('ourPersonal', LV.fmt(t.personal));
    setT('ourLow', LV.fmt(t.low));
    setT('ourHigh', LV.fmt(t.high));
    setT('ourGearLine', appliedGearLine());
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
    var curTab = LV.tabById(S.tab);
    var curTier = (curTab && curTab.tier !== 'our' && curTab.tier !== 'vote') ? curTab.tier : 'avg';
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
      (it.badge ? '<p class="bm-state">상태 · ' + esc(it.badge) + '</p>' : '') +
      '<div class="bm-rows">' + rows + '</div>' +
      (it.splitNote ? '<p class="footnote">' + esc(LV.COPY.splitNote) + '</p>' : '') +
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
        '<p class="admin-hint" style="text-align:center;margin:4px 0 0">점선 얼굴 모양 안에 사진을 끌어서 맞추고, 슬라이더로 크기를 조절하세요.</p>' +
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

  /* 사진 편집 캔버스 — 실측 얼굴 실루엣(face-mask.png)과 같은 좌표계로 안내선을 그린다 */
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

    var k = W / FACE.size;
    var ox = -(FACE.cx - FACE.size / 2) * k;
    var oy = -(FACE.cy - FACE.size / 2) * k;
    // darken outside the measured face silhouette
    if (faceMaskImg) {
      var tmp = document.createElement('canvas'); tmp.width = W; tmp.height = H;
      var tctx = tmp.getContext('2d');
      tctx.fillStyle = 'rgba(9, 24, 60, .48)';
      tctx.fillRect(0, 0, W, H);
      tctx.globalCompositeOperation = 'destination-out';
      tctx.drawImage(faceMaskImg, ox, oy, 1024 * k, 1536 * k);
      tctx.globalCompositeOperation = 'source-over';
      ctx.drawImage(tmp, 0, 0);
    } else {
      ctx.save();
      ctx.beginPath(); ctx.rect(0, 0, W, H);
      ctx.ellipse(W / 2, H * 0.5, W * 0.37, H * 0.27, 0, 0, Math.PI * 2, true);
      ctx.fillStyle = 'rgba(9, 24, 60, .48)'; ctx.fill('evenodd');
      ctx.restore();
    }
    // dashed outline of the face silhouette
    if (faceGuideImg) ctx.drawImage(faceGuideImg, ox, oy, 1024 * k, 1536 * k);
    // eye-level hint line (stage y ≈ 272)
    var eyeY = (272 - (FACE.cy - FACE.size / 2)) / FACE.size * H;
    ctx.beginPath(); ctx.moveTo(W * 0.25, eyeY); ctx.lineTo(W * 0.75, eyeY);
    ctx.strokeStyle = 'rgba(255,255,255,.85)'; ctx.lineWidth = W * 0.008; ctx.setLineDash([W * 0.03, W * 0.024]); ctx.stroke(); ctx.setLineDash([]);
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
      '<p class="admin-hint">' + esc(LV.COPY.adminOff) + ' (슬라이더를 움직이면 아바타에 바로 보여요)</p>';

    LV.ITEMS.forEach(function (it) {
      var on = S.active[it.id] !== false;
      var g = S.gear[it.id];
      var grpLabel = it.group === 'owned' ? '보유' : (it.group === 'team' ? '단체' : '개인');
      var builtin = !!LV.GEAR_FILES[it.id];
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
      } else if (builtin) {
        html += '<span class="custom-note builtin">✓ 3D 기본 레이어 내장</span>' +
          '<button type="button" class="btn soft" data-aup="' + it.id + '">이미지로 덮어쓰기</button>';
      } else {
        html += (it.badge ? '<span class="custom-note pending">' + esc(it.badge) + '</span>' : '') +
          '<button type="button" class="btn soft" data-aup="' + it.id + '">이미지 넣기</button>';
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
    gearOrig = {}; pendingSel = null; adminPreview = null;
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
  function svgElementToImage(svgEl) {
    var cloneEl = svgEl.cloneNode(true);
    cloneEl.setAttribute('width', '1024'); cloneEl.setAttribute('height', '1536');
    cloneEl.setAttribute('xmlns', 'http://www.w3.org/2000/svg');
    var xml = new XMLSerializer().serializeToString(cloneEl);
    var blob = new Blob([xml], { type: 'image/svg+xml;charset=utf-8' });
    return loadImg(URL.createObjectURL(blob));
  }

  var cardBusy = false;
  function saveCard() {
    if (cardBusy) return;
    cardBusy = true;
    toast('카드를 만드는 중…');
    var p = currentPlayer();
    var bgSrc = (S.bg === 'wood') ? 'assets/locker-room-wood.png' : 'assets/locker-room-blue.png';

    (async function () {
      var bgImg = await loadImg(bgSrc);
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

      // avatar stage (2:3) — draw the same HTML layers in z-order
      var aw = 730, ah = 1095, ax = (W - aw) / 2, ay = 96;
      var stageEl = $('stage');
      var layerEls = Array.prototype.slice.call(stageEl.querySelectorAll('.stage-layer'));
      layerEls.sort(function (a, b) { return (parseInt(getComputedStyle(a).zIndex, 10) || 0) - (parseInt(getComputedStyle(b).zIndex, 10) || 0); });
      var maskImg = null;
      for (var i = 0; i < layerEls.length; i++) {
        var el = layerEls[i];
        if (el.classList.contains('face-layer')) {
          if (!maskImg) { try { maskImg = await loadImg('assets/face-mask.png'); } catch (e) { maskImg = null; } }
          var fImg = el.querySelector('.face-img');
          if (!fImg) continue;
          var photo = await loadImg(fImg.getAttribute('src'));
          var off = document.createElement('canvas'); off.width = 1024; off.height = 1536;
          var offCtx = off.getContext('2d');
          var fx = (parseFloat(fImg.style.left) || 0) / 100 * 1024;
          var fy = (parseFloat(fImg.style.top) || 0) / 100 * 1536;
          var fw = (parseFloat(fImg.style.width) || 0) / 100 * 1024;
          var fh = (parseFloat(fImg.style.height) || 0) / 100 * 1536;
          offCtx.drawImage(photo, fx, fy, fw, fh);
          if (maskImg) {
            offCtx.globalCompositeOperation = 'destination-in';
            offCtx.drawImage(maskImg, 0, 0, 1024, 1536);
            offCtx.globalCompositeOperation = 'source-over';
          }
          ctx.drawImage(off, ax, ay, aw, ah);
        } else if (el.tagName === 'IMG') {
          if (el.classList.contains('face-guide')) continue;
          var im = await loadImg(el.getAttribute('src'));
          if (el.classList.contains('layer-custom')) {
            var cx = (parseFloat(el.style.left) || 0) / 100 * 1024;
            var cyy = (parseFloat(el.style.top) || 0) / 100 * 1536;
            var cw = (parseFloat(el.style.width) || 0) / 100 * 1024;
            var ch = (parseFloat(el.style.height) || 0) / 100 * 1536;
            ctx.drawImage(im, ax + cx / 1024 * aw, ay + cyy / 1536 * ah, cw / 1024 * aw, ch / 1536 * ah);
          } else {
            ctx.save();
            if (el.classList.contains('av-base')) { ctx.shadowColor = 'rgba(8,24,62,.35)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 18; }
            ctx.drawImage(im, ax, ay, aw, ah);
            ctx.restore();
          }
        } else if (el.tagName === 'svg') {
          var svgImg = await svgElementToImage(el);
          ctx.drawImage(svgImg, ax, ay, aw, ah);
        }
      }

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

      var blob = await new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png'); });
      downloadBlob(blob, 'LVUPBC_' + p.name + '_' + p.number + (S.view === 'back' ? '_뒤' : '') + '.png');
      toast('카드를 저장했어요!');
    })().catch(function (err) {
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

  function preloadAssets() {
    loadImg('assets/locker-room-blue.png').catch(function () {});
    loadImg('assets/locker-room-wood.png').catch(function () {});
    loadImg('assets/face-mask.png').then(function (im) { faceMaskImg = im; }).catch(function () {});
    loadImg('assets/face-guide.png').then(function (im) { faceGuideImg = im; }).catch(function () {});
    // 13종 3D 장비 PNG 워밍업
    Object.keys(LV.GEAR_FILES).forEach(function (id) {
      var f = LV.GEAR_FILES[id];
      loadImg('assets/gear/gear-' + f + '-front.png').catch(function () {});
      if (!LV.FRONT_ONLY[id]) loadImg('assets/gear/gear-' + f + '-back.png').catch(function () {});
    });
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
    $('btnCard').addEventListener('click', saveCard);
    $('btnPrevTeam').addEventListener('click', function () { stepTeam(-1); });
    $('btnNextTeam').addEventListener('click', function () { stepTeam(1); });
    $('applyDock').addEventListener('click', function (e) {
      if (e.target.closest('#btnApply')) applyPicks();
    });
    $('stageWrap').addEventListener('click', function (e) {
      if (e.target.closest('#faceHint')) openFaceStudio();
    });
    $('squadGrid').addEventListener('click', onSquadClick);
    $('tabs').addEventListener('click', onTabClick);
    $('tabBody').addEventListener('click', onTabBodyClick);
    $('hiddenFile').addEventListener('change', onHiddenFileChange);
    var mr = $('modalRoot');
    mr.addEventListener('click', onModalClick);
    mr.addEventListener('input', onModalInput);
    mr.addEventListener('keydown', onModalKeydown);
    mr.addEventListener('change', onModalInput);

    window.addEventListener('resize', function () { fitStage(); });
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { fitStage(); }).observe($('stageWrap')); } catch (e) {}
    }
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 120); });

    showScreen('intro');
    renderSquad();
    preloadAssets();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // expose a tiny debug hook for automated tests
  window.__LV = {
    state: function () { return S; },
    modal: function () { return modalType; },
    face: FACE
  };
})();
