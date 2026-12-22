/* LVUPBC Locker Room v2.3 — full-size showroom lobby
   · corridor left→right: A팀 (LOW·취미반) ← 우리팀 LVUPBC (default) → B팀 (MIDDLE·정식시합 참가팀) → C팀 (HIGH·전국 상위팀)
   · modes 전체 / 타자 / 수비 (수비=모자, 타자=헬멧) · clothing top chips (풀오버/바람막이/야구잠바/유니폼) on all 3 modes
   · 실시간 가중치 부상 예방체크 status bar (B팀 기본 20종=100% SAFE · C팀>100% VERY SAFE · 우리팀 경고 · A팀 위험)
   · 전체 탭: 23종 아이콘 인디케이터 (포함=컬러 · 미포함=흐림) · 우리팀만 탭으로 예시 착용 ON/OFF (+@ delta)
   · locker: view-only (1탭 = 상세 모달) · secret 7-tap = 기본 적용 ON↔OFF 즉시 토글 for the active team (all 4 teams)
   · every price · count · 구성 · 1안 diff · 부상 예방체크 recalcs live from S.included (localStorage lvupbc_locker_v23)
   · history/popstate: #lv-locker / #lv-vote / #lv-modal / #lv-admin / #lv-face / #lv-pin — Android back closes only the topmost layer */
(function () {
  'use strict';

  var STORAGE_KEY = 'lvupbc_locker_v23';
  var S = null;
  var adminPreview = null;
  var modalType = null;          // layer 1 type: locker | vote | admin | face | pin | confirm-reset
  var layer2Type = null;         // layer 2 type: item | delpin | edit | del
  var editCtx = null;
  var popId = null;
  var gearOrig = {};
  var fileHandler = null;
  var uidN = 0;
  // locker secret gesture: 7 fast consecutive taps on a tile (<=500ms gap) → immediate 기본 적용 ON↔OFF toggle;
  // 1~6 taps settle 520ms after the last tap → item detail modal
  var tapState = null;          // { id, count, last, timer }
  var TAP_GAP = 500;
  var TAP_SETTLE = 520;

  // history back-stack for layers (Android / browser back closes only the topmost layer)
  var histStack = [];            // [{ token, layer }]
  var histSeq = 0;
  var closingFromPop = false;

  // face studio working vars
  var facePhoto = null;
  var faceEdit = { z: 1, tx: 0, ty: 0 };
  var faceDrag = null;
  var faceMaskImg = null;        // sharp measured silhouette (editor shading)
  var faceGuideImg = null;       // dashed silhouette outline

  // measured blank-skin face boundary of avatar-front-v3.png (1024×1536)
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
  function fmtPct(p) { return (p % 1 === 0 ? String(p) : p.toFixed(1)) + '%'; }

  var toastTimer = null;
  function toast(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () { t.classList.remove('show'); }, 2100);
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
  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    var st = clone(LV.DEFAULTS);

    // single clean default locker (#99 유망주) — stale extra test players are dropped, only face is kept
    var keepFace = (Array.isArray(raw.players) && raw.players[0] && typeof raw.players[0].face === 'string') ? raw.players[0].face : null;
    st.players = [{ id: 'p1', name: '유망주', number: '99', face: keepFace }];
    st.activePlayer = 'p1';

    if (raw.bg === 'blue' || raw.bg === 'wood') st.bg = raw.bg;
    if (raw.view === 'front' || raw.view === 'back') st.view = raw.view;
    if (LV.TEAM_ORDER.indexOf(raw.tab) < 0) st.tab = 'our';
    if (['all', 'batter', 'defense'].indexOf(raw.mode) < 0) st.mode = 'all';
    if (!LV.catById(raw.cat)) st.cat = 'basic';
    st.topByTeam = (raw.topByTeam && typeof raw.topByTeam === 'object') ? raw.topByTeam : {};
    ['a', 'b', 'c', 'our'].forEach(function (tid) {
      var v = st.topByTeam[tid];
      if (v && ['none', 'windbreaker', 'pullover', 'jacket', 'tracksuit'].indexOf(v) < 0) delete st.topByTeam[tid];
    });
    if (!/^\d{4}$/.test(String(raw.adminPin || ''))) st.adminPin = '0000';
    if (!Array.isArray(raw.votes) || raw.votes.length !== 4) st.votes = [0, 0, 0, 0];
    st.votes = st.votes.map(function (n) { return Math.max(0, parseInt(n, 10) || 0); });
    if (typeof raw.myVote !== 'number' || raw.myVote < 0 || raw.myVote > 3) st.myVote = null; else st.myVote = raw.myVote;
    var rawBoard = Array.isArray(raw.board) ? raw.board : [];
    st.board = rawBoard.filter(function (c) { return c && typeof c.text === 'string'; });
    st.helperDismissed = raw.helperDismissed === true;

    // per-team included sets (all 4 teams, editable via locker 7/8 taps) — defaults from data.js
    st.included = {};
    LV.TEAM_ORDER.forEach(function (tid) {
      var t = LV.teamById(tid);
      var def = (tid === 'our') ? LV.DEFAULT_OUR_ON : (t.included || []);
      var arr = def.slice();
      if (raw.included && Array.isArray(raw.included[tid])) {
        arr = [];
        raw.included[tid].forEach(function (id) { if (LV.byId(id) && arr.indexOf(id) < 0) arr.push(id); });
      }
      st.included[tid] = LV.ITEMS.filter(function (it) { return arr.indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
    });
    // our team: showroom 예시 착용 (non-included items previewed on avatar · not counted in 기본 금액)
    st.preview = LV.emptyPreview();
    if (raw.preview && typeof raw.preview === 'object') {
      LV.ITEMS.forEach(function (it) { if (raw.preview[it.id] === true) st.preview[it.id] = true; });
    }
    st.active = LV.emptyActive();
    if (raw.active && typeof raw.active === 'object') {
      LV.ITEMS.forEach(function (it) { if (typeof raw.active[it.id] === 'boolean') st.active[it.id] = raw.active[it.id]; });
    }
    st.gear = (raw.gear && typeof raw.gear === 'object') ? raw.gear : {};
    Object.keys(st.gear).forEach(function (id) {
      var g = st.gear[id];
      if (!g || typeof g.img !== 'string' || !g.img || !LV.byId(id)) { delete st.gear[id]; return; }
      g.scale = (typeof g.scale === 'number' && g.scale > 0) ? g.scale : 1;
      g.ox = typeof g.ox === 'number' ? g.ox : 0;
      g.oy = typeof g.oy === 'number' ? g.oy : 0;
      g.iw = g.iw || 1; g.ih = g.ih || 1;
    });
    return st;
  }

  var saveWarned = false;
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); }
    catch (e) {
      if (!saveWarned) { saveWarned = true; toast('기기 저장 공간이 부족해요. 이미지를 줄이거나 정리해 주세요.'); }
    }
  }
  function currentPlayer() { return S.players[0]; }

  // ───────────────────────── team / bundle helpers ─────────────────────────
  function isOurTab(tabId) {
    var t = LV.teamById(tabId || S.tab);
    return !!(t && !t.included);
  }
  /* team's active included array (all 4 teams live from S.included; our team respects ADMIN active) */
  function includedOf(tabId) {
    var tid = tabId || S.tab;
    var t = LV.teamById(tid);
    if (!t) return [];
    var arr = (S.included && S.included[tid]) ? S.included[tid] : ((tid === 'our') ? LV.DEFAULT_OUR_ON : (t.included || []));
    return LV.ITEMS.filter(function (it) {
      if (arr.indexOf(it.id) < 0) return false;
      if (tid === 'our' && S.active[it.id] === false) return false;
      return true;
    }).map(function (it) { return it.id; });
  }
  function teamIncluded(tabId) { return includedOf(tabId); }
  function teamCount(tabId) { return includedOf(tabId).length; }
  /* 우리팀: 기본 확정 금액에 반영되는 품목 (기본 적용 ON) */
  function ourPricedList() { return includedOf('our'); }
  /* 우리팀: 쇼룸 예시 착용 중인 기본 미포함 품목 (금액은 +@ delta로 미리보기) */
  function ourPreviewList() {
    var inc = includedOf('our');
    var out = [];
    LV.ITEMS.forEach(function (it) {
      if (S.active[it.id] === false) return;
      if (inc.indexOf(it.id) >= 0) return;
      if (S.preview[it.id]) out.push(it.id);
    });
    return out;
  }
  /* 우리팀: 아바타에 실제로 입혀진 품목 (기본 적용 + 예시 착용) */
  function ourWornList() { return includedOf('our').concat(ourPreviewList()); }
  function teamTotal(tabId) {
    var tid = tabId || S.tab;
    var t = LV.teamById(tid);
    if (!t) return 0;
    return includedOf(tid).reduce(function (a, id) { return a + LV.byId(id)[t.priceKey]; }, 0);
  }
  function teamDescLine(t) {
    if (!t || !t.desc) return '';
    return t.desc + (t.level ? ' · ' + t.level : '');
  }
  function safetyOf(tabId) {
    var ids = teamIncluded(tabId || S.tab);
    var pts = LV.safetyPoints(ids);
    var pct = LV.safetyPct(ids);
    return { pts: pts, pct: pct, grade: LV.safetyGrade(pct) };
  }
  /* 트레이닝(상·하의 일체형 레이어) 사용 가능 여부: 팀 기본 포함이거나 우리팀 예시 착용 중 */
  function hasTracksuit(tabId, inc) {
    tabId = tabId || S.tab;
    inc = inc || teamIncluded(tabId);
    if (tabId === 'our') inc = inc.concat(ourPreviewList());
    return inc.indexOf('tracksuit_top') >= 0 || inc.indexOf('tracksuit_bottom') >= 0;
  }
  function currentTopOuter(tabId, inc) {
    tabId = tabId || S.tab;
    inc = inc || teamIncluded(tabId);
    if (tabId === 'our') inc = inc.concat(ourPreviewList());
    var t = LV.teamById(tabId);
    var chosen = S.topByTeam ? S.topByTeam[tabId] : null;
    if (chosen === 'none') return null;
    if (chosen === 'tracksuit') {
      if (inc.indexOf('tracksuit_top') >= 0 || inc.indexOf('tracksuit_bottom') >= 0) return 'tracksuit';
    } else if (chosen && inc.indexOf(chosen) >= 0) return chosen;
    if (t && t.defaultTop && t.defaultTop !== 'none' && inc.indexOf(t.defaultTop) >= 0) return t.defaultTop;
    var cands = ['pullover', 'windbreaker', 'jacket'];
    for (var i = 0; i < cands.length; i++) if (inc.indexOf(cands[i]) >= 0) return cands[i];
    return null;
  }
  function computeWear(tabId) {
    tabId = tabId || S.tab;
    var inc = teamIncluded(tabId);
    var worn = (tabId === 'our') ? inc.concat(ourPreviewList()) : inc;   /* 예시 착용은 우리팀 아바타에만 */
    function has(id) { return worn.indexOf(id) >= 0; }
    var top = currentTopOuter(tabId);
    var wear = {};
    if (has('shoes')) wear.shoes = true;
    if (has('backpack') && S.mode === 'all') wear.backpack = true;   /* 백팩은 전체 모드에서만 착용 표시 */
    if (top) wear[top] = true;                                       /* top === 'tracksuit' → 상·하의 일체 트레이닝 레이어 */
    if (S.mode === 'all') {
      /* v2.3.2: 전체 모드에서도 착용(worn) 중인 보호·개인 장비 레이어를 모두 즉시 마운트 */
      ['batglove', 'elbow', 'leg', 'sliding', 'glove', 'bat'].forEach(function (id) { if (has(id)) wear[id] = true; });
      /* 타자 헬멧은 우리팀에서 예시 착용으로 직접 켰을 때만 모자 대신 표시 (A/B/C 기본 전체 모드는 모자 유지) */
      var helmetPreviewed = (tabId === 'our') && !!(S.preview && S.preview.helmet) && has('helmet');
      if (helmetPreviewed) wear.helmet = true;
      else if (has('hat')) wear.hat = true;
    } else if (S.mode === 'batter') {
      ['batglove', 'elbow', 'leg'].forEach(function (id) { if (has(id)) wear[id] = true; });
      if (has('helmet')) wear.helmet = true;                          /* 타자 모드 기본 = 타자 헬멧 */
      else if (has('hat')) wear.hat = true;
      if (has('sliding')) wear.sliding = true;
    } else {
      if (has('glove')) wear.glove = true;
      if (has('hat')) wear.hat = true;                                /* 수비 모드 기본 = 모자 */
    }
    Object.keys(S.gear || {}).forEach(function (id) {
      if (has(id) && S.gear[id] && S.gear[id].img) wear[id] = true;
    });
    return { inc: inc, top: top, wear: wear };
  }
  function modeVisible(it) {
    if (S.mode === 'all') return true;
    if (S.mode === 'batter') return it.tag === 'batter';
    return it.tag === 'defense';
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
  function applyTeamTone() {
    var cl = document.body.classList;
    ['team-a', 'team-b', 'team-c', 'team-our'].forEach(function (c) { cl.remove(c); });
    var tone = S.tab || 'our';
    cl.add('team-' + tone);
    var meta = document.querySelector('meta[name="theme-color"]');
    var t = LV.teamById(tone);
    if (meta && t) meta.setAttribute('content', t.color);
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

  /* TEAM A/B/C chest patch — positioned to completely cover the LVUPBC lettering per outerwear */
  var PATCH_GEOM = {
    none:        { x: 395, y: 501, w: 234, h: 78 },
    pullover:    { x: 385, y: 497, w: 260, h: 72 },
    windbreaker: { x: 403, y: 490, w: 216, h: 67 },
    jacket:      { x: 394, y: 497, w: 236, h: 77 }
  };
  function chestPatchSVG(team, top) {
    var g = PATCH_GEOM[top || 'none'] || PATCH_GEOM.none;
    var cx = g.x + g.w / 2;
    var fs = 34;
    var ty = g.y + g.h / 2 + fs * 0.35;
    var label = 'TEAM ' + team.id.toUpperCase();
    return '<svg class="stage-layer patch-layer" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" data-patch="' + team.id + '" style="z-index:' + LV.Z_PATCH + '">' +
      '<rect x="' + g.x + '" y="' + g.y + '" width="' + g.w + '" height="' + g.h + '" rx="15" fill="' + team.patchFill + '" stroke="' + team.patchStroke + '" stroke-width="4"/>' +
      '<rect x="' + (g.x + 6) + '" y="' + (g.y + 6) + '" width="' + (g.w - 12) + '" height="' + (g.h - 12) + '" rx="10" fill="none" stroke="' + team.patchStroke + '" stroke-opacity=".5" stroke-width="2" stroke-dasharray="6 5"/>' +
      '<text x="' + r1(cx) + '" y="' + r1(ty) + '" text-anchor="middle" font-size="' + fs + '" font-weight="900" font-family="' + NUM_FONT + '" fill="' + team.patchText + '" letter-spacing="1.5">' + label + '</text>' +
      '</svg>';
  }

  /* cw = { inc, top, wear } — null for mini/clean avatar */
  function stageHTML(player, view, cw, opts) {
    opts = opts || {};
    var uid = 'u' + (++uidN);
    var layers = [];
    var team = LV.teamById(opts.teamId || S.tab) || LV.TEAMS[S.tab];

    // 1) base avatar (z 10)
    layers.push({ z: LV.Z_BASE, html: '<img class="stage-layer img av-base" data-layer="base" src="assets/avatar-' + view + '.png" alt="" draggable="false" style="z-index:' + LV.Z_BASE + '">' });

    // 2) face photo (soft-feathered mask) or clean dashed silhouette guide (z 15)
    if (view === 'front' && !opts.noFace) {
      if (player.face) {
        layers.push({ z: LV.Z_FACE, html: faceLayerHTML(player.face) });
      } else if (!opts.mini) {
        layers.push({ z: LV.Z_FACE, html: '<img class="stage-layer img face-guide" data-face-guide src="assets/face-guide.png" alt="" draggable="false" style="z-index:' + LV.Z_FACE + '">' });
      }
    }

    // 3) gear layers
    if (cw && cw.wear && !opts.noWear) {
      Object.keys(cw.wear).forEach(function (id) {
        if (!cw.wear[id]) return;
        var g = S.gear[id];
        if (g && g.img) {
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
        if (!file) return;
        if (view === 'back' && LV.FRONT_ONLY[id]) return;
        var z = LV.GEAR_Z[id] || 50;
        var extra = '';
        if (id === 'batglove' && cw.wear.sliding) extra = ' clip-left';
        layers.push({ z: z, html: '<img class="stage-layer img gear layer-' + id + extra + '" data-gear="' + id + '" data-view="' + view + '" src="assets/gear/gear-' + file + '-' + view + '.png" alt="" draggable="false" style="z-index:' + z + '">' });
      });
    }

    // 4) number overlay (z 35) — front chest number / back jersey number
    if (!opts.noNumber) {
      layers.push({ z: LV.Z_NUM, html: '<svg class="stage-layer num-layer' + (view === 'back' ? ' num-back' : '') + '" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="z-index:' + LV.Z_NUM + '">' + numberSVG(view, player.number) + '</svg>' });
    }

    // 5) TEAM A/B/C chest patch (front only, covers LVUPBC lettering; z 38) — 트레이닝 레이어 위에는 붙이지 않음
    if (view === 'front' && !opts.mini && !opts.noPatch && team && team.included && !(cw && cw.top === 'tracksuit')) {
      layers.push({ z: LV.Z_PATCH, html: chestPatchSVG(team, cw ? cw.top : null) });
    }

    // 6) backpack number badge (z 95) on the back when backpack is worn
    if (view === 'back' && cw && cw.wear && cw.wear.backpack && !opts.noNumber) {
      layers.push({ z: LV.Z_BADGE, html: '<svg class="stage-layer badge-layer" viewBox="0 0 1024 1536" preserveAspectRatio="xMidYMid meet" aria-hidden="true" style="z-index:' + LV.Z_BADGE + '">' + backpackBadgeSVG(player.number) + '</svg>' });
    }

    layers.sort(function (a, b) { return a.z - b.z; });
    var label = player.number + '번 ' + player.name + ' ' + (view === 'front' ? '앞면' : '뒷면') + ' 아바타';
    return '<div class="stage-inner" role="img" aria-label="' + esc(label) + '" data-view="' + view + '" data-uid="' + uid + '">' +
      layers.map(function (l) { return l.html; }).join('') + '</div>';
  }

  // ───────────────────────── squad locker (single default locker) ─────────────────────────
  function renderSquad() {
    var p = S.players[0];
    $('squadGrid').innerHTML = '<button type="button" class="locker-card' + (popId === p.id ? ' pop' : '') + '" data-player="' + esc(p.id) + '" aria-label="' + esc(p.number + '번 ' + p.name + ' 라커룸 열기') + '">' +
      '<div class="mini"><div class="stage">' + stageHTML(p, 'front', null, { mini: true, noNumber: true, noPatch: true, noWear: true }) + '</div></div>' +
      '<div class="meta"><span class="num">' + esc(p.number) + '번</span><span class="nm">' + esc(p.name) + '</span></div>' +
      '</button>';
    popId = null;
  }

  function openPlayer(id) {
    if (!S.players.some(function (p) { return p.id === id; })) return;
    S.activePlayer = 'p1'; S.view = 'front';
    save();
    showScreen('personal');
    renderPersonal();
  }

  // ───────────────────────── personal showroom ─────────────────────────
  function renderPersonal() {
    var p = currentPlayer();
    $('pBadge').innerHTML = '<span class="pn">' + esc(p.number) + '번</span><span class="pname">' + esc(p.name) + '</span>';
    updateFlipUI();
    renderAllShowroom();
    fitStage();
  }

  function renderAllShowroom() {
    applyTeamTone();
    renderCorridor();
    renderModeBar();
    renderOuterBar();
    renderShowcase();
    updateStage();
    renderSafetyBar();
    renderSummary();
    updateFaceBtn();
    placeFlipBtn();
  }

  function updateFlipUI() {
    document.querySelectorAll('#btnFlip .fv').forEach(function (el) {
      el.classList.toggle('on', el.dataset.view === S.view);
    });
  }
  function updateFaceBtn() {
    var btn = $('btnFace'); if (!btn) return;
    var hasFace = !!currentPlayer().face;
    btn.classList.toggle('has-face', hasFace);
    btn.setAttribute('aria-label', hasFace ? '얼굴 사진 바꾸기' : '얼굴 사진 끼우기');
  }

  function updateStage() {
    var p = currentPlayer();
    var cw = computeWear(S.tab);
    var st = $('stage');
    st.innerHTML = stageHTML(p, S.view, cw, {});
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
    var h = Math.max(160, Math.min(H, W * 1.5));
    st.style.height = h + 'px';
    placeFlipBtn();
  }

  /* 앞/뒤 flip button — placed on the RIGHT side of the avatar hat/head, clear of the right showcase column */
  function placeFlipBtn() {
    var wrap = $('stageWrap'), st = $('stage'), btn = $('btnFlip');
    if (!wrap || !st || !btn) return;
    var wr = wrap.getBoundingClientRect(), sr = st.getBoundingClientRect();
    if (!wr.width || !sr.width) return;
    var bw = btn.offsetWidth || 46;
    // avatar cap/head right edge ≈ 63.7% of stage width
    var headRight = (sr.left - wr.left) + sr.width * 0.637;
    var maxRight = wr.width - 6;
    var showR = $('showRight');
    if (showR && showR.querySelector('.sc-card')) {
      var rr = showR.getBoundingClientRect();
      if (rr.width > 0) maxRight = Math.min(maxRight, (rr.left - wr.left) - 4);
    }
    var left = headRight + 5;
    if (left + bw > maxRight) left = maxRight - bw;
    if (left < 2) left = 2;
    var top = (sr.top - wr.top) + sr.height * 0.105;
    btn.style.left = Math.round(left) + 'px';
    btn.style.top = Math.round(top) + 'px';
  }

  function renderCorridor() {
    var team = LV.teamById(S.tab);
    var main = $('corrMain'), sub = $('corrSub');
    if (!main || !team) return;
    main.textContent = team.order + ' / 4 · ' + team.labelFull;
    if (sub) sub.textContent = teamCount(S.tab) + '종 · ' + LV.fmt(teamTotal(S.tab));
  }

  function renderModeBar() {
    document.querySelectorAll('#modeBar [data-mode]').forEach(function (b) {
      var on = b.dataset.mode === S.mode;
      b.classList.toggle('on', on);
      b.setAttribute('aria-selected', on ? 'true' : 'false');
    });
  }

  /* 의류 상의(겉옷 우선 전환 칩): 풀오버 / 바람막이 / 야구잠바 / 트레이닝 / 유니폼 — 항상 전체 모드 탭과 무관하게 노출 */
  function outerChipsHTML() {
    var isOur = isOurTab(S.tab);
    var inc = teamIncluded(S.tab);
    var top = currentTopOuter(S.tab, inc);
    var list = ['pullover', 'windbreaker', 'jacket'];
    var trOn = isOur
      ? (S.active.tracksuit_top !== false || S.active.tracksuit_bottom !== false)
      : hasTracksuit(S.tab, inc);
    if (isOur) list = list.filter(function (id) { return S.active[id] !== false; });
    else list = list.filter(function (id) { return inc.indexOf(id) >= 0; });
    if (trOn) list.push('tracksuit');
    var html = '<span class="outerlab">의류 상의</span>';
    list.forEach(function (id) {
      var on = id === top;
      var label = (id === 'tracksuit') ? (LV.GEAR_NAMES.tracksuit || '트레이닝') : LV.byId(id).name;
      html += '<button type="button" class="outerchip' + (on ? ' on' : '') + '" data-outer="' + id + '" aria-pressed="' + on + '">' + esc(label) + (on ? ' ✓' : '') + '</button>';
    });
    var uniformOn = !top;
    html += '<button type="button" class="outerchip' + (uniformOn ? ' on' : '') + '" data-outer="none" aria-pressed="' + uniformOn + '">유니폼' + (uniformOn ? ' ✓' : '') + '</button>';
    return html;
  }
  function renderOuterBar() {
    var bar = $('outerBar'); if (!bar) return;
    bar.innerHTML = outerChipsHTML();
  }

  function renderShowcase() {
    var l = $('showLeft'), r = $('showRight'); if (!l || !r) return;
    var inc = teamIncluded(S.tab);
    function has(id) { return inc.indexOf(id) >= 0; }
    var bar = $('allBar');
    var allMode = S.mode === 'all';
    if (bar) bar.hidden = !allMode;
    if (allMode) {
      /* 전체 탭: 23종 아이콘 인디케이터 (포함=컬러 · 미포함=흐림) — 사이드 쇼케이스는 숨긴다 */
      l.classList.remove('mini'); r.classList.remove('mini');
      l.innerHTML = ''; r.innerHTML = '';
      renderAllGrid();
      placeFlipBtn();
      return;
    }
    var left = [], right = [], mini = false;
    if (S.mode === 'batter') {
      mini = true;
      left = [
        { id: 'elbow', label: '팔꿈치', icon: 'assets/icons/icon-elbow-guard.png' },
        { id: 'leg', label: '정강이', icon: 'assets/icons/icon-leg-guard.png' }
      ];
      right = [
        { id: 'bat', label: '알벳', icon: 'assets/icons/icon-bat.png' },
        { id: 'sliding', label: '슬라이딩', icon: 'assets/icons/icon-sliding-mitt.png' }
      ];
    } else {
      left = [{ id: 'glove', label: '글러브', icon: 'assets/icons/icon-glove.png' }];
    }
    function cardHTML(c) {
      var avail = has(c.id);
      var label = avail ? c.label : c.label + ' 없음';
      var cls = 'sc-card' + (!avail ? ' dim' : '');
      return '<button type="button" class="' + cls + '" data-show-item="' + c.id + '" aria-label="' + esc(c.label + ' 상세 보기') + '">' +
        '<span class="sc-box"><img src="' + c.icon + '" alt="" draggable="false"></span>' +
        '<span class="sc-label">' + esc(label) + '</span></button>';
    }
    l.classList.toggle('mini', mini); r.classList.toggle('mini', mini);
    l.innerHTML = left.map(cardHTML).join('');
    r.innerHTML = right.map(cardHTML).join('');
    placeFlipBtn();
  }

  /* 전체 탭 23종 그리드: 포함=컬러 · 미포함=흐림 · 우리팀 예시 착용=적색 링 */
  function renderAllGrid() {
    var grid = $('allGrid'); if (!grid) return;
    var inc = teamIncluded(S.tab);
    var isOur = isOurTab(S.tab);
    var pv = isOur ? ourPreviewList() : [];
    var html = '';
    LV.ITEMS.forEach(function (it) {
      var included = inc.indexOf(it.id) >= 0;
      var previewing = isOur && !included && pv.indexOf(it.id) >= 0;
      var cls = 'aitem ' + (previewing ? 'pv' : (included ? 'inc' : 'exc'));
      var state = included ? '기본 적용' : (previewing ? '예시 착용 ON' : '미포함');
      html += '<button type="button" class="' + cls + '" data-all-item="' + it.id + '" aria-label="' + esc(it.name + ' · ' + state) + '" title="' + esc(it.name) + '">' +
        '<img src="' + it.icon + '" alt="" draggable="false">' +
        (previewing ? '<i class="pvtag">예시</i>' : '') + '</button>';
    });
    grid.innerHTML = html;
    var legend = $('allLegend');
    if (legend) legend.textContent = '포함 ' + inc.length + ' · 미포함 ' + (LV.ITEMS.length - inc.length) + (pv.length ? ' · 예시 ' + pv.length : '');
  }

  function renderSafetyBar() {
    var bar = $('safetyBar'); if (!bar) return;
    var sf = safetyOf(S.tab);
    bar.dataset.safetyPct = String(sf.pct);
    bar.dataset.safetyGrade = sf.grade.key;
    var g = $('safetyGrade'); if (g) { g.textContent = sf.grade.label; g.className = 'sbar-grade ' + sf.grade.key; }
    var p = $('safetyPct'); if (p) p.textContent = fmtPct(sf.pct);
    var fill = $('safetyFill'); if (fill) { fill.style.width = Math.max(4, Math.min(100, sf.pct)) + '%'; fill.className = 'sf-' + sf.grade.key; }
    var note = $('safetyNote'); if (note) note.textContent = LV.COPY.safetyNote;
  }

  function renderSummary() {
    var team = LV.teamById(S.tab); if (!team) return;
    var inc = teamIncluded(S.tab);
    var top = currentTopOuter(S.tab, inc);
    var topName = (top === 'tracksuit') ? (LV.GEAR_NAMES.tracksuit || '트레이닝') : (top ? LV.byId(top).name : '기본 유니폼');
    var modeLabel = { all: '전체 장비', batter: '타자 집중', defense: '수비 집중' }[S.mode];
    var mainTxt, subTxt;
    if (isOurTab(S.tab)) {
      var base = teamTotal('our');
      var pv = ourPreviewList();
      var delta = pv.reduce(function (a, id) { return a + LV.byId(id).avg; }, 0);
      mainTxt = '기본 ' + LV.fmt(base);
      subTxt = pv.length ? ('+@ +' + LV.fmt(delta) + ' = ' + LV.fmt(base + delta)) : (inc.length + '종');
      $('summaryBar').classList.toggle('has-preview', pv.length > 0);
    } else {
      mainTxt = LV.fmt(teamTotal(S.tab));
      subTxt = inc.length + '종';
      $('summaryBar').classList.remove('has-preview');
    }
    $('sumKicker').textContent = team.labelFull + ' · ' + topName + ' · ' + modeLabel;
    $('sumMain').textContent = mainTxt;
    $('sumSub').textContent = subTxt;
  }

  /* 트레이닝 예시 착용: 상·하의를 한 번에 ON/OFF (기어 레이어가 상·하의 일체형이라 쌍으로 다룬다) */
  function setTracksuitPreview(on) {
    if (!S.topByTeam) S.topByTeam = {};
    var topOn = on && S.active.tracksuit_top !== false;
    var botOn = on && S.active.tracksuit_bottom !== false;
    S.preview.tracksuit_top = topOn;
    S.preview.tracksuit_bottom = botOn;
    if (on && (topOn || botOn)) S.topByTeam.our = 'tracksuit';
    else if (S.topByTeam.our === 'tracksuit') delete S.topByTeam.our;
    return topOn || botOn;
  }

  /* 우리팀 예시 착용 ON/OFF (쇼룸 전체 탭 23종 그리드에서 호출) */
  function toggleOurPreview(id) {
    var it = LV.byId(id); if (!it || !isOurTab(S.tab)) return;
    if (S.active[id] === false) { toast('관리자 설정에서 꺼 둔 아이템이에요'); return; }
    if (teamIncluded('our').indexOf(id) >= 0) { openItemModal(id); return; }
    if (id === 'tracksuit_top' || id === 'tracksuit_bottom') {
      var trOn = !(S.preview.tracksuit_top || S.preview.tracksuit_bottom);
      setTracksuitPreview(trOn);
      save();
      renderAllShowroom();
      toast(it.name + (trOn ? ' · 예시 착용 ON' : ' · 예시 착용 OFF'));
      return;
    }
    var on = !S.preview[id];
    S.preview[id] = on;
    if (!S.topByTeam) S.topByTeam = {};
    if (on) {
      if (['windbreaker', 'pullover', 'jacket'].indexOf(id) >= 0) S.topByTeam.our = id;
    } else if (S.topByTeam.our === id) {
      delete S.topByTeam.our;
    }
    save();
    renderAllShowroom();
    toast(it.name + (on ? ' · 예시 착용 ON' : ' · 예시 착용 OFF'));
  }

  function setTeam(id) {
    if (!LV.teamById(id) || S.tab === id) return;
    S.tab = id;
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
  }
  function stepTeam(dir) {
    var order = LV.TEAM_ORDER;
    var i = order.indexOf(S.tab);
    if (i < 0) i = 0;
    var next = order[(i + dir + order.length) % order.length];
    setTeam(next);
  }

  function setMode(mode) {
    if (['all', 'batter', 'defense'].indexOf(mode) < 0 || S.mode === mode) return;
    S.mode = mode;
    var catChanged = false;
    if (modalType === 'locker') {
      var cur = LV.itemsByCat(S.cat).filter(modeVisible);
      if (!cur.length) {
        for (var i = 0; i < LV.CATS.length; i++) {
          if (LV.itemsByCat(LV.CATS[i].id).some(modeVisible)) { S.cat = LV.CATS[i].id; catChanged = true; break; }
        }
      }
    }
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(!catChanged);
  }

  function setTopOuter(id) {
    if (['none', 'windbreaker', 'pullover', 'jacket', 'tracksuit'].indexOf(id) < 0) return;
    if (!S.topByTeam) S.topByTeam = {};
    if (id === 'none') {
      S.topByTeam[S.tab] = 'none';
      save(); renderAllShowroom();
      if (modalType === 'locker') refreshLocker(true);
      toast('유니폼 상의로 전환했어요');
      return;
    }
    /* v2.3.2: 트레이닝 칩 — 상·하의 일체형 트레이닝 레이어(gear-tracksuit-front/back.png)를 한 번에 착용 */
    if (id === 'tracksuit') {
      var trName = LV.GEAR_NAMES.tracksuit || '트레이닝';
      if (isOurTab(S.tab)) {
        if (S.active.tracksuit_top === false && S.active.tracksuit_bottom === false) return;
        var inc0 = teamIncluded('our');
        var needTop = inc0.indexOf('tracksuit_top') < 0 && S.active.tracksuit_top !== false;
        var needBot = inc0.indexOf('tracksuit_bottom') < 0 && S.active.tracksuit_bottom !== false;
        if (needTop) S.preview.tracksuit_top = true;
        if (needBot) S.preview.tracksuit_bottom = true;
        S.topByTeam.our = 'tracksuit';
        save(); renderAllShowroom();
        if (modalType === 'locker') refreshLocker(true);
        toast(trName + ((needTop || needBot) ? ' · 예시 착용 ON' : '을(를) 맨 위에 입혔어요'));
        return;
      }
      var incT = teamIncluded(S.tab);
      if (incT.indexOf('tracksuit_top') < 0 && incT.indexOf('tracksuit_bottom') < 0) return;
      S.topByTeam[S.tab] = 'tracksuit';
      save(); renderAllShowroom();
      if (modalType === 'locker') refreshLocker(true);
      toast(trName + '을(를) 맨 위에 입혔어요');
      return;
    }
    if (isOurTab(S.tab)) {
      if (S.active[id] === false) return;
      var inBase = teamIncluded('our').indexOf(id) >= 0;
      if (!inBase) {
        S.preview[id] = true;
        S.topByTeam[S.tab] = id;
        save(); renderAllShowroom();
        if (modalType === 'locker') refreshLocker(true);
        toast(LV.byId(id).name + ' · 예시 착용 ON');
        return;
      }
      S.topByTeam[S.tab] = id;
      save(); renderAllShowroom();
      if (modalType === 'locker') refreshLocker(true);
      toast(LV.byId(id).name + '을(를) 맨 위에 입혔어요');
      return;
    }
    var inc = teamIncluded(S.tab);
    if (inc.indexOf(id) < 0) return;
    S.topByTeam[S.tab] = id; save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    toast(LV.byId(id).name + '을(를) 맨 위에 입혔어요');
  }

  // ───────────────────────── modal layers + history back-stack ─────────────────────────
  function layerEl(n) { return $('layer' + n); }

  /* real hash fragment per layer so Android hardware/bottom back (Chrome·Samsung Internet·KakaoTalk) reverts it reliably */
  var LAYER_HASH = {
    locker: 'lv-locker', vote: 'lv-vote', item: 'lv-modal', admin: 'lv-admin', face: 'lv-face', pin: 'lv-pin'
  };
  function hashForType(type) { return LAYER_HASH[type] || 'lv-modal'; }

  function pushLayerHistory(n, type) {
    var token = 'lv' + (++histSeq);
    var h = hashForType(type);
    histStack.push({ token: token, layer: n, hash: h });
    try { history.pushState({ lvToken: token, lvLayer: n, lvHash: h }, '', '#' + h); } catch (e) {}
  }
  /* same layer re-rendered (e.g. PIN → ADMIN, modal type change): keep one entry, swap the hash */
  function updateLayerHistoryHash(n, type) {
    for (var i = histStack.length - 1; i >= 0; i--) {
      if (histStack[i].layer === n) {
        var h = hashForType(type);
        histStack[i].hash = h;
        try { history.replaceState({ lvToken: histStack[i].token, lvLayer: n, lvHash: h }, '', '#' + h); } catch (e) {}
        return;
      }
    }
  }

  function openLayer(n, innerHTML, opts) {
    opts = opts || {};
    var root = $('modalRoot');
    var existed = !!layerEl(n);
    var old = layerEl(n); if (old) old.remove();
    var overlayCls = 'overlay' + (opts.center ? ' center' : '') + (opts.overlayClass ? ' ' + opts.overlayClass : '');
    var sheetCls = 'sheet' + (opts.center ? ' center' : '') + (opts.sheetClass ? ' ' + opts.sheetClass : '');
    var wrap = document.createElement('div');
    wrap.id = 'layer' + n; wrap.className = 'layerwrap';
    wrap.innerHTML = '<div class="' + overlayCls + '" data-overlay="' + n + '"><div class="' + sheetCls + '" role="dialog" aria-modal="true">' + innerHTML + '</div></div>';
    if (n === 1 && layerEl(2)) root.insertBefore(wrap, layerEl(2));
    else root.appendChild(wrap);
    root.classList.add('open');
    if (n === 1) modalType = opts.type || null;
    if (n === 2) layer2Type = opts.type || null;
    if (!existed) pushLayerHistory(n, opts.type);
    else updateLayerHistoryHash(n, opts.type);
  }

  function closeLayer(n, fromPop) {
    var el = layerEl(n); if (el) el.remove();
    cancelPendingTile();
    var root = $('modalRoot');
    if (!layerEl(1) && !layerEl(2)) root.classList.remove('open');
    if (n === 1) {
      var t = modalType; modalType = null;
      if (t === 'admin') {
        adminPreview = null; save();
        renderAllShowroom();
        toast('관리자 설정을 저장했어요');
      }
      if (t === 'face') facePhoto = null;
    } else if (n === 2) {
      layer2Type = null;
    }
    if (!fromPop) {
      var idx = -1;
      for (var i = histStack.length - 1; i >= 0; i--) {
        if (histStack[i].layer === n) { idx = i; break; }
      }
      if (idx >= 0) {
        var count = histStack.length - idx;
        histStack.length = idx;
        try { history.go(-count); } catch (e) {}
      }
    }
  }

  /* Android / browser back: close only the topmost layer above the history state we landed on */
  function onPopState(e) {
    var st = e.state;
    var targetToken = (st && st.lvToken) ? st.lvToken : null;
    var idx = -1;
    if (targetToken) {
      for (var i = 0; i < histStack.length; i++) {
        if (histStack[i].token === targetToken) { idx = i; break; }
      }
    }
    if (idx === histStack.length - 1) return;   /* nothing above — already at this layer */
    var closers = [];
    while (histStack.length - 1 > idx) closers.push(histStack.pop().layer);
    if (!closers.length) return;
    closingFromPop = true;
    try { closers.forEach(function (n) { closeLayer(n, true); }); }
    finally { closingFromPop = false; }
  }

  // ───────────────────────── locker drawer (view-only · 7/8-tap secret admin) ─────────────────────────
  function tileHTML(it, inc) {
    var included = inc.indexOf(it.id) >= 0;
    var cls = 'tile ' + (included ? 'inc' : 'exc');
    var stat = included ? '기본 ✓' : '미포함';
    return '<div class="' + cls + '" data-tile="' + it.id + '" role="button" tabindex="0" aria-pressed="' + included + '" aria-label="' + esc(it.name + ' ' + (included ? '기본 적용' : '미포함') + ' · 상세 보기') + '">' +
      '<span class="tbadge tb-' + it.tag + '">' + LV.TAGS[it.tag].label + '</span>' +
      '<button type="button" class="tinfo" data-info="' + it.id + '" aria-label="' + esc(it.name + ' 상세 정보') + '">i</button>' +
      '<span class="ticon"><img src="' + it.icon + '" alt="" draggable="false"></span>' +
      '<span class="tname">' + esc(it.name) + '</span>' +
      '<span class="tsub">' + esc(it.season) + '</span>' +
      '<span class="tprice">평균 ' + LV.fmtShort(it.avg) + '</span>' +
      '<span class="tstat">' + esc(stat) + '</span>' +
      '</div>';
  }

  function lockerSheetHTML() {
    var team = LV.teamById(S.tab);
    var isOur = !team.included;
    var inc = teamIncluded(S.tab);
    var sf = safetyOf(S.tab);
    var title = isOur ? '우리팀 LVUPBC 락커 · 내 장비' : team.label + ' 락커 · 구성 비교';
    var html = '<div class="lk-head"><span class="door" aria-hidden="true">🚪</span><h3>' + esc(title) + '</h3>' +
      '<span class="tierpill">' + (isOur ? 'MY TEAM' : team.tier) + '</span>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';

    /* 팀 이름 · 부제 · 품목 수 · 금액 · 부상 예방체크 */
    html += '<div class="lk-team" data-team-info="' + team.id + '">' +
      '<div class="lk-team-l"><b>' + esc(team.labelFull) + '</b><span>' + inc.length + '종 · ' + LV.fmt(teamTotal(S.tab)) + '</span></div>' +
      '<div class="lk-safety ' + sf.grade.key + '" data-lk-safety data-pct="' + sf.pct + '" data-grade="' + sf.grade.key + '">' +
        '<span class="lks-lab">부상 예방체크</span><b class="lks-pct" data-lk-pct>' + fmtPct(sf.pct) + '</b><em class="lks-grade" data-lk-grade>' + sf.grade.label + '</em>' +
        '<span class="lks-gauge" aria-hidden="true"><i style="width:' + Math.max(4, Math.min(100, sf.pct)) + '%"></i></span>' +
      '</div></div>';

    html += '<div class="lk-modes" role="tablist" aria-label="락커 모드 필터">';
    [['all', '전체'], ['batter', '타자'], ['defense', '수비']].forEach(function (m) {
      var on = S.mode === m[0];
      html += '<button type="button" data-mode="' + m[0] + '" class="' + (on ? 'on' : '') + '" role="tab" aria-selected="' + on + '">' + m[1] + '</button>';
    });
    html += '</div>';

    /* 의류 상의 우선 전환 칩 — 전체/타자/수비 모든 탭에서 즉시 적용 */
    html += '<div class="lk-outer" id="lkOuter" aria-label="의류 상의 우선순위 전환">' + outerChipsHTML() + '</div>';

    if (isOur) {
      html += '<div class="lk-notice" data-lk-notice>' +
        '<p class="ln1" data-notice="1">' + esc(LV.COPY.notice1) + '</p>' +
        '<p class="ln2" data-notice="2">' + esc(LV.COPY.notice2) + '</p>' +
        '<p class="ln3" data-notice="3">' + esc(LV.COPY.coralNote) + '</p>' +
        '</div>';
    } else {
      if (S.mode !== 'all') {
        html += '<div class="lk-hint">' + (S.mode === 'batter' ? '타자' : '수비') + ' 모드 자동 필터 중 · 상단 [전체]를 누르면 모든 아이템을 볼 수 있어요!</div>';
      }
      html += '<div class="lk-legend">' + esc(LV.COPY.coralNote) + '</div>';
    }

    html += '<div class="xltabs" role="tablist" aria-label="아이템 분류">';
    LV.CATS.forEach(function (c) {
      var on = S.cat === c.id;
      var n = LV.itemsByCat(c.id).filter(modeVisible).length;
      html += '<button type="button" class="xltab' + (on ? ' on' : '') + '" data-cat="' + c.id + '" role="tab" aria-selected="' + on + '">' + esc(c.label) + '<i>' + n + '</i></button>';
    });
    html += '</div>';

    var body = '<div class="lk-body" id="lkBody">';
    var items = LV.itemsByCat(S.cat).filter(function (it) {
      if (!modeVisible(it)) return false;
      if (isOur && S.active[it.id] === false) return false;
      return true;
    });
    if (!items.length) {
      body += '<p class="empty-note">' + (S.mode !== 'all' ? '이 모드에 해당하는 아이템이 없어요.<br>상단 [전체]로 바꾸면 모든 아이템을 볼 수 있어요.' : '표시할 아이템이 없어요.<br>관리자 설정에서 품목을 켜 주세요.') + '</p>';
    } else {
      body += '<div class="tilegrid">' + items.map(function (it) { return tileHTML(it, inc); }).join('') + '</div>';
    }

    if (!isOur) {
      var names = inc.map(function (id) { return LV.byId(id).name; }).join(' · ');
      body += '<div class="tsumbox" data-teamsum="' + team.id + '">' +
        '<div class="tsrow"><span class="tslab safe">부상 예방체크</span><p>부상 예방체크 ' + fmtPct(sf.pct) + ' · ' + esc(sf.grade.label) + '</p></div>' +
        '<div class="tsrow"><span class="tslab comp">구성</span><p data-team-comp>' + esc(names) + ' — ' + inc.length + '종</p></div>' +
        '</div>';
    }
    body += '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>';
    body += '<p class="footnote safety" data-safety-note>' + esc(LV.COPY.safetyNote) + '</p>';
    body += '</div>';

    var foot = '<div class="lk-foot"><button type="button" class="btn soft" data-close>닫기</button><button type="button" class="btn primary" id="lkApply">적용하고 닫기</button></div>';
    return html + body + foot;
  }

  function openLocker() {
    cancelPendingTile();
    openLayer(1, lockerSheetHTML(), { sheetClass: 'locker', type: 'locker' });
  }

  function refreshLocker(keepScroll) {
    if (modalType !== 'locker') return;
    var layer = layerEl(1); if (!layer) return;
    var sheet = layer.querySelector('.sheet'); if (!sheet) return;
    var oldBody = sheet.querySelector('.lk-body');
    var sc = (keepScroll && oldBody) ? oldBody.scrollTop : 0;
    sheet.innerHTML = lockerSheetHTML();
    var nb = sheet.querySelector('.lk-body');
    if (nb) nb.scrollTop = sc;
  }

  function cancelPendingTile() {
    if (tapState && tapState.timer) clearTimeout(tapState.timer);
    tapState = null;
  }

  /* Locker taps: fast consecutive taps (<=500ms gap) on one tile are counted.
     The 7th consecutive tap toggles 기본 적용 ON↔OFF immediately (no waiting delay) and resets tapState,
     so an 8th tap starts a fresh count and cannot toggle back. 1~6 taps open the item detail modal
     after a 520ms settle from the last tap (so the 7-tap toggle never pops the modal mid-way). Works on all 4 teams. */
  function handleTileTap(id) {
    var it = LV.byId(id); if (!it) return;
    var now = Date.now();
    if (tapState && tapState.id === id && (now - tapState.last) <= TAP_GAP) {
      tapState.count += 1; tapState.last = now;
    } else {
      if (tapState && tapState.timer) clearTimeout(tapState.timer);
      tapState = { id: id, count: 1, last: now, timer: null };
    }
    var st = tapState;
    if (st.timer) clearTimeout(st.timer);
    if (st.count >= 7) {
      tapState = null;
      setTeamItemIncluded(id, teamIncluded(S.tab).indexOf(id) < 0);
      return;
    }
    st.timer = setTimeout(function () {
      if (tapState === st) tapState = null;
      if (st.count < 7) openItemModal(id);
    }, TAP_SETTLE);
  }

  /* secret admin: 기본 적용 ON/OFF for the active team (persisted in localStorage lvupbc_locker_v23) */
  function setTeamItemIncluded(id, on) {
    var tab = S.tab;
    var it = LV.byId(id); if (!it) return;
    if (tab === 'our' && S.active[id] === false) { toast('관리자 설정에서 꺼 둔 아이템이에요'); return; }
    if (!S.included) S.included = {};
    var arr = (S.included[tab] || []).slice();
    var idx = arr.indexOf(id);
    if (on) { if (idx < 0) arr.push(id); }
    else if (idx >= 0) arr.splice(idx, 1);
    S.included[tab] = LV.ITEMS.filter(function (x) { return arr.indexOf(x.id) >= 0; }).map(function (x) { return x.id; });
    /* 예시 착용 중인 품목이 기본 적용 ON이 되면 +@에서 빠지고 기본 금액으로 자동 이동 */
    if (on && tab === 'our' && S.preview && S.preview[id]) S.preview[id] = false;
    if (!on && tab === 'our' && S.topByTeam && S.topByTeam.our === id) delete S.topByTeam.our;
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    toast((on ? '기본 적용 ON · ' : '기본 적용 OFF · ') + it.name);
  }

  // ───────────────────────── item detail modal (layer 2 · view-only) ─────────────────────────
  function openItemModal(id) {
    var it = LV.byId(id); if (!it) return;
    var team = LV.teamById(S.tab);
    var isOur = !team.included;
    var inc = teamIncluded(S.tab);
    var inTeam = inc.indexOf(id) >= 0;
    var stateTxt;
    if (isOur) stateTxt = inTeam ? '기본 적용 ✓' : '기본 미포함';
    else stateTxt = inTeam ? (team.label + ' 구성에 포함 ✓') : (team.label + ' 구성에 미포함');
    var cat = LV.catById(it.cat);
    var used = !!it.usedRange;
    var pros = it.pros.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var cons = it.cons.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var html = '<div class="item-hero">' +
      '<div class="hero-icon"><img src="' + it.icon + '" alt="" draggable="false"></div>' +
      '<div class="hero-txt"><span class="hero-cat">' + esc(cat.label + ' · ' + it.season) + '</span>' +
      '<span class="hero-name">' + esc(it.name) + '</span>' +
      '<span class="hero-state" data-item-state>' + esc(stateTxt) + '</span></div>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="pricebox' + (used ? ' used' : '') + '">' +
        '<div><span>' + (used ? '최저(중고)' : '최저') + '</span><b>' + LV.fmt(it.low) + '</b></div>' +
        '<div class="pmid"><span>평균</span><b>' + LV.fmt(it.avg) + '</b></div>' +
        '<div><span>' + (used ? '최고(신품)' : '최고') + '</span><b>' + LV.fmt(it.high) + '</b></div>' +
      '</div>' +
      (it.clothing ? '<p class="clothing-note" data-clothing-note>👕 ' + esc(LV.COPY.clothingNote) + '</p>' : '') +
      '<section class="mblock"><h4>특성 · 용도</h4><p>' + esc(it.desc) + '</p></section>' +
      '<section class="mblock safe"><h4>부상 예방 <small>(미착용 시 위험)</small></h4><p>' + esc(it.prevent) + '</p></section>' +
      '<div class="proscons">' +
        '<section class="mblock pros"><h4>장점</h4><ul>' + pros + '</ul></section>' +
        '<section class="mblock cons"><h4>단점</h4><ul>' + cons + '</ul></section>' +
      '</div>' +
      '<div class="modal-actions">' +
      '<button type="button" class="btn primary" data-close>확인</button></div>';
    cancelPendingTile();
    openLayer(2, html, { center: true, sheetClass: 'item-sheet', type: 'item' });
  }

  // ───────────────────────── vote · compare sheet (layer 1 · 100% dynamic) ─────────────────────────
  function sumFor(ids, key) { return ids.reduce(function (a, id) { return a + LV.byId(id)[key]; }, 0); }
  function rangeTxt(low, high) { return '(' + Number(low).toLocaleString('ko-KR') + '~' + LV.fmt(high) + ')'; }

  /* 1안 = B팀 included − 우리팀 included (live set difference)
     2안 = 풀오버 + 야구가방(백팩) + 동계잠바 · 3안 = 풀오버 + 야구가방(백팩) (+ 잠바 선택) — all from data.js prices */
  function buildVoteOptions() {
    var incB = teamIncluded('b');
    var incOur = teamIncluded('our');
    var out = [];
    var diff = LV.ITEMS.filter(function (it) { return incB.indexOf(it.id) >= 0 && incOur.indexOf(it.id) < 0; });
    var dIds = diff.map(function (it) { return it.id; });
    var dLow = sumFor(dIds, 'low'), dAvg = sumFor(dIds, 'avg'), dHigh = sumFor(dIds, 'high');
    out.push({
      title: LV.VOTE_TITLES[0],
      amt: dIds.length ? ('추가 예상 약 ' + LV.fmt(dAvg)) : '추가 품목 없음',
      range: dIds.length ? rangeTxt(dLow, dHigh) : '',
      desc: dIds.length ? (diff.map(function (it) { return it.name; }).join('·') + ' ' + dIds.length + '종') : '우리팀 기본 구성과 동일해요',
      ids: dIds, count: dIds.length, low: dLow, avg: dAvg, high: dHigh
    });
    var ids2 = ['pullover', 'backpack', 'jacket'];
    var l2 = sumFor(ids2, 'low'), a2 = sumFor(ids2, 'avg'), h2 = sumFor(ids2, 'high');
    out.push({
      title: LV.VOTE_TITLES[1],
      amt: '추가 예상 약 ' + LV.fmt(a2), range: rangeTxt(l2, h2), desc: '',
      ids: ids2, count: ids2.length, low: l2, avg: a2, high: h2
    });
    var ids3 = ['pullover', 'backpack'];
    var jk = LV.byId('jacket');
    var l3 = sumFor(ids3, 'low'), a3 = sumFor(ids3, 'avg'), h3 = sumFor(ids3, 'high');
    out.push({
      title: LV.VOTE_TITLES[2],
      amt: '기본 예상 약 ' + LV.fmt(a3), range: rangeTxt(l3, h3),
      desc: '잠바 선택 시 +약 ' + LV.fmt(jk.avg) + ' [' + jk.low.toLocaleString('ko-KR') + '~' + LV.fmt(jk.high) + ']',
      ids: ids3, count: ids3.length, low: l3, avg: a3, high: h3
    });
    out.push({ title: LV.VOTE_TITLES[3], amt: '', range: '', desc: '', ids: [], count: 0, low: 0, avg: 0, high: 0 });
    return out;
  }

  function voteOptionsHTML() {
    var total = S.votes.reduce(function (a, b) { return a + b; }, 0);
    var opts = buildVoteOptions();
    var html = '';
    opts.forEach(function (o, i) {
      var c = S.votes[i];
      var pct = total ? Math.round(c / total * 100) : 0;
      var mine = S.myVote === i;
      html += '<button type="button" class="vopt' + (mine ? ' mine' : '') + '" data-vote="' + i + '" aria-pressed="' + mine + '">' +
        '<span class="fill" style="width:' + (total ? (c / total * 100) : 0) + '%"></span>' +
        '<span class="vin"><span class="vtext">' +
          '<span class="vtitle">' + esc(o.title) + (mine ? '<span class="minebadge">내 선택</span>' : '') + '</span>' +
          (o.amt ? '<span class="vamt">' + esc(o.amt) + ' <em>' + esc(o.range) + '</em></span>' : '') +
          (o.desc ? '<span class="vdesc">' + esc(o.desc) + '</span>' : '') +
        '</span>' +
        '<span class="vmeta"><span class="vcnt">' + c + '표</span><span class="vpct">' + pct + '%</span></span></span></button>';
      if (i === opts.length - 1) {
        html += '<p class="vote-after4" data-vote-after4>' + esc(LV.VOTE_AFTER4) + '</p>';
      }
    });
    html += '<div class="vote-tools"><span class="who" id="voteWho">총 ' + total + '명 참여</span>' +
      '<button type="button" class="btn soft small" id="btnCopyVote">📋 집계만 복사</button></div>';
    return html;
  }

  function openVoteSheet() {
    var html = '<div class="sheet-head"><h3>비교 · 투표</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';

    /* 우리팀 LVUPBC 가격 정보 (상단) — 모두 현재 included에서 실시간 계산 */
    var ourPriced = ourPricedList();
    var ourTotal = teamTotal('our');
    var uniformIds = ourPriced.filter(function (id) { return LV.UNIFORM6.indexOf(id) >= 0; });
    var uniformTotal = sumFor(uniformIds, 'avg');
    var restIds = ourPriced.filter(function (id) { return LV.UNIFORM6.indexOf(id) < 0; });
    var restTotal = ourTotal - uniformTotal;
    var sfOur = safetyOf('our');
    var ourNames = ourPriced.map(function (id) { return LV.byId(id).name; }).join(' · ');
    html += '<div class="oursum" data-our-summary>' +
      '<div class="oursum-head">' +
        '<div class="oursum-ttl"><b>우리팀 LVUPBC</b><span>' + esc(LV.TEAMS.our.desc) + '</span></div>' +
        '<div class="oursum-amt"><strong id="voteOurTotal">' + LV.fmt(ourTotal) + '</strong><em>현재 ' + ourPriced.length + '종 ON</em></div>' +
      '</div>' +
      '<div class="oursum-rows">' +
        '<div><span>유니폼 6종 중간값 (' + uniformIds.length + '종)</span><b>' + LV.fmt(uniformTotal) + '</b></div>' +
        '<div><span>선택 품목 (' + restIds.length + '종)</span><b>' + LV.fmt(restTotal) + '</b></div>' +
      '</div>' +
      '<p class="oursum-reason" data-our-reason>' + esc(LV.COPY.ourReason) + '</p>' +
      '<p class="oursum-comp" data-our-comp><b>구성</b> ' + esc(ourNames) + ' — ' + ourPriced.length + '종</p>' +
      '<div class="oursum-safety ' + sfOur.grade.key + '"><span>부상 예방체크</span><b>' + fmtPct(sfOur.pct) + ' · ' + esc(sfOur.grade.label) + '</b></div>' +
      '</div>';

    /* A / B / C 참고 카드 — N종 · 금액 · 안내 문구(… 수준) · 부상 예방체크 모두 실시간 */
    html += '<div class="cmp-grid cmp3">';
    ['a', 'b', 'c'].forEach(function (id) {
      var t = LV.teamById(id);
      var sf = safetyOf(id);
      var n = teamCount(id);
      html += '<button type="button" class="cmp-card' + (S.tab === id ? ' on' : '') + '" data-jump-team="' + id + '">' +
        '<b>' + esc(t.label) + '</b><i>' + esc(t.sub) + ' · ' + n + '종</i>' +
        '<span>' + LV.fmt(teamTotal(id)) + '</span>' +
        '<em class="cmp-desc">' + esc(teamDescLine(t)) + '</em>' +
        '<u class="cmp-safe ' + sf.grade.key + '">부상 예방체크 ' + fmtPct(sf.pct) + ' · ' + esc(sf.grade.label) + '</u></button>';
    });
    html += '</div>';

    html += '<p class="vote-note">' + esc(LV.COPY.voteNote) + '</p>' +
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
      '<div id="boardList"></div>' +
      '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>' +
      '<p class="footnote safety">' + esc(LV.COPY.safetyNote) + '</p>';
    openLayer(1, html, { sheetClass: 'vote', type: 'vote' });
    renderBoardList();
  }

  function refreshVoteBlock() {
    var box = $('voteBlock');
    if (box) box.innerHTML = voteOptionsHTML();
  }
  function refreshVoteUI() {
    if (modalType === 'vote') { refreshVoteBlock(); renderBoardList(); }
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
    buildVoteOptions().forEach(function (o, i) {
      var c = S.votes[i];
      var pct = total ? Math.round(c / total * 100) : 0;
      lines.push((i + 1) + '. ' + o.title + (o.amt ? ' (' + o.amt + ')' : '') + ' — ' + c + '표 (' + pct + '%)');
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
    openLayer(2,
      '<div class="sheet-head"><h3>PIN 확인</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">이 의견을 ' + esc(purpose) + '하려면 등록할 때 정한 PIN 4자리를 입력해 주세요.</p>' +
      '<input class="pin-input" id="cPin" type="password" inputmode="numeric" maxlength="4" placeholder="PIN 4자리" autocomplete="off">' +
      '<p class="err" id="cPinErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="cPinOk">확인</button></div>',
      { center: true, type: 'delpin' });
    var el = $('cPin'); if (el) el.focus();
  }
  function verifyCommentPin() {
    var c = editCtx && findCmt(editCtx.id);
    var el = $('cPin'), err = $('cPinErr');
    if (!c || !el) return;
    var v = el.value.trim();
    if (v !== String(c.pin)) { if (err) err.textContent = 'PIN이 맞지 않아요.'; return; }
    if (editCtx.mode === 'verify-del') { editCtx.mode = 'delete'; openDeleteConfirm(c); }
    else { editCtx.mode = 'edit'; openEditModal(c); }
  }
  function openEditModal(c) {
    openLayer(2,
      '<div class="sheet-head"><h3>의견 수정</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="field"><label for="eText">한 줄 의견</label><textarea id="eText" maxlength="90" style="height:72px;border:1.5px solid #dbe6f7;border-radius:11px;padding:9px 11px;font-size:14px;width:100%">' + esc(c.text) + '</textarea></div>' +
      '<p class="err" id="eErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="eSave">저장</button></div>',
      { center: true, type: 'edit' });
  }
  function saveEdit() {
    var c = editCtx && findCmt(editCtx.id); var el = $('eText'); var err = $('eErr');
    if (!c || !el) return;
    var v = el.value.trim();
    if (!v) { if (err) err.textContent = '내용을 입력해 주세요.'; return; }
    c.text = v; c.edited = true; c.ts = Date.now();
    save(); editCtx = null; closeLayer(2); refreshVoteUI(); toast('수정했어요');
  }
  function openDeleteConfirm(c) {
    openLayer(2,
      '<div class="sheet-head"><h3>의견 삭제</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">“' + esc(c.text) + '” 의견을 삭제할까요?</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn danger" id="dYes">삭제</button></div>',
      { center: true, type: 'del' });
  }
  function deleteComment() {
    if (!editCtx) return;
    S.board = S.board.filter(function (c) { return c.id !== editCtx.id; });
    editCtx = null;
    save(); closeLayer(2); refreshVoteUI(); toast('삭제했어요');
  }

  // ───────────────────────── face photo studio (100% client) ─────────────────────────
  function guideSilhouetteSVG() {
    return '<svg viewBox="0 0 120 150" aria-hidden="true">' +
      '<text x="60" y="15" text-anchor="middle" font-size="11" font-weight="800" fill="#2563eb" font-family="sans-serif">눈높이 정면</text>' +
      '<circle cx="60" cy="70" r="36" fill="#ffffff" opacity=".75" stroke="#2563eb" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<path d="M14 148 Q18 112 60 108 Q102 112 106 148 Z" fill="#ffffff" opacity=".75" stroke="#2563eb" stroke-width="3" stroke-dasharray="5 4"/>' +
      '<line x1="28" y1="66" x2="92" y2="66" stroke="#2563eb" stroke-width="2.5" stroke-dasharray="4 3"/>' +
      '<circle cx="46" cy="64" r="3" fill="#2563eb"/><circle cx="74" cy="64" r="3" fill="#2563eb"/>' +
      '<path d="M48 86 Q60 94 72 86" fill="none" stroke="#2563eb" stroke-width="2.5" stroke-linecap="round"/>' +
      '</svg>';
  }

  function openFaceStudio() {
    facePhoto = null; faceEdit = { z: 1, tx: 0, ty: 0 };
    openLayer(1, faceStudioHTML(), { type: 'face' });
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
        '<p class="admin-hint" style="margin-top:8px;text-align:center">촬영하거나 앨범에서 고르면 부드러운 얼굴 실루엣에 맞춰져요. 가장자리는 자연스럽게 번져 들어가요.</p>' +
        (p.face ? '<div class="modal-actions"><button type="button" class="btn soft" id="faceRemove">🗑 지금 얼굴 빼기</button></div>' : '');
      return html;
    }

    html += '<div class="face-stage">' +
      '<div class="face-canvas-wrap"><canvas id="faceCanvas" width="360" height="360" aria-label="얼굴 사진 자르기"></canvas></div>' +
      '<div class="face-ctl">' +
        '<div class="zoomline"><span>축소</span><input type="range" id="faceZoom" min="0.6" max="3" step="0.01" value="' + faceEdit.z + '" aria-label="확대 축소"><span>확대</span></div>' +
        '<p class="admin-hint" style="text-align:center;margin:4px 0 0">점선 얼굴 모양 안에 사진을 끌어서 맞추고, 슬라이더로 크기를 조절하세요.</p>' +
        '<p class="face-soft-hint">적용하면 가장자리가 부드럽게 번져 3D 피부와 자연스럽게 이어져요.</p>' +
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
    var inner = layerEl(1) ? layerEl(1).querySelector('.sheet') : null;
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
      currentPlayer().face = null; save(); closeLayer(1); renderPersonal(); toast('얼굴 사진을 뺐어요');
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

    var k = W / FACE.size;
    var ox = -(FACE.cx - FACE.size / 2) * k;
    var oy = -(FACE.cy - FACE.size / 2) * k;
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
    if (faceGuideImg) ctx.drawImage(faceGuideImg, ox, oy, 1024 * k, 1536 * k);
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
    closeLayer(1);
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
    openLayer(1,
      '<div class="sheet-head"><h3>🔒 관리자 확인</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">관리자 PIN 4자리를 입력해 주세요. (기본 PIN 0000 · 변경은 관리자 설정에서)</p>' +
      '<input class="pin-input" id="pinIn" type="password" inputmode="numeric" maxlength="4" placeholder="PIN 4자리" autocomplete="off">' +
      '<p class="err" id="pinErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="pinOk">확인</button></div>',
      { center: true, type: 'pin' });
    var el = $('pinIn'); if (el) el.focus();
  }
  function submitPin() {
    var el = $('pinIn'), err = $('pinErr'); if (!el) return;
    var v = el.value.trim();
    if (v !== S.adminPin) { if (err) err.textContent = 'PIN이 맞지 않아요.'; el.select(); return; }
    layer2Type = null;
    openAdmin();
  }

  function adminHTML() {
    var html = '<div class="admin-h"><h3>🔒 ADMIN 설정</h3>' +
      '<div class="bgseg small" role="group" aria-label="아바타 보기 방향">' +
        '<button type="button" data-aview="front" class="' + (S.view === 'front' ? 'on' : '') + '">앞면</button>' +
        '<button type="button" data-aview="back" class="' + (S.view === 'back' ? 'on' : '') + '">뒷면</button>' +
      '</div>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';

    html += '<div class="admin-sec"><h4>1. 품목 활성 / 비활성 (우리팀 · ' + LV.ITEMS.length + '종)</h4>' +
      '<p class="admin-hint">' + esc(LV.COPY.adminOff) + ' (슬라이더를 움직이면 아바타에 바로 보여요)</p>';

    LV.ITEMS.forEach(function (it) {
      var on = S.active[it.id] !== false;
      var g = S.gear[it.id];
      var catLabel = LV.catById(it.cat).label.replace('아이템', '');
      var builtin = !!LV.GEAR_FILES[it.id];
      html += '<div class="arow' + (on ? '' : ' off') + '" data-arow="' + it.id + '">' +
        '<div class="amain">' +
          '<span class="grp">' + esc(catLabel) + '</span>' +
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
        html += '<span class="custom-note pending">아이콘 전용 품목</span>' +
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
    openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
  }

  function adminToggle(id) {
    var was = S.active[id] !== false;
    S.active[id] = !was;
    save();
    openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    renderAllShowroom();
  }
  function adminSetView(v) {
    if (S.view === v) return;
    S.view = v; save();
    updateFlipUI();
    openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    renderAllShowroom();
  }
  function adminUploadPick(id) {
    adminPreview = id;
    renderAllShowroom();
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
      openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
      renderAllShowroom();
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
          if (mn2 >= 185) { var f = Math.max(0, Math.min(1, (255 - mn2) / 60)); d[i2 + 3] = Math.round(orig[i2 + 3] * f); }
        }
      }
      ctx.putImageData(idat, 0, 0);
      g.img = c.toDataURL('image/png');
      g.removed = true; g.iw = W; g.ih = H;
      gearOrig[id] = src;
      save();
      adminPreview = id;
      openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
      renderAllShowroom();
      toast('흰 배경을 지웠어요! (' + Math.round(countRemoved / (W * H) * 100) + '% 지움)');
    }).catch(function () { toast('이미지를 처리하지 못했어요'); });
  }
  function adminClearGear(id) {
    delete S.gear[id]; delete gearOrig[id];
    adminPreview = null;
    save();
    openLayer(1, adminHTML(), { type: 'admin', sheetClass: 'admin', overlayClass: 'admin' });
    renderAllShowroom();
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
    renderAllShowroom();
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
    openLayer(2,
      '<div class="sheet-head"><h3>데모 데이터 초기화</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">선수 · 얼굴 사진 · 업로드 이미지 · 투표 · 의견 · 관리자 PIN이 모두 처음 상태로 돌아가요. 계속할까요?</p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn danger" id="resetYes">초기화</button></div>',
      { center: true, type: 'confirm-reset' });
  }
  function doReset() {
    try { localStorage.removeItem(STORAGE_KEY); } catch (e) {}
    gearOrig = {}; pendingSelReset();
    var count = histStack.length; histStack.length = 0;
    S = loadState();
    var root = $('modalRoot'); root.classList.remove('open'); root.innerHTML = '';
    modalType = null; layer2Type = null; adminPreview = null;
    if (count > 0) { try { history.go(-count); } catch (e) {} }
    applyBg();
    renderSquad();
    showScreen('intro');
    setupHelperBar();
    toast('데모 데이터를 초기화했어요');
  }
  function pendingSelReset() { cancelPendingTile(); }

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
      var k = Math.max(W / bgImg.naturalWidth, H / bgImg.naturalHeight);
      var bw = bgImg.naturalWidth * k, bh = bgImg.naturalHeight * k;
      ctx.drawImage(bgImg, (W - bw) / 2, (H - bh) / 2, bw, bh);
      var gr = ctx.createLinearGradient(0, H * 0.55, 0, H);
      gr.addColorStop(0, 'rgba(8,24,64,0)'); gr.addColorStop(1, 'rgba(8,24,64,.34)');
      ctx.fillStyle = gr; ctx.fillRect(0, 0, W, H);

      var aw = 730, ah = 1095, ax = (W - aw) / 2, ay = 96;
      var stageEl = $('stage');
      var layerEls = Array.prototype.slice.call(stageEl.querySelectorAll('.stage-layer'));
      layerEls.sort(function (a, b) { return (parseInt(getComputedStyle(a).zIndex, 10) || 0) - (parseInt(getComputedStyle(b).zIndex, 10) || 0); });
      var maskImg = null;
      for (var i = 0; i < layerEls.length; i++) {
        var el = layerEls[i];
        if (el.classList.contains('face-layer')) {
          if (!maskImg) { try { maskImg = await loadImg('assets/face-mask-soft.png'); } catch (e) { maskImg = null; } }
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
            if (el.classList.contains('clip-left')) { ctx.beginPath(); ctx.rect(ax, ay, aw / 2, ah); ctx.clip(); }
            ctx.drawImage(im, ax, ay, aw, ah);
            ctx.restore();
          }
        } else if (el.tagName === 'svg') {
          var svgImg = await svgElementToImage(el);
          ctx.drawImage(svgImg, ax, ay, aw, ah);
        }
      }

      ctx.save();
      ctx.shadowColor = 'rgba(8,24,62,.25)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = -6;
      roundRect(ctx, 36, 1206, W - 72, 384, 38); ctx.fillStyle = 'rgba(255,255,255,.95)'; ctx.fill();
      ctx.restore();

      var F = "'Noto Sans KR', 'Noto Sans CJK KR', 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
      roundRect(ctx, 76, 1240, 356, 50, 25); ctx.fillStyle = '#e7f1ff'; ctx.fill();
      ctx.fillStyle = '#1a5be0'; ctx.font = '800 23px ' + F; ctx.textBaseline = 'middle';
      ctx.fillText('LVUPBC · 웅상 레벨업 BC', 98, 1266);

      ctx.textBaseline = 'alphabetic';
      ctx.fillStyle = '#12306e'; ctx.font = '900 68px ' + F;
      ctx.fillText('#' + p.number + ' ' + p.name, 76, 1384);

      var team = LV.teamById(S.tab);
      var total = teamTotal(S.tab);
      var priced = ourPricedList();
      var subLine = team.included ? (team.tier + ' 기준') : ('기본 ' + priced.length + '종');
      ctx.fillStyle = '#5b6d8e'; ctx.font = '700 26px ' + F;
      ctx.fillText(team.labelFull + ' 구성', 78, 1438);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#7c8ba6'; ctx.font = '700 22px ' + F;
      ctx.fillText(subLine, 1004, 1438);
      ctx.textAlign = 'left';

      ctx.fillStyle = '#1652d8'; ctx.font = '900 58px ' + F;
      ctx.fillText(LV.fmt(total), 76, 1512);
      ctx.textAlign = 'right';
      ctx.fillStyle = '#5b6d8e'; ctx.font = '700 22px ' + F;
      if (!team.included) {
        var lo = priced.reduce(function (a, id) { return a + LV.byId(id).low; }, 0);
        var hi = priced.reduce(function (a, id) { return a + LV.byId(id).high; }, 0);
        ctx.fillText('최저 ' + LV.fmt(lo) + ' ~ 최고 ' + LV.fmt(hi), 1004, 1508);
      } else {
        ctx.fillText('시중 ' + (team.tier === 'LOW' ? '최저가' : team.tier === 'HIGH' ? '최고가' : '평균가') + ' 기준', 1004, 1508);
      }
      ctx.textAlign = 'left';

      ctx.fillStyle = '#8a99b3'; ctx.font = '600 17px ' + F;
      ctx.fillText(LV.COPY.priceNote, 78, 1556);

      var blob = await new Promise(function (res, rej) { c.toBlob(function (b) { b ? res(b) : rej(new Error('toBlob failed')); }, 'image/png'); });
      downloadBlob(blob, 'LVUPBC_' + p.name + '_' + p.number + (S.view === 'back' ? '_뒤' : '') + '.png');
      toast('카드를 저장했어요!');
    })().catch(function (err) {
      console.error(err);
      toast('카드를 만들지 못했어요');
    }).then(function () { cardBusy = false; });
  }

  // ───────────────────────── browser helper bar (iPhone Safari / Android KakaoTalk) ─────────────────────────
  function isKakaoUA() { return /kakaotalk/i.test(navigator.userAgent || ''); }
  function isIphoneUA() {
    var ua = navigator.userAgent || '';
    return /iPhone|iPad|iPod/i.test(ua) || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
  }
  function hideHelperBar() {
    var bar = $('helperBar');
    if (bar) { bar.hidden = true; bar.innerHTML = ''; bar.removeAttribute('data-helper'); }
    document.body.classList.remove('helper-on');
  }
  function setupHelperBar() {
    var bar = $('helperBar'); if (!bar) return;
    if (S.helperDismissed) { hideHelperBar(); return; }
    var kakao = isKakaoUA(), iphone = isIphoneUA();
    if (!kakao && !iphone) { hideHelperBar(); return; }
    var html = '';
    if (iphone) {
      html = '<span class="hb-ic" aria-hidden="true">📱</span>' +
        '<span class="hb-txt">' + esc(LV.COPY.helperIphone) + '</span>' +
        '<button type="button" class="hb-btn" id="hbCopy">링크 복사</button>' +
        '<button type="button" class="hb-x" id="hbClose" aria-label="안내 닫기">✕</button>';
    } else {
      html = '<span class="hb-ic" aria-hidden="true">💬</span>' +
        '<span class="hb-txt">' + esc(LV.COPY.helperKakao) + '</span>' +
        '<a class="hb-btn" id="hbOpen" href="' + esc('kakaotalk://web/openExternal?url=' + encodeURIComponent(location.href)) + '">외부 브라우저로 열기</a>' +
        '<button type="button" class="hb-x" id="hbClose" aria-label="안내 닫기">✕</button>';
    }
    bar.innerHTML = html;
    bar.hidden = false;
    bar.dataset.helper = iphone ? 'iphone' : 'kakao';
    document.body.classList.add('helper-on');
    document.documentElement.style.setProperty('--hb-h', bar.offsetHeight + 'px');
    var cp = $('hbCopy');
    if (cp) cp.addEventListener('click', function () {
      copyText(location.href).then(function (ok) { toast(ok ? '링크를 복사했어요' : '복사할 수 없어요'); });
    });
    var cl = $('hbClose');
    if (cl) cl.addEventListener('click', function () { S.helperDismissed = true; save(); hideHelperBar(); });
  }

  // ───────────────────────── event handlers ─────────────────────────
  function onSquadClick(e) {
    var card = e.target.closest('[data-player]');
    if (card) { openPlayer(card.dataset.player); return; }
  }

  function onModalClick(e) {
    var t = e.target;
    var lw = t.closest('.layerwrap');
    var n = lw ? parseInt(lw.id.replace('layer', ''), 10) : 0;
    // close buttons & overlay backdrop (close only that layer)
    if (t.closest('[data-close]')) { closeLayer(n); return; }
    if (t.classList.contains('overlay')) { closeLayer(n); return; }

    // clothing top chips inside locker
    var oc = t.closest('.outerchip[data-outer]');
    if (oc) { setTopOuter(oc.dataset.outer); return; }

    // locker
    if (t.closest('#lkApply')) { closeLayer(1); return; }
    var catb = t.closest('.xltab[data-cat]');
    if (catb) { S.cat = catb.dataset.cat; save(); refreshLocker(false); return; }
    var lkm = t.closest('.lk-modes [data-mode]');
    if (lkm) { setMode(lkm.dataset.mode); return; }
    var info = t.closest('.tinfo');
    if (info) { cancelPendingTile(); openItemModal(info.dataset.info); return; }
    var tile = t.closest('[data-tile]');
    if (tile) { handleTileTap(tile.dataset.tile); return; }

    // vote sheet
    var jt = t.closest('[data-jump-team]');
    if (jt) { setTeam(jt.dataset.jumpTeam); closeLayer(1); return; }
    var vt = t.closest('[data-vote]');
    if (vt) { castVote(parseInt(vt.dataset.vote, 10)); return; }
    if (t.closest('#btnCopyVote')) { copyVoteSummary(); return; }
    if (t.closest('#bSend')) { addComment(); return; }
    var ed = t.closest('[data-edit]');
    if (ed) { startEditComment(ed.dataset.edit); return; }
    var dl = t.closest('[data-del]');
    if (dl) { startDeleteComment(dl.dataset.del); return; }

    // legacy modals
    if (t.closest('#pinOk')) { submitPin(); return; }
    if (t.closest('#pinSave')) { saveNewPin(); return; }
    if (t.closest('#resetAll')) { askReset(); return; }
    if (t.closest('#resetYes')) { doReset(); return; }
    if (t.closest('#faceApply')) { applyFace(); return; }
    if (t.closest('#cPinOk')) { verifyCommentPin(); return; }
    if (t.closest('#eSave')) { saveEdit(); return; }
    if (t.closest('#dYes')) { deleteComment(); return; }
    var av = t.closest('[data-aview]');
    if (av) { adminSetView(av.dataset.aview); return; }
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
    var t = e.target; if (!t) return;
    if (e.key === 'Enter' || e.key === ' ') {
      var tile = t.closest && t.closest('[data-tile]');
      if (tile && !t.closest('.tinfo')) { e.preventDefault(); handleTileTap(tile.dataset.tile); return; }
    }
    if (e.key !== 'Enter') return;
    if (t.id === 'pinIn') { e.preventDefault(); submitPin(); }
    else if (t.id === 'cPin') { e.preventDefault(); verifyCommentPin(); }
    else if (t.id === 'newPin') { e.preventDefault(); saveNewPin(); }
  }

  function onStageWrapClick(e) {
    var sc = e.target.closest('[data-show-item]');
    if (sc) { openItemModal(sc.dataset.showItem); return; }
  }

  /* 쇼룸 전체 탭 23종 그리드: A/B/C는 상세 모달만 · 우리팀은 미포함 아이템을 탭하면 예시 착용 ON/OFF */
  function onAllGridClick(e) {
    var cell = e.target.closest('.aitem[data-all-item]');
    if (!cell) return;
    var id = cell.dataset.allItem;
    if (isOurTab(S.tab) && teamIncluded('our').indexOf(id) < 0) { toggleOurPreview(id); return; }
    openItemModal(id);
  }

  function preloadAssets() {
    loadImg('assets/locker-room-blue.png').catch(function () {});
    loadImg('assets/locker-room-wood.png').catch(function () {});
    loadImg('assets/face-mask.png').then(function (im) { faceMaskImg = im; }).catch(function () {});
    loadImg('assets/face-mask-soft.png').catch(function () {});
    loadImg('assets/face-guide.png').then(function (im) { faceGuideImg = im; }).catch(function () {});
    Object.keys(LV.GEAR_FILES).forEach(function (id) {
      var f = LV.GEAR_FILES[id];
      loadImg('assets/gear/gear-' + f + '-front.png').catch(function () {});
      if (!LV.FRONT_ONLY[id]) loadImg('assets/gear/gear-' + f + '-back.png').catch(function () {});
    });
    LV.ITEMS.forEach(function (it) { loadImg(it.icon).catch(function () {}); });
  }

  function init() {
    S = loadState();
    applyBg();

    // normalize the base history entry: drop any leftover #lv-* hash from a previous load
    try { history.replaceState({ lvBase: true }, '', location.pathname + location.search); } catch (e) {}
    histStack = [];
    window.addEventListener('popstate', onPopState);

    document.querySelectorAll('[data-bgset]').forEach(function (b) {
      b.addEventListener('click', function () { setBg(b.dataset.bgset); });
    });
    $('btnEnter').addEventListener('click', function () { showScreen('squad'); renderSquad(); });
    $('btnSquadBack').addEventListener('click', function () { showScreen('intro'); });
    $('btnBackSquad').addEventListener('click', function () { showScreen('squad'); renderSquad(); });
    $('btnFlip').addEventListener('click', function () {
      S.view = (S.view === 'front') ? 'back' : 'front';
      save(); updateFlipUI(); renderAllShowroom();
    });
    $('btnAdmin').addEventListener('click', openPinModal);
    $('btnCard').addEventListener('click', saveCard);
    $('btnFace').addEventListener('click', openFaceStudio);
    $('btnLocker').addEventListener('click', openLocker);
    $('btnCompare').addEventListener('click', openVoteSheet);
    $('btnPrevTeam').addEventListener('click', function () { stepTeam(-1); });
    $('btnNextTeam').addEventListener('click', function () { stepTeam(1); });
    $('modeBar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-mode]');
      if (b) setMode(b.dataset.mode);
    });
    $('outerBar').addEventListener('click', function (e) {
      var b = e.target.closest('[data-outer]');
      if (b) setTopOuter(b.dataset.outer);
    });
    $('stageWrap').addEventListener('click', onStageWrapClick);
    var ag = $('allGrid'); if (ag) ag.addEventListener('click', onAllGridClick);
    $('squadGrid').addEventListener('click', onSquadClick);
    $('hiddenFile').addEventListener('change', onHiddenFileChange);
    var mr = $('modalRoot');
    mr.addEventListener('click', onModalClick);
    mr.addEventListener('input', onModalInput);
    mr.addEventListener('change', onModalInput);
    mr.addEventListener('keydown', onModalKeydown);

    window.addEventListener('resize', function () { fitStage(); });
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { fitStage(); }).observe($('stageWrap')); } catch (e) {}
    }
    window.addEventListener('orientationchange', function () { setTimeout(fitStage, 120); });

    showScreen('intro');
    renderSquad();
    setupHelperBar();
    preloadAssets();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // debug hook for automated checks
  window.__LV = {
    state: function () { return S; },
    modal: function () { return modalType; },
    layer2: function () { return layer2Type; },
    face: FACE,
    teamIncluded: teamIncluded,
    teamCount: teamCount,
    teamTotal: teamTotal,
    ourPricedList: ourPricedList,
    ourPreviewList: ourPreviewList,
    safetyOf: safetyOf,
    hasTracksuit: hasTracksuit,
    currentTopOuter: currentTopOuter,
    computeWear: computeWear,
    buildVoteOptions: buildVoteOptions,
    setTeamItemIncluded: setTeamItemIncluded,
    histStack: function () { return histStack.slice(); },
    storageKey: STORAGE_KEY
  };
})();
