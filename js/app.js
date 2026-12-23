/* LVUPBC Locker Room v2.3.7 — 올인원 배포 (메인은 초심플 · 설명은 안내창으로!)
   · v2.3.7: 4팀(현재 팀·4팀 모두) 서버 저장 · 팀별 현재 고유색(A 슬레이트 / B 에메랄드 민트 / C 딥네이비+골드 / 우리팀 로열 블루) · A/B/C 읽기 전용(가상체험 0) · 팀 표기·종수 표기 통일 · 비교 CTA '안건 시안 보기 ›' · 빈 탭 자동 이동
   · v2.3.6: 나·루터(나루TR) 조용한 푸터 링크 — 인트로 · 스쿼드 · 쇼룸 · 비교/투표 시트 하단 (동부산 배치표 .naurutr-foot 감성 · CTA/버튼과 경쟁 0)
   · v2.3.5: 비교·투표 2단계 분리 — ① 팀별 장비 비교분석표(우리팀 MY TEAM 골드 hero + 3대 지표 막대 + A/B/C 대비 델타 칩) ↔ ② 새 단체 장비 의견을 듣습니다(카톡방 익명 투표 안내 · 1~4안 정보 카드)
   · v2.3.5: 쇼룸 하단 23종 벽 → 초슬림 1줄 배너 + 3탭(현재 · 개인 용품 · 추후 필요) 큰 아이콘 모달
   · v2.3.5: 알벳 배트 플로팅 카드 B안(아바타 손 옆 · 락커 버튼 바로 위 · 배경 헬멧 회피) · 안전 지표 MAX 100% 캡 · TIP! 문구 · 비교분석표 중복 빨간 감·코치 문구 삭제
   · v2.3.4: 쇼룸 설명창 [착용]+[해제] 2버튼(14종 · 누르면 즉시 적용+닫힘) / 나머지 9종·락커는 [확인]만
   · v2.3.4: 손 장착 배트·글러브 레이어 제거 → 플로팅 쇼케이스(배트 · 글러브)
   · v2.3.4: 상단 배너 · ~수준 꼬리표 / 내 아이의 야구용품 락커 문구 / 색상 안내 TIP! 우리팀 전용 / A·B·C 5탭 히든 수정 모드
   · v2.3.4: Supabase lvupbc_team_configs 실시간 동기화(읽기 공개 · 쓰기는 관리자 PIN RPC) · 얼굴 사진은 100% 기기 내 저장
   · 3색 상태 시스템: 현재(파랑 #2563EB) · 개인 용품(그린 #16A34A/#ECFDF5) · 추후 필요 예상(코랄 #D06A5D) · 가상체험
   · 메인 하단 = 3대 스탯바(안전 지표 · 팀 프라이드 · 장비 채택도) — 메인 화면 금액 표시 0
   · 내 아이의 야구용품 락커 (#lv-mykid): 별도 전용 화면 · 100% localStorage · 서버 전송 0건
   · 얼굴 사진 스튜디오: 상반신 avatar-front-v3.png 실시간 오버레이 · 축소 0.25 · 화면 sessionStorage 유지
   · history/popstate: #lv-locker / #lv-vote / #lv-modal / #lv-admin / #lv-face / #lv-pin / #lv-mykid */
(function () {
  'use strict';

  var STORAGE_KEY = 'lvupbc_locker_v23';
  var SCREEN_KEY = 'lvupbc_screen';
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

  // v2.3.4: A/B/C(및 빈 안내가 보이는 팀) 히든 수정 모드 — 빈 안내 문구/노란 필터 배너 5연속 탭으로 ON↔OFF
  var hiddenEdit = { a: false, b: false, c: false, our: false };
  var editTap = null;           // { count, last } — 5연속(<=500ms 간격)이면 즉시 토글
  var EDIT_TAP_N = 5;
  var EDIT_TAP_GAP = 500;

  // v2.3.4: Supabase 실시간 팀 구성 동기화 (lvupbc_* 전용 · 기존 narutr_*/roster_*/js-todo 와 완전 분리)
  var SB_URL = 'https://sluupjpyaacppgukrkpu.supabase.co';
  var SB_KEY = 'sb_publishable_EVuI8Kmhkp7h9r32se4mgw_QvN_7_hv';
  var SB_CONFIG_PATH = '/rest/v1/lvupbc_team_configs';
  var SB_SAVE_RPC = '/rest/v1/rpc/lvupbc_save_team';
  var PIN_SESSION_KEY = 'lvupbc_admin_pin_session';   // 탭(sessionStorage)에만 — localStorage 절대 금지
  var WEARABLE = (LV.WEARABLE_IDS || ['windbreaker', 'pullover', 'jacket', 'tracksuit_top', 'tracksuit_bottom',
    'backpack', 'shoes', 'helmet', 'batglove', 'leg', 'elbow', 'sliding', 'bat', 'glove']).slice();
  var FLOAT_BAT_ICON = 'assets/icons/icon-bat.png';
  var FLOAT_GLOVE_ICON = 'assets/glove-showcase.png';

  // history back-stack for layers (Android / browser back closes only the topmost layer)
  var histStack = [];            // [{ token, layer }]
  var histSeq = 0;
  var closingFromPop = false;

  // face studio working vars
  var facePhoto = null;
  var FACE_Z0 = 0.7;
  var faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
  var faceDrag = null;
  var faceMaskImg = null;        // sharp measured silhouette (editor shading)
  var faceGuideImg = null;       // dashed silhouette outline
  var faceAvatarOver = null;     // avatar-front-v3.png (top half · face cutout transparent)
  var faceTarget = 'player';     // 'player' | 'mykid'

  // measured blank-skin face boundary of avatar-front-v3.png (1024×1536)
  var FACE = { cx: 511, cy: 287, size: 264 };
  // 얼굴 사진 스튜디오 미리보기 뷰포트 (아바타 좌표): 머리·모자·귀·목·어깨 상반신
  var FACE_VIEW = { cx: 512, cy: 350, span: 620 };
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
  /* 받침 유무에 맞는 조사 (트레이닝 → 트레이닝을, 풀오버 → 풀오버를) */
  function josa(word, withBatchim, withoutBatchim) {
    var s = String(word == null ? '' : word);
    var c = s.charCodeAt(s.length - 1);
    if (c >= 0xAC00 && c <= 0xD7A3) return ((c - 0xAC00) % 28 > 0) ? withBatchim : withoutBatchim;
    return withBatchim;
  }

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
    // v2.3.3 per-team wear maps: previews(가상체험) · offs(착용 해제) · ons(명시적 착용)
    st.previews = {}; st.offs = {}; st.ons = {};
    LV.TEAM_ORDER.forEach(function (tid) { st.previews[tid] = {}; st.offs[tid] = {}; st.ons[tid] = {}; });
    if (raw.preview && typeof raw.preview === 'object') {      /* v2.3.x our-team 미리보기 마이그레이션 */
      LV.ITEMS.forEach(function (it) { if (raw.preview[it.id] === true) st.previews.our[it.id] = true; });
    }
    ['previews', 'offs', 'ons'].forEach(function (key) {
      var src = raw[key];
      if (!src || typeof src !== 'object') return;
      LV.TEAM_ORDER.forEach(function (tid) {
        if (tid !== 'our') return;   /* v2.3.7: A/B/C 읽기 전용 — 기기에 남은 가상체험·해제 값 무시 */
        var m = src[tid];
        if (m && typeof m === 'object') LV.ITEMS.forEach(function (it) { if (m[it.id] === true) st[key][tid][it.id] = true; });
      });
    });
    st.preview = st.previews.our;   /* legacy alias */
    /* 내 아이의 야구용품 락커 (100% localStorage 전용) */
    st.mykid = null;
    if (raw.mykid && typeof raw.mykid === 'object') {
      var mk = {
        name: typeof raw.mykid.name === 'string' ? raw.mykid.name.slice(0, 12) : '',
        number: typeof raw.mykid.number === 'string' ? raw.mykid.number.replace(/[^0-9]/g, '').slice(0, 3) : '',
        pos: LV.COPY.myKidPositions.indexOf(raw.mykid.pos) >= 0 ? raw.mykid.pos : '',
        face: (typeof raw.mykid.face === 'string' && raw.mykid.face) ? raw.mykid.face : null,
        owns: {}
      };
      LV.ITEMS.forEach(function (it) { mk.owns[it.id] = !!(raw.mykid.owns && raw.mykid.owns[it.id] === true); });
      st.mykid = mk;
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
  /* v2.3.3 per-team wear maps */
  function previewOf(tabId) { tabId = tabId || S.tab; return (S.previews && S.previews[tabId]) || {}; }
  function offOf(tabId) { tabId = tabId || S.tab; return (S.offs && S.offs[tabId]) || {}; }
  function onOf(tabId) { tabId = tabId || S.tab; return (S.ons && S.ons[tabId]) || {}; }

  /* 우리팀: 기본 확정 금액에 반영되는 품목 (기본 적용 ON) */
  function ourPricedList() { return includedOf('our'); }
  /* 우리팀 전용: 가상체험 중인 기본 외 품목 (v2.3.7: A/B/C 읽기 전용 — 가상체험 0) */
  function previewList(tabId) {
    tabId = tabId || S.tab;
    if (tabId !== 'our') return [];
    var inc = includedOf(tabId);
    var pv = previewOf(tabId);
    var out = [];
    LV.ITEMS.forEach(function (it) {
      if (S.active[it.id] === false) return;
      if (inc.indexOf(it.id) >= 0) return;
      if (pv[it.id] === true) out.push(it.id);
    });
    return out;
  }
  function ourPreviewList() { return previewList('our'); }
  /* 아바타에 실제로 입혀진 품목 — v2.3.7: A/B/C는 현재(포함) 품목 그대로 100% 일치, 우리팀만 해제+가상체험 */
  function wornList(tabId) {
    tabId = tabId || S.tab;
    var inc = includedOf(tabId);
    if (tabId !== 'our') return inc;
    var off = offOf(tabId);
    var worn = inc.filter(function (id) { return !off[id]; });
    return worn.concat(previewList(tabId));
  }
  function ourWornList() { return wornList('our'); }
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
  /* ── 3대 지표 (v2.3.3) ── */
  function safetyOf(tabId) {
    var ids = teamIncluded(tabId || S.tab);
    var pts = LV.safePoints(ids);
    var pct = LV.safePct(ids);
    return { pts: pts, pct: pct, grade: LV.safeGrade(pct) };
  }
  function prideOf(tabId) {
    var ids = teamIncluded(tabId || S.tab);
    return { pts: LV.pridePts(ids), pct: LV.pridePct(ids) };
  }
  function adoptionOf(tabId) {
    var ids = teamIncluded(tabId || S.tab);
    return { pts: ids.length, pct: LV.adoptionPct(ids) };
  }
  /* 트레이닝(상·하의 일체형 레이어) 사용 가능 여부: 아바타 착용 목록(포함−해제+가상체험) 기준 */
  function hasTracksuit(tabId, worn) {
    tabId = tabId || S.tab;
    worn = worn || wornList(tabId);
    return worn.indexOf('tracksuit_top') >= 0 || worn.indexOf('tracksuit_bottom') >= 0;
  }
  function currentTopOuter(tabId, worn) {
    tabId = tabId || S.tab;
    worn = worn || wornList(tabId);
    var t = LV.teamById(tabId);
    var chosen = S.topByTeam ? S.topByTeam[tabId] : null;
    if (chosen === 'none') return null;
    if (chosen === 'tracksuit') {
      if (hasTracksuit(tabId, worn)) return 'tracksuit';
    } else if (chosen && worn.indexOf(chosen) >= 0) return chosen;
    if (t && t.defaultTop && t.defaultTop !== 'none' && worn.indexOf(t.defaultTop) >= 0) return t.defaultTop;
    var cands = ['pullover', 'windbreaker', 'jacket'];
    for (var i = 0; i < cands.length; i++) if (worn.indexOf(cands[i]) >= 0) return cands[i];
    return null;
  }
  /* 헬멧이 지금 아바타에 착용되는지 (전체 모드: 가상체험 또는 명시적 착용일 때만 모자 대신 표시) */
  function helmetWorn(tabId, worn) {
    tabId = tabId || S.tab;
    worn = worn || wornList(tabId);
    if (worn.indexOf('helmet') < 0) return false;
    if (S.mode !== 'all') return true;
    return previewOf(tabId).helmet === true || onOf(tabId).helmet === true;
  }
  function computeWear(tabId) {
    tabId = tabId || S.tab;
    var inc = teamIncluded(tabId);
    var worn = wornList(tabId);
    function has(id) { return worn.indexOf(id) >= 0; }
    var top = currentTopOuter(tabId, worn);
    var wear = {};
    if (has('shoes')) wear.shoes = true;
    if (has('backpack') && S.mode === 'all') wear.backpack = true;   /* 백팩은 전체 모드에서만 착용 표시 */
    if (top) wear[top] = true;                                       /* top === 'tracksuit' → 상·하의 일체 트레이닝 레이어 */
    if (S.mode === 'all') {
      /* v2.3.2: 전체 모드에서도 착용(worn) 중인 보호·개인 장비 레이어를 모두 즉시 마운트
         v2.3.4: 손에 들던 글러브·배트 레이어는 아바타에서 완전 제외 (플로팅 쇼케이스 아이콘으로만) */
      ['batglove', 'elbow', 'leg', 'sliding'].forEach(function (id) { if (has(id)) wear[id] = true; });
      if (helmetWorn(tabId, worn)) wear.helmet = true;
      else if (has('hat')) wear.hat = true;
    } else if (S.mode === 'batter') {
      ['batglove', 'elbow', 'leg'].forEach(function (id) { if (has(id)) wear[id] = true; });
      if (has('helmet')) wear.helmet = true;                          /* 타자 모드 기본 = 타자 헬멧 */
      else if (has('hat')) wear.hat = true;
      if (has('sliding')) wear.sliding = true;
    } else {
      if (has('hat')) wear.hat = true;                                /* 수비 모드 기본 = 모자 (글러브 레이어 제외) */
    }
    Object.keys(S.gear || {}).forEach(function (id) {
      if (has(id) && S.gear[id] && S.gear[id].img) wear[id] = true;
    });
    return { inc: inc, top: top, worn: worn, wear: wear };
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
    ['intro', 'squad', 'personal', 'mykid'].forEach(function (n) {
      var el = $('scr-' + n); if (el) el.classList.toggle('active', n === name);
    });
    document.body.dataset.screen = name;
    applyTeamTone();
    /* v2.3.3: Android 카메라 앱 복귀 후 탭 새로고침돼도 보던 화면(스쿼드/쇼룸/내 아이) 유지 */
    try { sessionStorage.setItem(SCREEN_KEY, name); } catch (e) {}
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
        if (LV.NO_AVATAR_LAYER && LV.NO_AVATAR_LAYER[id]) return;   /* v2.3.4: 글러브·배트 손 레이어 제외 (커스텀 이미지도 제외) */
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
      '<div class="meta"><span class="num">' + esc(p.number) + '번</span><span class="nm">' + esc(p.name) + '</span><span class="enterbtn" aria-hidden="true">입장 ▶</span></div>' +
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
    renderStatBars();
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
    placeShowcase();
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
    main.textContent = team.order + ' / 4 · ' + team.label + (team.level ? ' · ' + team.level : '');
    /* v2.3.7: 상단 배너 sub-line — 총 N종 (현재 X · 개인 Y) · 채택도 Z% (하단 배너와 카운트 일치) */
    var cnt = countStatus(S.tab);
    if (sub) sub.textContent = '총 ' + teamCount(S.tab) + '종 (현재 ' + cnt.now + ' · 개인 ' + cnt.own + ') · 채택도 ' + fmtPct(adoptionOf(S.tab).pct);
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
    var worn = wornList(S.tab);
    var top = currentTopOuter(S.tab, worn);
    var list = ['pullover', 'windbreaker', 'jacket'];
    var trOn = isOur
      ? (S.active.tracksuit_top !== false || S.active.tracksuit_bottom !== false)
      : hasTracksuit(S.tab, worn);
    if (isOur) list = list.filter(function (id) { return S.active[id] !== false; });
    else list = list.filter(function (id) { return worn.indexOf(id) >= 0; });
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

  /* v2.3.4: 플로팅 쇼케이스 아이콘 — 배트(우측 락커 바로 위) · 글러브(좌측 캐릭터 오른손 아래)
     · 전체 모드: 둘 다(각자 착용 상태일 때) / 타자 모드: 배트만 / 수비 모드: 글러브만 */
  function floatCardHTML(id, label, icon, extraCls) {
    return '<button type="button" class="sc-card float-card ' + (extraCls || '') + '" data-show-item="' + id + '" aria-label="' + esc(label + ' 상세 보기') + '">' +
      '<span class="sc-box"><img src="' + icon + '" alt="" draggable="false"></span>' +
      '<span class="sc-label">' + esc(label) + '</span></button>';
  }
  function showcaseState() {
    var worn = wornList(S.tab);
    return { bat: worn.indexOf('bat') >= 0, glove: worn.indexOf('glove') >= 0 };
  }
  function renderShowcase() {
    var l = $('showLeft'), r = $('showRight'); if (!l || !r) return;
    var bar = $('allBanner');
    var allMode = S.mode === 'all';
    if (bar) bar.hidden = !allMode;
    l.className = 'showcase show-left float float-glove';
    r.className = 'showcase show-right float float-bat';
    l.style.left = ''; l.style.top = ''; r.style.left = ''; r.style.top = ''; r.style.right = ''; r.style.bottom = '';
    var st = showcaseState();
    var showGlove = st.glove && (S.mode === 'all' || S.mode === 'defense');
    var showBat = st.bat && (S.mode === 'all' || S.mode === 'batter');
    l.innerHTML = showGlove ? floatCardHTML('glove', '글러브', FLOAT_GLOVE_ICON, 'float-glove-card') : '';
    r.innerHTML = showBat ? floatCardHTML('bat', '알벳 배트', FLOAT_BAT_ICON, 'float-bat-card') : '';
    renderAllBanner();
    placeFlipBtn();
    placeShowcase();
  }

  /* 글러브 플로팅 카드: 캐릭터 오른손(보는 사람 왼쪽 손) 바로 아래
     배트 플로팅 카드(v2.3.5 B안): 아바타 스테이지 기준 오른팔·손 바깥선 오른쪽 + [🚪 락커] 버튼 바로 위 + 배경 헬멧 영역 회피
       → 360×800 · 412×915 모두에서 손/락커/헬멧과 겹침 0 */
  function rectsHit(a, b) {
    return Math.min(a.r, b.r) > Math.max(a.l, b.l) && Math.min(a.b, b.b) > Math.max(a.t, b.t);
  }
  function placeShowcase() {
    var wrap = $('stageWrap'), st = $('stage'), l = $('showLeft'), r = $('showRight');
    if (!wrap || !st || !l) return;
    var wr = wrap.getBoundingClientRect(), sr = st.getBoundingClientRect();
    if (!wr.width || !sr.width) return;

    /* ── 배트 (B안): 스테이지 기준 오른손 바깥 + 락커 바로 위 ── */
    if (r) {
      var b = r.querySelector('.sc-card');
      if (!b) { r.style.left = ''; r.style.top = ''; }
      else {
        var bw = b.offsetWidth || 56, bh = b.offsetHeight || 78;
        var handRight = (sr.left - wr.left) + sr.width * (812 / 1024);   /* 아바타 오른팔·손 바깥선 */
        var locker = $('btnLocker');
        var lockerTop = wr.height - 10 - 68;
        if (locker) { var lr = locker.getBoundingClientRect(); if (lr.height) lockerTop = lr.top - wr.top; }
        var bLeft = Math.round(handRight + 6);
        if (bLeft + bw > wr.width - 4) bLeft = Math.max(4, Math.round(wr.width - 4 - bw));
        var bTop = Math.round(lockerTop - 6 - bh);
        /* 배경(9:16 프레임) 오른쪽 선반 헬멧 영역(가로 0.83~0.95 · 세로 0.45~0.52)과 겹치면 비켜 앉힘 */
        var bgf = document.querySelector('.bg-frame');
        if (bgf) {
          var br = bgf.getBoundingClientRect();
          if (br.width) {
            var hz = {
              l: (br.left - wr.left) + br.width * 0.83, r: (br.left - wr.left) + br.width * 0.95,
              t: (br.top - wr.top) + br.height * 0.45, b: (br.top - wr.top) + br.height * 0.52
            };
            if (rectsHit({ l: bLeft, r: bLeft + bw, t: bTop, b: bTop + bh }, hz)) {
              var below = Math.ceil(hz.b + 4);
              if (below + bh <= lockerTop - 4) bTop = below;
              else bTop = Math.max(4, Math.floor(hz.t - bh - 4));
            }
          }
        }
        bTop = Math.max(4, Math.min(bTop, wr.height - bh - 4));
        r.style.right = 'auto'; r.style.bottom = 'auto';
        r.style.left = bLeft + 'px';
        r.style.top = bTop + 'px';
      }
    }

    /* ── 글러브: 캐릭터 오른손(보는 사람 왼쪽 손) 바로 아래 ── */
    var g = l.querySelector('.sc-card');
    if (!g) return;
    var gw = g.offsetWidth || 56, gh = g.offsetHeight || 78;
    var handX = (sr.left - wr.left) + sr.width * (250 / 1024);        /* 캐릭터 오른손(보는 사람 왼손) */
    var handBottom = (sr.top - wr.top) + sr.height * (960 / 1536);
    var legLeft = (sr.left - wr.left) + sr.width * (352 / 1024);       /* 왼쪽 다리 바깥선 — 몸과 겹치지 않게 */
    var left = Math.min(handX - gw / 2, legLeft - gw - 4);
    var top = handBottom + 4;
    var face = $('btnFace');
    if (face) {
      var fr = face.getBoundingClientRect();
      var faceTop = fr.top - wr.top, faceRight = fr.right - wr.left;
      if (top + gh > faceTop && left < faceRight + 6) top = Math.min(top, faceTop - gh - 4);
    }
    left = Math.max(4, Math.min(left, wr.width - gw - 4));
    top = Math.max(4, Math.min(top, wr.height - gh - 4));
    l.style.left = Math.round(left) + 'px';
    l.style.top = Math.round(top) + 'px';
  }

  /* 아이템 상태 (3색 시스템): now=현재(파랑) · own=개인 용품(그린) · expect=추후 필요 예상(코랄) · trial=가상체험 */
  function itemStatus(tabId, id) {
    tabId = tabId || S.tab;
    var it = LV.byId(id);
    if (!it) return { key: 'expect', label: LV.STATUS.expect.label, short: LV.STATUS.expect.short, cls: 'exc' };
    var inc = teamIncluded(tabId);
    var included = inc.indexOf(id) >= 0;
    var previewing = (tabId === 'our') && !included && previewOf(tabId)[id] === true && S.active[id] !== false;
    if (included) {
      if (it.cat === 'personal') return { key: 'own', label: LV.STATUS.personal.label, sub: LV.STATUS.personal.sub, short: LV.STATUS.personal.short, cls: 'own' };
      return { key: 'now', label: LV.STATUS.now.label, short: LV.STATUS.now.short, cls: 'inc' };
    }
    if (previewing) return { key: 'trial', label: LV.STATUS.trial.label, short: LV.STATUS.trial.short, cls: 'exc pv', previewing: true };
    return { key: 'expect', label: LV.STATUS.expect.label, short: LV.STATUS.expect.short, cls: 'exc' };
  }

  /* v2.3.5: 전체 아이템 3탭(현재 · 개인 용품 · 추후 필요) — 현재 + 개인 용품 + 추후 필요 === 23 (중복·누락 0) */
  var ALLTAB_ORDER = ['now', 'own', 'exp'];
  var allTabsTab = 'now';
  function allTabsData(tabId) {
    tabId = tabId || S.tab;
    var out = { now: [], own: [], exp: [] };
    LV.ITEMS.forEach(function (it) {
      var stt = itemStatus(tabId, it.id);
      var key = (stt.key === 'now') ? 'now' : (stt.key === 'own' ? 'own' : 'exp');
      out[key].push({ it: it, stt: stt });
    });
    return out;
  }
  /* v2.3.7: 현재/개인/추후 카운트 — 상단 배너와 하단 배너·락커 헤더가 같은 값을 쓴다 */
  function countStatus(tabId) {
    tabId = tabId || S.tab;
    var inc = includedOf(tabId);
    var own = 0;
    inc.forEach(function (id) { var it = LV.byId(id); if (it && it.cat === 'personal') own += 1; });
    return { now: inc.length - own, own: own, exp: LV.ITEMS.length - inc.length };
  }
  /* 초슬림 1줄 배너 카운트: 현재 N · 개인 N · 추후 N */
  function renderAllBanner() {
    var el = $('allBannerCounts'); if (!el) return;
    var d = allTabsData();
    el.textContent = '현재 ' + d.now.length + ' · 개인 ' + d.own.length + ' · 추후 ' + d.exp.length;
  }
  function allTabCardHTML(entry) {
    var it = entry.it, stt = entry.stt;
    var statLab = (stt.key === 'trial') ? LV.STATUS.trial.label : (stt.key === 'own' ? LV.STATUS.personal.label : stt.label);
    var tag = statLab + ' · 평균 ' + LV.fmtShort(it.avg);
    return '<button type="button" class="at-card st-' + stt.key + '" data-tab-item="' + it.id + '" data-status="' + stt.key + '" aria-label="' + esc(it.name + ' · ' + stt.label + ' · 상세 보기') + '">' +
      (stt.previewing ? '<i class="pvtag at-pv">' + esc(LV.STATUS.trial.label) + '</i>' : '') +
      '<span class="at-icon"><img src="' + it.icon + '" alt="" draggable="false"></span>' +
      '<b class="at-name">' + esc(it.name) + '</b>' +
      '<span class="at-tag">' + esc(tag) + '</span></button>';
  }
  function allTabsSheetHTML() {
    var d = allTabsData();
    var tabs = [['now', '현재', d.now.length], ['own', '개인 용품', d.own.length], ['exp', '추후 필요', d.exp.length]];
    var active = ALLTAB_ORDER.indexOf(allTabsTab) >= 0 ? allTabsTab : 'now';
    var html = '<div class="sheet-head"><h3>전체 아이템 23종</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="at-tabs" role="tablist" aria-label="전체 아이템 분류">';
    tabs.forEach(function (t) {
      var on = t[0] === active;
      html += '<button type="button" class="at-tab at-' + t[0] + (on ? ' on' : '') + '" data-alltab="' + t[0] + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '">' +
        esc(t[1]) + ' <i>(' + t[2] + ')</i></button>';
    });
    html += '</div><p class="at-hint">아이콘을 누르면 상세 설명 · 바로 착용/해제</p>' +
      '<div class="at-grid" data-alltab-grid="' + active + '">';
    var list = d[active];
    if (!list.length) {
      html += '<p class="empty-note at-empty">' + (active === 'now' ? '현재 포함된 팀 장비가 없어요.' : (active === 'own' ? '개인 용품으로 분류된 포함 품목이 없어요.' : '추후 필요한 품목이 없어요.')) + '</p>';
    } else {
      list.forEach(function (e) { html += allTabCardHTML(e); });
    }
    html += '</div>';
    return html;
  }
  function openAllTabs(tab) {
    allTabsTab = ALLTAB_ORDER.indexOf(tab) >= 0 ? tab : 'now';
    openLayer(1, allTabsSheetHTML(), { center: true, sheetClass: 'alltabs', type: 'alltabs' });
  }
  function refreshAllTabs() {
    if (modalType !== 'alltabs') return;
    var layer = layerEl(1); if (!layer) return;
    var sheet = layer.querySelector('.sheet'); if (!sheet) return;
    var sc = sheet.scrollTop;
    sheet.innerHTML = allTabsSheetHTML();
    sheet.scrollTop = sc;
  }

  /* 3대 스탯바 (안전 지표 · 팀 프라이드 · 장비 채택도) — 메인 화면 금액 표시 0 */
  function renderStatBars() {
    var bars = $('statBars'); if (!bars) return;
    var sf = safetyOf(S.tab), pr = prideOf(S.tab), ad = adoptionOf(S.tab);
    bars.dataset.safetyPct = String(sf.pct);
    bars.dataset.safetyGrade = sf.grade.key;
    bars.dataset.pridePct = String(pr.pct);
    bars.dataset.adoptPct = String(ad.pct);
    var sp = $('statSafetyPct'); if (sp) sp.textContent = fmtPct(sf.pct);
    var sfill = $('statSafetyFill'); if (sfill) { sfill.style.width = Math.max(6, Math.min(100, sf.pct)) + '%'; sfill.className = 'sf-' + sf.grade.key; }
    var pp = $('statPridePct'); if (pp) pp.textContent = fmtPct(pr.pct);
    var pfill = $('statPrideFill'); if (pfill) pfill.style.width = Math.max(6, Math.min(100, pr.pct)) + '%';
    var ap = $('statAdoptPct'); if (ap) ap.textContent = fmtPct(ad.pct);
    var afill = $('statAdoptFill'); if (afill) afill.style.width = Math.max(6, Math.min(100, ad.pct)) + '%';
  }

  /* 트레이닝 가상체험: 상·하의를 한 번에 ON/OFF (기어 레이어가 상·하의 일체형이라 쌍으로 다룬다) */
  function setTracksuitPreview(on, tabId) {
    tabId = tabId || S.tab;
    if (!S.topByTeam) S.topByTeam = {};
    var pv = previewOf(tabId);
    var inc = teamIncluded(tabId);
    var canTop = S.active.tracksuit_top !== false && inc.indexOf('tracksuit_top') < 0;
    var canBot = S.active.tracksuit_bottom !== false && inc.indexOf('tracksuit_bottom') < 0;
    pv.tracksuit_top = !!(on && canTop);
    pv.tracksuit_bottom = !!(on && canBot);
    var anyOn = !!(on && (inc.indexOf('tracksuit_top') >= 0 || inc.indexOf('tracksuit_bottom') >= 0 || pv.tracksuit_top || pv.tracksuit_bottom));
    if (anyOn) S.topByTeam[tabId] = 'tracksuit';
    else if (S.topByTeam[tabId] === 'tracksuit') delete S.topByTeam[tabId];
    return anyOn;
  }

  /* 현재 이 아이템이 아바타에 착용 중인지 (착용/해제 버튼 결정) */
  function isWornOnAvatar(tabId, id) {
    tabId = tabId || S.tab;
    var worn = wornList(tabId);
    if (worn.indexOf(id) < 0) return false;
    if (id === 'helmet') return helmetWorn(tabId, worn);
    return true;
  }

  /* 쇼룸: 아이템 착용/해제
     · 포함 품목 → 아바타에서 빼기(해제)/다시 입기(착용)
     · 기본 외 품목 → 가상체험 ON/OFF (금액은 기본 금액에 미반영) */
  function toggleWear(id) {
    var tab = S.tab; var it = LV.byId(id); if (!it) return;
    if (tab !== 'our') { toast('A·B·C팀은 비교 전용이라 착용 변경은 우리팀 LVUPBC에서만 돼요'); return; }
    if (S.active[id] === false) { toast('관리자 설정에서 꺼 둔 아이템이에요'); return; }
    var inc = teamIncluded(tab);
    var pv = previewOf(tab), off = offOf(tab), on = onOf(tab);
    var included = inc.indexOf(id) >= 0;
    if (included) {
      if (isWornOnAvatar(tab, id)) {
        if (id === 'helmet' && S.mode === 'all' && !pv.helmet) delete on.helmet;
        off[id] = true;
        if (S.topByTeam && S.topByTeam[tab] === id) delete S.topByTeam[tab];
        toast('착용 해제 · ' + it.name);
      } else {
        delete off[id];
        if (id === 'helmet' && S.mode === 'all') on.helmet = true;
        toast('착용 · ' + it.name);
      }
    } else {
      if (id === 'tracksuit_top' || id === 'tracksuit_bottom') {
        var onNow = !!(pv.tracksuit_top || pv.tracksuit_bottom);
        setTracksuitPreview(!onNow, tab);
        toast(LV.GEAR_NAMES.tracksuit + ' · ' + LV.STATUS.trial.label + (onNow ? ' OFF' : ' ON'));
      } else if (pv[id]) {
        pv[id] = false;
        if (S.topByTeam && S.topByTeam[tab] === id) delete S.topByTeam[tab];
        toast(it.name + ' · ' + LV.STATUS.trial.label + ' OFF');
      } else {
        pv[id] = true;
        delete off[id];
        if (['windbreaker', 'pullover', 'jacket'].indexOf(id) >= 0) S.topByTeam[tab] = id;
        toast(it.name + ' · ' + LV.STATUS.trial.label + ' ON');
      }
    }
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    if (modalType === 'alltabs') refreshAllTabs();
  }

  /* v2.3.4: 쇼룸 설명창 [착용]/[해제] — 누른 버튼의 상태를 '직접' 적용 (토글 아님)
     · 포함 품목은 착용 해제(off)를 풀거나 걸고, 미포함 품목은 가상체험(preview)을 켜고 끈다 */
  function setWearState(id, want) {
    var tab = S.tab; var it = LV.byId(id); if (!it) return;
    if (tab !== 'our') { toast('A·B·C팀은 비교 전용이라 착용 변경은 우리팀 LVUPBC에서만 돼요'); return; }
    if (S.active[id] === false) { toast('관리자 설정에서 꺼 둔 아이템이에요'); return; }
    if (!S.topByTeam) S.topByTeam = {};
    var inc = teamIncluded(tab);
    var pv = previewOf(tab), off = offOf(tab), on = onOf(tab);
    var included = inc.indexOf(id) >= 0;
    var isTracksuit = (id === 'tracksuit_top' || id === 'tracksuit_bottom');
    var isOuter = (id === 'windbreaker' || id === 'pullover' || id === 'jacket');
    if (want) {
      if (included) {
        delete off[id];
        if (id === 'helmet' && S.mode === 'all') on.helmet = true;
        if (isTracksuit) S.topByTeam[tab] = 'tracksuit';
        else if (isOuter) S.topByTeam[tab] = id;
        toast('착용 · ' + it.name);
      } else if (isTracksuit) {
        setTracksuitPreview(true, tab);
        toast(LV.GEAR_NAMES.tracksuit + ' · ' + LV.STATUS.trial.label + ' ON');
      } else {
        pv[id] = true; delete off[id]; delete on[id];
        if (isOuter) S.topByTeam[tab] = id;
        toast(it.name + ' · ' + LV.STATUS.trial.label + ' ON');
      }
    } else {
      if (included) {
        if (id === 'helmet' && S.mode === 'all' && !pv.helmet) delete on.helmet;
        off[id] = true;
        if (S.topByTeam[tab] === id) delete S.topByTeam[tab];
        if (isTracksuit && S.topByTeam[tab] === 'tracksuit') delete S.topByTeam[tab];
        toast('착용 해제 · ' + it.name);
      } else if (isTracksuit) {
        setTracksuitPreview(false, tab);
        toast(LV.GEAR_NAMES.tracksuit + ' · ' + LV.STATUS.trial.label + ' OFF');
      } else {
        pv[id] = false; delete on[id];
        if (isOuter && S.topByTeam[tab] === id) delete S.topByTeam[tab];
        toast(it.name + ' · ' + LV.STATUS.trial.label + ' OFF');
      }
    }
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    if (modalType === 'alltabs') refreshAllTabs();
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
    if (modalType === 'locker') catChanged = ensureLockerTabHasItems();
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(!catChanged);
  }

  function setTopOuter(id) {
    if (['none', 'windbreaker', 'pullover', 'jacket', 'tracksuit'].indexOf(id) < 0) return;
    if (!S.topByTeam) S.topByTeam = {};
    var tab = S.tab;
    if (id === 'none') {
      S.topByTeam[tab] = 'none';
      save(); renderAllShowroom();
      if (modalType === 'locker') refreshLocker(true);
      toast('유니폼 상의로 전환했어요');
      return;
    }
    var trName = LV.GEAR_NAMES.tracksuit || '트레이닝';
    var inc = teamIncluded(tab);
    if (id === 'tracksuit') {
      if (isOurTab(tab) && S.active.tracksuit_top === false && S.active.tracksuit_bottom === false) return;
      var needTop = S.active.tracksuit_top !== false && inc.indexOf('tracksuit_top') < 0;
      var needBot = S.active.tracksuit_bottom !== false && inc.indexOf('tracksuit_bottom') < 0;
      if (needTop || needBot) {
        var pvOn = setTracksuitPreview(true, tab);
        if (!pvOn) return;
        save(); renderAllShowroom();
        if (modalType === 'locker') refreshLocker(true);
        toast(trName + ' · ' + LV.STATUS.trial.label + ' ON');
      } else {
        S.topByTeam[tab] = 'tracksuit';
        save(); renderAllShowroom();
        if (modalType === 'locker') refreshLocker(true);
        toast(trName + josa(trName, '을', '를') + ' 맨 위에 입혔어요');
      }
      return;
    }
    if (S.active[id] === false) return;
    var it = LV.byId(id);
    if (inc.indexOf(id) < 0) {
      previewOf(tab)[id] = true;
      delete offOf(tab)[id];
      S.topByTeam[tab] = id;
      save(); renderAllShowroom();
      if (modalType === 'locker') refreshLocker(true);
      toast(it.name + ' · ' + LV.STATUS.trial.label + ' ON');
      return;
    }
    delete offOf(tab)[id];
    S.topByTeam[tab] = id;
    save(); renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    toast(it.name + josa(it.name, '을', '를') + ' 맨 위에 입혔어요');
  }

  // ───────────────────────── modal layers + history back-stack ─────────────────────────
  function layerEl(n) { return $('layer' + n); }

  /* real hash fragment per layer so Android hardware/bottom back (Chrome·Samsung Internet·KakaoTalk) reverts it reliably */
  var LAYER_HASH = {
    locker: 'lv-locker', vote: 'lv-vote', compare: 'lv-compare', alltabs: 'lv-tabs', item: 'lv-modal', admin: 'lv-admin', face: 'lv-face', pin: 'lv-pin',
    guide: 'lv-guide', adopt: 'lv-adopt'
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
    try { closers.forEach(function (n) { if (n === 'mykid') exitMyKid(); else closeLayer(n, true); }); }
    finally { closingFromPop = false; }
  }

  // ───────────────────────── locker drawer (view-only · 7/8-tap secret admin) ─────────────────────────
  function tileHTML(it, inc, tabId) {
    var stt = itemStatus(tabId || S.tab, it.id);
    var cls = 'tile ' + stt.cls;
    var stat = (stt.key === 'own') ? LV.STATUS.personal.label : (stt.key === 'now' ? LV.STATUS.now.label : LV.STATUS.expect.short);
    var included = (stt.key === 'own' || stt.key === 'now');
    return '<div class="' + cls + '" data-tile="' + it.id + '" data-status="' + stt.key + '" role="button" tabindex="0" aria-pressed="' + included + '" aria-label="' + esc(it.name + ' · ' + stt.label + ' · 상세 보기') + '">' +
      '<span class="tbadge tb-' + it.tag + '">' + LV.TAGS[it.tag].label + '</span>' +
      '<button type="button" class="tinfo" data-info="' + it.id + '" aria-label="' + esc(it.name + ' 상세 정보') + '">i</button>' +
      (stt.previewing ? '<i class="pvtag tpv">' + esc(LV.STATUS.trial.label) + '</i>' : '') +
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
    var cnt = countStatus(S.tab);
    var sf = safetyOf(S.tab);
    /* v2.3.7: 락커 헤더에 팀 라벨+수준 통일 표기 (A팀 (LOW) 락커 · 취미반 수준) */
    var title = isOur ? '우리팀 LVUPBC 락커 · 내 장비' : team.label + ' 락커 · ' + team.level;
    var html = '<div class="lk-head"><span class="door" aria-hidden="true">🚪</span><h3>' + esc(title) + '</h3>' +
      '<span class="tierpill">' + (isOur ? 'MY TEAM' : team.tier) + '</span>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';

    /* 팀 이름 · 부제 · 품목 수 · 금액 · 안전 지표 */
    html += '<div class="lk-team" data-team-info="' + team.id + '">' +
      '<div class="lk-team-l"><b>' + esc(team.labelFull) + '</b><span>총 ' + inc.length + '종 (현재 ' + cnt.now + ' · 개인 ' + cnt.own + ') · ' + LV.fmt(teamTotal(S.tab)) + '</span></div>' +
      '<div class="lk-safety ' + sf.grade.key + '" data-lk-safety data-pct="' + sf.pct + '" data-grade="' + sf.grade.key + '">' +
        '<span class="lks-lab">안전 지표</span><b class="lks-pct" data-lk-pct>' + fmtPct(sf.pct) + '</b><em class="lks-grade" data-lk-grade>' + sf.grade.label + '</em>' +
        '<span class="lks-gauge" aria-hidden="true"><i style="width:' + Math.max(4, Math.min(100, sf.pct)) + '%"></i></span>' +
      '</div></div>';

    html += '<div class="lk-modes" role="tablist" aria-label="락커 모드 필터">';
    [['all', '전체'], ['batter', '타자'], ['defense', '수비']].forEach(function (m) {
      var on = S.mode === m[0];
      html += '<button type="button" data-mode="' + m[0] + '" class="' + (on ? 'on' : '') + '" role="tab" aria-selected="' + on + '">' + m[1] + '</button>';
    });
    html += '</div>';

    /* v2.3.4: 히든 수정 모드 ON이면 상단 수정 바(1탭 ON↔OFF 안내 + ☁️ 서버 저장 + 끄기) */
    if (isHiddenEdit(S.tab)) {
      html += '<div class="lk-editbar" data-hidden-edit="on" data-edit-team="' + team.id + '">' +
        '<span class="leb-txt">🛠 <b>히든 수정 모드 ON</b> · 아이템 1탭 = 기본 적용 ON↔OFF</span>' +
        '<button type="button" class="btn primary small" data-sb-save="' + team.id + '">☁️ 서버 저장</button>' +
        '<button type="button" class="btn soft small" data-edit-off="1">끄기</button></div>';
    }

    /* 의류 상의 우선 전환 칩 — 전체/타자/수비 모든 탭에서 즉시 적용 */
    html += '<div class="lk-outer" id="lkOuter" aria-label="의류 상의 우선순위 전환">' + outerChipsHTML() + '</div>';

    /* 락커 상단 안내: 1줄 + [안내 더보기] (3색·가상체험·TIP 시각 안내 모달) */
    html += '<div class="lk-notice" data-lk-notice>' +
      '<p class="ln1" data-notice="1">💡 ' + esc(LV.COPY.notice1) + '</p>' +
      '<button type="button" class="guidebtn" data-lk-guide>' + esc(LV.COPY.guideMore) + '</button>' +
      '</div>';
    /* v2.3.7: 모든 팀에서 모드 필터 힌트 + 5연속 탭 히든 수정 모드(우리팀 포함) */
    if (S.mode !== 'all') {
      html += '<div class="lk-hint' + (isOur ? ' our' : '') + '">' + (S.mode === 'batter' ? '타자' : '수비') + ' 모드 자동 필터 중 · 상단 [전체]를 누르면 모든 아이템을 볼 수 있어요!</div>';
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
      body += '<div class="tilegrid">' + items.map(function (it) { return tileHTML(it, inc, S.tab); }).join('') + '</div>';
    }

    if (!isOur) {
      var names = inc.map(function (id) { return LV.byId(id).name; }).join(' · ');
      body += '<div class="tsumbox" data-teamsum="' + team.id + '">' +
        '<div class="tsrow"><span class="tslab safe">안전 지표</span><p>안전 지표 ' + fmtPct(sf.pct) + ' · ' + esc(sf.grade.label) + '</p></div>' +
        '<div class="tsrow"><span class="tslab comp">구성</span><p data-team-comp>' + esc(names) + ' — ' + inc.length + '종</p></div>' +
        '</div>';
    }
    body += '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>';
    body += '<p class="footnote safety" data-safety-note>' + esc(LV.COPY.safetyNote) + '</p>';
    body += '</div>';

    var foot = '<div class="lk-foot"><button type="button" class="btn soft" data-close>닫기</button><button type="button" class="btn primary" id="lkApply">적용하고 닫기</button></div>';
    return html + body + foot;
  }

  /* v2.3.7: 현재 탭에 보이는 아이템이 0개면 아이템이 있는 첫 탭으로 자동 이동 (빈 화면 방지) */
  function ensureLockerTabHasItems() {
    function visibleIn(cat) {
      return LV.itemsByCat(cat).filter(function (it) {
        if (!modeVisible(it)) return false;
        if (isOurTab(S.tab) && S.active[it.id] === false) return false;
        return true;
      });
    }
    if (visibleIn(S.cat).length) return false;
    for (var i = 0; i < LV.CATS.length; i++) {
      var cid = LV.CATS[i].id;
      if (visibleIn(cid).length) {
        S.cat = cid;
        save();
        return true;
      }
    }
    return false;
  }

  function openLocker() {
    cancelPendingTile();
    ensureLockerTabHasItems();
    openLayer(1, lockerSheetHTML(), { sheetClass: 'locker', type: 'locker' });
    syncLockerEditState();
  }

  function syncLockerEditState() {
    var layer = layerEl(1); if (!layer) return;
    var sheet = layer.querySelector('.sheet'); if (!sheet) return;
    sheet.dataset.hiddenEdit = isHiddenEdit(S.tab) ? 'on' : 'off';
    sheet.classList.toggle('edit-on', isHiddenEdit(S.tab));
  }

  function refreshLocker(keepScroll) {
    if (modalType !== 'locker') return;
    ensureLockerTabHasItems();
    var layer = layerEl(1); if (!layer) return;
    var sheet = layer.querySelector('.sheet'); if (!sheet) return;
    var oldBody = sheet.querySelector('.lk-body');
    var sc = (keepScroll && oldBody) ? oldBody.scrollTop : 0;
    sheet.innerHTML = lockerSheetHTML();
    var nb = sheet.querySelector('.lk-body');
    if (nb) nb.scrollTop = sc;
    syncLockerEditState();
  }

  /* v2.3.4: 히든 수정 모드 — 빈 안내 문구 / 노란 모드 필터 배너를 5연속(<=500ms 간격) 탭하면 즉시 ON↔OFF */
  function isHiddenEdit(tabId) {
    tabId = tabId || S.tab;
    return !!(hiddenEdit && hiddenEdit[tabId]);
  }
  function toggleHiddenEdit(tabId) {
    tabId = tabId || S.tab;
    var t = LV.teamById(tabId); if (!t) return;
    hiddenEdit[tabId] = !hiddenEdit[tabId];
    editTap = null;
    if (hiddenEdit[tabId]) ensureLockerTabHasItems();
    if (modalType === 'locker') refreshLocker(true);
    toast(hiddenEdit[tabId]
      ? ('히든 수정 모드 ON · ' + t.label + ' · 아이템 1탭으로 ON↔OFF')
      : ('히든 수정 모드 OFF · ' + t.label));
  }
  function handleHiddenEditTap() {
    var t = LV.teamById(S.tab); if (!t) return;
    var now = Date.now();
    if (editTap && (now - editTap.last) <= EDIT_TAP_GAP) { editTap.count += 1; editTap.last = now; }
    else editTap = { count: 1, last: now };
    if (editTap.count >= EDIT_TAP_N) { editTap = null; toggleHiddenEdit(S.tab); }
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
      if (st.count < 7) openItemModal(id, { readOnly: true });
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
    /* 가상체험 중인 품목이 기본 적용 ON이 되면 예상 추가금액 표에서 빠지고 기본 금액으로 자동 이동 */
    if (on && tab === 'our' && previewOf('our')[id]) previewOf('our')[id] = false;
    if (on && S.previews && S.previews[tab] && S.previews[tab][id]) S.previews[tab][id] = false;
    if (on && S.offs && S.offs[tab]) delete S.offs[tab][id];
    if (!on && tab === 'our' && S.topByTeam && S.topByTeam.our === id) delete S.topByTeam.our;
    save();
    renderAllShowroom();
    if (modalType === 'locker') refreshLocker(true);
    toast((on ? '기본 적용 ON · ' : '기본 적용 OFF · ') + it.name);
  }

  // ───────────────────────── item detail modal (layer 2) ─────────────────────────
  // readOnly: 락커에서 열면 [확인]만
  // v2.3.4: 쇼룸(!readOnly)에서 착용 가능 14종 → [착용](파랑)+[해제](코랄) 항상 나란히 · 누르면 즉시 적용 후 닫힘
  //          나머지 9종(기본 유니폼 6 + 하계티·넥워머·동계 방한장갑)은 쇼룸에서도 [확인]만
  function openItemModal(id, opts) {
    opts = opts || {};
    var readOnly = opts.readOnly === true;
    var it = LV.byId(id); if (!it) return;
    var tab = S.tab;
    var stt = itemStatus(tab, id);
    var stateTxt;
    if (stt.key === 'now') stateTxt = LV.STATUS.now.label + ' ✓';
    else if (stt.key === 'own') stateTxt = LV.STATUS.personal.label + ' ' + LV.STATUS.personal.sub + ' ✓';
    else if (stt.key === 'trial') stateTxt = LV.STATUS.trial.label + ' 중';
    else stateTxt = LV.STATUS.expect.label;
    var stateCls = 'hero-state st-' + stt.key;
    var cat = LV.catById(it.cat);
    var used = !!it.usedRange;
    var pros = it.pros.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var cons = it.cons.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var wornNow = isWornOnAvatar(tab, id);
    /* v2.3.7: A/B/C팀은 읽기 전용 — [착용]/[해제]는 우리팀 LVUPBC에서만 */
    var toggleable = !readOnly && tab === 'our' && WEARABLE.indexOf(id) >= 0;
    var actionBtn = '';
    if (toggleable) {
      actionBtn = '<button type="button" class="btn wear" data-wear="' + it.id + '" data-wear-on="1">착용</button>' +
        '<button type="button" class="btn unwear" data-wear="' + it.id + '" data-wear-off="1">해제</button>';
    } else {
      actionBtn = '<button type="button" class="btn ' + (readOnly ? 'primary' : 'soft') + '" data-close>확인</button>';
    }
    var html = '<div class="item-hero">' +
      '<div class="hero-icon"><img src="' + it.icon + '" alt="" draggable="false"></div>' +
      '<div class="hero-txt"><span class="hero-cat">' + esc(cat.label + ' · ' + it.season) + '</span>' +
      '<span class="hero-name">' + esc(it.name) + '</span>' +
      '<span class="' + stateCls + '" data-item-state>' + esc(stateTxt) + '</span></div>' +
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
      '<div class="modal-actions item-actions" data-item-actions data-readonly="' + (readOnly ? 'true' : 'false') + '" data-toggleable="' + (toggleable ? 'true' : 'false') + '" data-worn="' + (wornNow ? 'true' : 'false') + '">' +
      actionBtn + '</div>';
    cancelPendingTile();
    openLayer(2, html, { center: true, sheetClass: 'item-sheet', type: 'item' });
  }

  // ───────────────────────── guides & adoption modal (v2.3.3) ─────────────────────────
  function gStatusHTML(included, isPersonal) {
    if (included) {
      return isPersonal
        ? '<span class="gstat own">' + esc(LV.STATUS.personal.label) + ' <small>' + esc(LV.STATUS.personal.sub) + '</small></span>'
        : '<span class="gstat now">' + esc(LV.STATUS.now.label) + '</span>';
    }
    return '<span class="gstat exp">' + esc(LV.STATUS.expect.label) + '</span>';
  }

  /* 락커 [안내 더보기] 시각 안내 모달: 3색 미니 타일 + 가상체험 배지 + TIP */
  function openColorGuide(layerN) {
    var html = '<div class="sheet-head"><h3>🎨 ' + esc(LV.COPY.guideTitle) + '</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="cg-list">' +
        '<div class="cg-row"><span class="cg-tile t-now"><img src="assets/icons/icon-top.png" alt=""></span><div class="cg-txt"><b>' + esc(LV.STATUS.now.label) + '</b><span>' + esc(LV.COPY.guideBlue) + '</span></div></div>' +
        '<div class="cg-row"><span class="cg-tile t-own"><img src="assets/icons/icon-helmet.png" alt=""></span><div class="cg-txt"><b>' + esc(LV.STATUS.personal.label) + ' <small>' + esc(LV.STATUS.personal.sub) + '</small></b><span>' + esc(LV.COPY.guideGreen) + '</span></div></div>' +
        '<div class="cg-row"><span class="cg-tile t-exp"><img src="assets/icons/icon-backpack.png" alt=""></span><div class="cg-txt"><b>' + esc(LV.STATUS.expect.label) + '</b><span>' + esc(LV.COPY.guideRed) + '</span></div></div>' +
        /* v2.3.7: 가상체험 안내는 우리팀 LVUPBC 전용 */
        (S.tab === 'our' ? '<div class="cg-row"><span class="cg-badge"><i class="pvtag static">' + esc(LV.STATUS.trial.label) + '</i></span><div class="cg-txt"><b>' + esc(LV.STATUS.trial.label) + '</b><span>' + esc(LV.COPY.guideTrial) + '</span></div></div>' : '') +
      '</div>' +
      /* v2.3.4: TIP! 박스는 우리팀 LVUPBC 창에서만 표시 (A/B/C팀은 숨김) */
      (S.tab === 'our' ? '<div class="cg-tip"><span class="tip-tag">TIP!</span><p>' + esc(LV.COPY.guideTip) + '</p><p class="tip-sub">(' + esc(LV.COPY.guideTipSub) + ')</p></div>' : '') +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openLayer(layerN || 2, html, { center: true, sheetClass: 'guide', type: 'guide' });
  }

  /* 3대 스탯바 탭: 안전 지표 / 팀 프라이드 시각 안내 모달 */
  function openStatGuide(kind) {
    if (kind === 'adopt') { openAdoptionModal(); return; }
    var tab = S.tab;
    var inc = teamIncluded(tab);
    var html = '';
    if (kind === 'safety') {
      var sf = safetyOf(tab);
      html += '<div class="sheet-head"><h3>🛡 안전 지표 안내</h3><span class="gd-pct">' + fmtPct(sf.pct) + '</span><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
        '<p class="gd-intro" data-guide-intro>' + esc(LV.COPY.safeIntro) + '</p><div class="glist" data-guide-list="safety">';
      LV.SAFE_ITEMS.forEach(function (s, i) {
        var it = LV.byId(s.id);
        var has = inc.indexOf(s.id) >= 0;
        html += '<div class="grow" data-guide-item="' + s.id + '"><span class="gicon"><img src="' + it.icon + '" alt=""></span>' +
          '<div class="gtxt"><b>' + (i + 1) + '. ' + esc(it.name) + '</b><span>' + esc(s.short) + ' · 가중치 ' + s.w + '</span></div>' +
          gStatusHTML(has, true) + '</div>';
      });
      html += '</div>';
    } else {
      var pr = prideOf(tab);
      html += '<div class="sheet-head"><h3>💙 팀 프라이드 안내</h3><span class="gd-pct">' + fmtPct(pr.pct) + '</span><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
        '<p class="gd-intro" data-guide-intro>' + esc(LV.COPY.prideIntro) + '</p><div class="glist" data-guide-list="pride">';
      LV.PRIDE_ITEMS.forEach(function (id) {
        var it = LV.byId(id);
        var has = inc.indexOf(id) >= 0;
        html += '<div class="grow" data-guide-item="' + id + '"><span class="gicon"><img src="' + it.icon + '" alt=""></span>' +
          '<div class="gtxt"><b>' + esc(it.name) + '</b><span>' + esc(it.season) + '</span></div>' +
          gStatusHTML(has, false) + '</div>';
      });
      html += '</div>';
    }
    html += '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openLayer(1, html, { center: true, sheetClass: 'guide', type: 'guide' });
  }

  /* 장비 채택도 · 예상 비용 모달 (B팀 100% 기준 · 가상체험 2열 표 · 현재 포함 품목 접기/펴기) */
  function openAdoptionModal() {
    var tab = S.tab;
    var inc = teamIncluded(tab);
    var team = LV.teamById(tab);
    var ad = adoptionOf(tab);
    var pv = previewList(tab);
    var pvSum = pv.reduce(function (a, id) { return a + LV.byId(id).avg; }, 0);
    var baseSum = teamTotal(tab);
    var html = '<div class="sheet-head"><h3>📊 장비 채택도 · 예상 비용</h3><span class="gd-pct">' + fmtPct(ad.pct) + '</span><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="gd-intro" data-adopt-explain>' + esc(LV.COPY.adoptExplain) + '</p>' +
      '<div class="adopt-hero"><div class="adopt-gaugeline"><span>B팀(정식시합 참가팀) 100% 기준</span><b>' + esc(team.labelFull) + ' ' + fmtPct(ad.pct) + ' · ' + ad.pts + '/' + LV.B_BASE + '종</b></div>' +
      '<div class="adopt-gauge" aria-hidden="true"><i style="width:' + Math.max(6, Math.min(100, ad.pct)) + '%"></i></div></div>' +
      '<div class="costsum" data-cost-summary><div class="costsum-l"><span>현재까지 들어간 예상 비용</span><em>현재 ' + inc.length + '종 기준</em></div><b>' + LV.fmt(baseSum) + '</b></div>' +
      '<div class="sechead">가상체험 추가 품목 <span>아바타에 미리 입혀 본 품목</span></div>';
    if (pv.length) {
      html += '<table class="adopt-tbl" data-adopt-tbl><thead><tr><th>품목명</th><th>금액</th></tr></thead><tbody>';
      pv.forEach(function (id) {
        var it = LV.byId(id);
        html += '<tr><td>' + esc(it.name) + '</td><td>' + LV.fmt(it.avg) + '</td></tr>';
      });
      html += '</tbody><tfoot><tr><td>예상 추가금액</td><td data-adopt-extra>+' + LV.fmt(pvSum) + '</td></tr></tfoot></table>';
    } else {
      html += '<p class="adopt-empty" data-adopt-empty>' + esc(LV.COPY.adoptEmpty) + '</p>';
    }
    html += '<button type="button" class="adopt-toggle" id="adoptToggle" aria-expanded="false" data-adopt-toggle>현재 포함 품목 상세표 보기 ▾</button>' +
      '<div class="adopt-included" id="adoptIncluded" data-adopt-included hidden><table class="adopt-tbl"><thead><tr><th>품목명</th><th>금액</th><th>구분</th></tr></thead><tbody>';
    inc.forEach(function (id) {
      var it = LV.byId(id);
      var personal = it.cat === 'personal';
      html += '<tr><td>' + esc(it.name) + '</td><td>' + LV.fmt(it[team.priceKey]) + '</td><td><span class="gstat mini ' + (personal ? 'own' : 'now') + '">' + esc(personal ? LV.STATUS.personal.label : LV.STATUS.now.label) + '</span></td></tr>';
    });
    html += '</tbody></table></div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openLayer(1, html, { sheetClass: 'guide', type: 'adopt' });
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

  /* ── v2.3.5: 비교분석표(1화면) — 우리팀 MY TEAM 골드 hero + 3대 지표 막대 + A/B/C 대비 델타 칩 ── */
  function compareBarRow(label, pct, kind) {
    var p = Math.max(0, Math.min(100, pct));
    return '<div class="tcmp-brow"><span class="tcmp-bl">' + esc(label) + '</span>' +
      '<span class="tcmp-track"><i class="' + kind + '" style="width:' + p + '%"></i></span>' +
      '<b class="tcmp-bv">' + esc(fmtPct(pct)) + '</b></div>';
  }
  /* 델타 = round(우리팀 채택도 − 비교팀 채택도) · >0 초록(+ ▲) / 0 회색(동일) / <0 코랄·빨강(− ▼) */
  function compareDeltaHTML(ourAdoptPct) {
    var html = '';
    ['a', 'b', 'c'].forEach(function (oid) {
      var ot = LV.teamById(oid);
      var d = Math.round(ourAdoptPct - adoptionOf(oid).pct);
      var cls = d > 0 ? 'up' : (d === 0 ? 'flat' : 'down');
      var val = d > 0 ? ('+' + d + '% ▲') : (d === 0 ? '동일 (0%)' : (d + '% ▼'));
      html += '<div class="tcmp-delta ' + cls + '" data-delta-team="' + oid + '" data-delta="' + d + '">' +
        '<b class="tcd-name">' + esc(ot.label) + '</b>' +
        '<span class="tcd-sub">' + esc(ot.level) + '</span>' +
        '<b class="tcd-val">' + esc(val) + '</b></div>';
    });
    return html;
  }
  function compareCardHTML(tid) {
    var t = LV.teamById(tid);
    var sf = safetyOf(tid), pr = prideOf(tid), ad = adoptionOf(tid);
    var n = teamCount(tid), total = teamTotal(tid);
    var bars = '<div class="tcmp-bars">' +
      compareBarRow('안전 지표', sf.pct, 'sf-' + sf.grade.key) +
      compareBarRow('팀 프라이드', pr.pct, 'sf-pride') +
      compareBarRow('장비 채택도', ad.pct, 'sf-adopt') + '</div>';
    if (tid === 'our') {
      return '<div class="tcmp-card hero" data-tcmp="our">' +
        '<div class="tcmp-hhead">' +
          '<span class="tmyteam">MY TEAM</span>' +
          '<b class="tcmp-htitle">' + esc(t.labelFull) + '</b>' +
          '<span class="tcmp-htot"><b>총 ' + n + '종</b> · ' + LV.fmt(total) + '</span>' +
        '</div>' + bars +
        '<div class="tcmp-deltas">' + compareDeltaHTML(ad.pct) + '</div>' +
        '<p class="tcmp-basis" data-delta-basis>' + esc(LV.COPY.compareBasis) + '</p>' +
        '</div>';
    }
    return '<div class="tcmp-card t-' + tid + '" data-tcmp="' + tid + '">' +
      '<div class="tcmp-head2">' +
        '<div class="tcmp-l1">' + esc(t.labelFull) + '</div>' +
        '<div class="tcmp-l2"><b>총 ' + n + '종</b> · ' + LV.fmt(total) + '</div>' +
      '</div>' + bars + '</div>';
  }
  /* ── v2.3.6: 나·루터(나루TR) 조용한 푸터 링크 — 동부산 배치표 .naurutr-foot 스타일 계승 ── */
  var NAURUTR_URL = 'https://narouter.kr/portfolio/';
  var NAURUTR_FOOT_INNER = '우리 동네 알짜 정보 · 나·루터(나루TR)<span class="nf-arrow" aria-hidden="true"> ↗</span>';
  function naurutrFootHTML(extraCls) {
    return '<p class="naurutr-foot' + (extraCls ? ' ' + extraCls : '') + '">' +
      '<a href="' + NAURUTR_URL + '" target="_blank" rel="noopener">' + NAURUTR_FOOT_INNER + '</a></p>';
  }
  function compareSheetHTML() {
    return '<div class="sheet-head"><h3>팀별 장비 비교분석표</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="tcmp-list" data-compare-screen>' +
        compareCardHTML('our') + compareCardHTML('a') + compareCardHTML('b') + compareCardHTML('c') +
      '</div>' +
      '<button type="button" class="btn primary tcmp-cta" id="btnOpenVote" data-open-vote="1">' +
        '<span class="cta-main">새 단체 장비 의견을 듣습니다.</span>' +
        '<span class="cta-sub">안건 시안 보기 ›</span>' +
      '</button>' +
      '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>' +
      naurutrFootHTML('sheet-naurutr');
  }
  function openCompareSheet() {
    openLayer(1, compareSheetHTML(), { sheetClass: 'vote compare', type: 'compare' });
  }

  /* ── v2.3.5: 새 단체 장비 의견을 듣습니다(2화면) — 카톡방 익명 투표 안내 · 앱 내 표 집계 0 · 1~4안 정보 카드 ── */
  function voteOptionsInfoHTML() {
    var opts = buildVoteOptions();
    var html = '';
    opts.forEach(function (o, i) {
      html += '<div class="vcard' + (i === opts.length - 1 ? ' simple' : '') + '" data-vopt="' + i + '">' +
        '<div class="vcard-title">' + esc(o.title) + '</div>';
      if (o.amt) {
        html += '<div class="vcard-amt"><b>' + esc(o.amt) + '</b>' + (o.range ? ' <em>' + esc(o.range) + '</em>' : '') + '</div>';
      }
      if (o.ids && o.ids.length) {
        html += '<div class="vcard-items">';
        o.ids.forEach(function (id) {
          var it = LV.byId(id);
          html += '<span class="vci" data-vitem="' + id + '"><img src="' + it.icon + '" alt=""><span>' + esc(it.name) + '</span></span>';
        });
        html += '</div>';
      }
      if (o.desc && i !== 0) html += '<div class="vcard-desc">' + esc(o.desc) + '</div>';
      html += '</div>';
      if (i === opts.length - 1) {
        html += '<p class="vote-after4" data-vote-after4>' + esc(LV.VOTE_AFTER4) + '</p>';
      }
    });
    return html;
  }

  function voteScreenHTML() {
    return '<div class="sheet-head vote-head">' +
        '<button type="button" class="vback" id="btnVoteBack" data-back-compare="1" aria-label="비교분석표로 돌아가기">‹</button>' +
        '<h3>새 단체 장비 의견을 듣습니다</h3>' +
        '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button>' +
      '</div>' +
      '<div class="vnotice" data-vnotice>' +
        '<b class="vnotice-t">' + esc(LV.COPY.voteKakaoTitle) + '</b>' +
        '<span class="vnotice-s">' + esc(LV.COPY.voteKakaoSub) + '</span>' +
      '</div>' +
      '<p class="vote-note">' + esc(LV.COPY.voteNote) + '</p>' +
      '<div id="voteBlock">' + voteOptionsInfoHTML() + '</div>' +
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
      '<div class="mykid-cta" data-mykid-cta>' +
        '<button type="button" class="mykid-cta-btn" id="btnMyKidStart">' + esc(LV.COPY.myKidCardTitle) + '</button>' +
        '<p class="mykid-cta-sub">' + esc(LV.COPY.myKidCardSub) + '</p>' +
      '</div>' +
      '<p class="footnote">' + esc(LV.COPY.priceNote) + '</p>' +
      '<p class="footnote safety">' + esc(LV.COPY.safetyNote) + '</p>' +
      naurutrFootHTML('sheet-naurutr');
  }

  function openVoteScreen() {
    openLayer(1, voteScreenHTML(), { sheetClass: 'vote', type: 'vote' });
    renderBoardList();
  }

  function refreshVoteUI() {
    if (modalType === 'vote') renderBoardList();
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

  function openFaceStudio(target) {
    faceTarget = (target === 'mykid') ? 'mykid' : 'player';
    facePhoto = null; faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
    openLayer(1, faceStudioHTML(), { type: 'face' });
    wireFaceStudio();
  }

  function faceStudioHTML() {
    var p = currentPlayer();
    var hasFace = (faceTarget === 'mykid') ? !!(S.mykid && S.mykid.face) : !!p.face;
    var html = '<div class="sheet-head"><h3>📷 얼굴 사진 스튜디오</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="privacy">🔒 ' + esc(LV.COPY.facePrivacy) + '</p>';

    if (!facePhoto) {
      html += '<p class="guide-title">직접 촬영 가이드</p>' +
        '<div class="guide-row">' +
          '<div class="guide-fig">' + guideSilhouetteSVG() + '</div>' +
          '<div class="guide-list">' +
            '<div class="guide-item"><span class="g-ic">✅</span><span>정면 · 눈높이 · 밝은 곳</span></div>' +
            '<div class="guide-item bad"><span class="g-ic">❌</span><span>고개 갸우뚱 · 옆모습 · 손 가림</span></div>' +
            '<div class="guide-item bad"><span class="g-ic">❌</span><span>위아래 각도 · 역광</span></div>' +
          '</div>' +
        '</div>' +
        '<button type="button" class="btn primary pick-photo-btn" id="facePick">📷 사진 고르기 / 촬영</button>' +
        '<p class="admin-hint" style="margin-top:8px;text-align:center">사진을 고르면 LVUPBC 모자·귀 위로 내 얼굴이 바로 보여요. 가장자리는 자연스럽게 번져 들어가요.</p>' +
        (hasFace ? '<div class="modal-actions"><button type="button" class="btn soft" id="faceRemove">🗑 지금 얼굴 빼기</button></div>' : '');
      return html;
    }

    html += '<div class="face-stage">' +
      '<div class="face-canvas-wrap"><canvas id="faceCanvas" width="360" height="360" aria-label="얼굴 사진 자르기 · 실시간 아바타 미리보기"></canvas></div>' +
      '<div class="face-ctl">' +
        '<div class="zoomline"><span>축소</span><input type="range" id="faceZoom" min="0.25" max="3" step="0.01" value="' + faceEdit.z + '" aria-label="확대 축소"><span>확대</span></div>' +
        '<p class="admin-hint" style="text-align:center;margin:4px 0 0">사진을 끌어서 위치를 잡고, 슬라이더로 크기를 맞추세요. 모자·귀·어깨는 실제 아바타 그대로 미리 보여요.</p>' +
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
      if (faceTarget === 'mykid' && S.mykid) {
        S.mykid.face = null; save(); closeLayer(1); renderMyKid(); toast('얼굴 사진을 뺐어요');
      } else {
        currentPlayer().face = null; save(); closeLayer(1); renderPersonal(); toast('얼굴 사진을 뺐어요');
      }
      faceTarget = 'player';
    });
    if (!faceAvatarOver) {
      loadImg('assets/avatar-front-v3.png').then(function (im) {
        faceAvatarOver = im;
        if ($('faceCanvas') && facePhoto) drawFaceEditor();
      }).catch(function () {});
    }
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
        var k = cv.width / rect.width;                          /* view px → canvas px */
        var toFace = FACE_VIEW.span / FACE.size;                 /* view px → face-box px (360 virtual canvas) */
        faceEdit.tx += (e.clientX - faceDrag.x) * k * toFace;
        faceEdit.ty += (e.clientY - faceDrag.y) * k * toFace;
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
      faceEdit.z = parseFloat(zoom.value) || FACE_Z0;
      drawFaceEditor();
    });
    var reset = $('faceReset');
    if (reset) reset.addEventListener('click', function () {
      faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
      if (zoom) zoom.value = String(FACE_Z0);
      drawFaceEditor();
    });
    /* ※ v2.3.3: #faceApply 직접 addEventListener 제거 — onModalClick 위임 핸들러 하나만 남긴다(중복 적용 방지) */
  }

  /* v2.3.3 얼굴 사진 스튜디오 에디터
     · 상반신 avatar-front-v3.png (모자·귀·목·어깨, 얼굴 컷아웃 투명)을 사진 위에 실시간 오버레이
     · 사진은 부드러운 얼굴 마스크 모양 안에만 그려지고, 드래그·줌은 360×360 페이스 박스 기준으로 계산 */
  function drawFaceEditor() {
    var cv = $('faceCanvas'); if (!cv) return;
    var W = cv.width, H = cv.height;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#eaf2ff'; ctx.fillRect(0, 0, W, H);
    var vx0 = FACE_VIEW.cx - FACE_VIEW.span / 2;
    var vy0 = FACE_VIEW.cy - FACE_VIEW.span / 2;
    var kv = W / FACE_VIEW.span;                 /* avatar px → view px */
    if (facePhoto) {
      var off = document.createElement('canvas'); off.width = 360; off.height = 360;
      var octx = off.getContext('2d');
      var img = facePhoto;
      var s0 = Math.max(360 / img.naturalWidth, 360 / img.naturalHeight);
      var s = s0 * faceEdit.z;
      var dw = img.naturalWidth * s, dh = img.naturalHeight * s;
      var dx = 180 + faceEdit.tx - dw / 2;
      var dy = 180 + faceEdit.ty - dh / 2;
      octx.drawImage(img, dx, dy, dw, dh);
      var k360 = 360 / FACE.size;
      var mox = -(FACE.cx - FACE.size / 2) * k360;
      var moy = -(FACE.cy - FACE.size / 2) * k360;
      octx.globalCompositeOperation = 'destination-in';
      if (faceMaskImg) {
        octx.drawImage(faceMaskImg, mox, moy, 1024 * k360, 1536 * k360);
      } else {
        octx.beginPath(); octx.ellipse(180, 180, 360 * 0.36, 360 * 0.27, 0, 0, Math.PI * 2); octx.fill();
      }
      octx.globalCompositeOperation = 'source-over';
      var fx = (FACE.cx - FACE.size / 2 - vx0) * kv;
      var fy = (FACE.cy - FACE.size / 2 - vy0) * kv;
      var fsz = FACE.size * kv;
      ctx.drawImage(off, fx, fy, fsz, fsz);
    }
    if (faceAvatarOver) {
      var ax = (0 - vx0) * kv, ay = (0 - vy0) * kv;
      ctx.drawImage(faceAvatarOver, ax, ay, 1024 * kv, 1536 * kv);
    }
    var eyeY = (272 - vy0) * kv;
    ctx.beginPath(); ctx.moveTo(W * 0.22, eyeY); ctx.lineTo(W * 0.78, eyeY);
    ctx.strokeStyle = 'rgba(255,255,255,.9)'; ctx.lineWidth = W * 0.008; ctx.setLineDash([W * 0.03, W * 0.024]); ctx.stroke(); ctx.setLineDash([]);
  }

  function handleFaceFile(file) {
    if (!file) return;
    loadImg(URL.createObjectURL(file)).then(function (img) {
      facePhoto = img;
      faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
      redrawFaceStudio();
      toast('사진을 불러왔어요. 얼굴에 맞춰 보세요');
    }).catch(function () { toast('이미지를 읽을 수 없어요'); });
  }

  function applyFace() {
    var cv = $('faceCanvas'); if (!cv || !facePhoto) return;
    var W = 360;   /* 360×360 페이스 박스 가상 캔버스 기준 (에디터와 동일) */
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
    if (faceTarget === 'mykid' && S.mykid) {
      S.mykid.face = url;
      save();
      facePhoto = null; faceTarget = 'player';
      closeLayer(1);
      renderMyKid();
      toast('내 아이 얼굴 사진을 저장했어요 (본인 폰에만)');
      return;
    }
    currentPlayer().face = url;
    save();
    facePhoto = null; faceTarget = 'player';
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

  // ───────────────────────── Supabase 실시간 팀 구성 동기화 (v2.3.4 · lvupbc_* 전용) ─────────────────────────
  /* · 읽기: 앱 로드 시 GET /rest/v1/lvupbc_team_configs → 응답이 200일 때만 조용히 덮어쓰다(localStorage 캐시).
     · 404(아직 lvupbc-setup.sql 미실행) · 네트워크 오류 · 빈 응답은 사용자 알림·콘솔 출력 없이 data.js 기본값 유지.
     · 쓰기: 히든 수정 모드/ADMIN의 [☁️ 서버 저장] → 관리자 PIN 한 번 입력(sessionStorage) → POST rpc/lvupbc_save_team.
     · 요청은 Blob Worker 안에서 보낸다: 404 같은 네트워크 오류가 브라우저 콘솔에 찍히지 않고 조용히 끝난다.
     · 선수 얼굴 사진·내 아이의 야구용품 락커는 100% localStorage 전용 — 서버로 전송하지 않는다. */
  function sbHeaders() {
    return { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, Accept: 'application/json' };
  }
  function sbWorkerFetch(method, path, bodyObj) {
    return new Promise(function (resolve, reject) {
      if (typeof Worker === 'undefined' || typeof Blob === 'undefined' || !window.URL || !URL.createObjectURL) { reject(new Error('no-worker')); return; }
      var src = "(function(){onmessage=function(e){var d=e.data;var o={method:d.method,headers:d.headers,cache:'no-store'};if(d.body)o.body=d.body;fetch(d.url,o).then(function(r){return r.text().then(function(t){var j=null;try{j=JSON.parse(t);}catch(x){};postMessage({status:r.status,ok:r.ok,data:j,text:String(t||'').slice(0,240)});});}).catch(function(err){postMessage({status:0,ok:false,error:String(err||'network')});});};})();";
      var blobUrl, w;
      try { blobUrl = URL.createObjectURL(new Blob([src], { type: 'text/javascript' })); w = new Worker(blobUrl); }
      catch (e) { reject(e); return; }
      var done = false;
      var timer = setTimeout(function () { finish(reject, new Error('timeout')); }, 9000);
      function finish(fn, arg) {
        if (done) return; done = true;
        clearTimeout(timer);
        try { w.terminate(); } catch (e) {}
        try { URL.revokeObjectURL(blobUrl); } catch (e) {}
        fn(arg);
      }
      w.onmessage = function (ev) { finish(resolve, ev.data || {}); };
      w.onerror = function () { finish(reject, new Error('worker-error')); };
      var headers = sbHeaders();
      var body = null;
      if (bodyObj != null) { headers['Content-Type'] = 'application/json'; body = JSON.stringify(bodyObj); }
      w.postMessage({ url: SB_URL + path, method: method, headers: headers, body: body });
    });
  }
  function fetchRemoteTeamConfigs() {
    sbWorkerFetch('GET', SB_CONFIG_PATH + '?select=team_id,included,active', null).then(function (res) {
      if (!res || res.status !== 200 || !Array.isArray(res.data)) return;
      applyRemoteTeamConfigs(res.data);
    }).catch(function () {});   /* 미설치(404) · 오프라인 · Worker 미지원 → 조용히 기본값 유지 */
  }
  function normalizeIds(arr) {
    var ids = [];
    (Array.isArray(arr) ? arr : []).forEach(function (id) { if (typeof id === 'string' && LV.byId(id) && ids.indexOf(id) < 0) ids.push(id); });
    return LV.ITEMS.filter(function (it) { return ids.indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
  }
  function applyRemoteTeamConfigs(rows) {
    var changed = false;
    (rows || []).forEach(function (row) {
      if (!row || LV.TEAM_ORDER.indexOf(row.team_id) < 0) return;
      var tid = row.team_id;
      if (Array.isArray(row.included)) {
        var norm = normalizeIds(row.included);
        if (!S.included[tid] || JSON.stringify(S.included[tid]) !== JSON.stringify(norm)) { S.included[tid] = norm; changed = true; }
        ['offs', 'ons'].forEach(function (key) {
          var m = (S[key] && S[key][tid]) || {};
          Object.keys(m).forEach(function (id) { if (norm.indexOf(id) < 0) delete m[id]; });
        });
      }
      if (tid === 'our' && row.active && typeof row.active === 'object') {
        LV.ITEMS.forEach(function (it) {
          if (typeof row.active[it.id] === 'boolean' && S.active[it.id] !== row.active[it.id]) { S.active[it.id] = row.active[it.id]; changed = true; }
        });
      }
    });
    if (!changed) return;
    save();
    try { if ($('scr-personal') && $('scr-personal').classList.contains('active')) renderAllShowroom(); } catch (e) {}
    if (modalType === 'locker') refreshLocker(true);
    if (modalType === 'alltabs') refreshAllTabs();
    if (document.body.dataset.screen === 'mykid') { try { renderMyKid(); } catch (e) {} }
  }

  function savePayload(teamId) {
    var tid = teamId || S.tab;
    var included = LV.ITEMS.filter(function (it) { return (S.included[tid] || []).indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
    var active = null;
    if (tid === 'our') {
      active = {};
      LV.ITEMS.forEach(function (it) { active[it.id] = S.active[it.id] !== false; });
    }
    return { p_team_id: tid, p_included: included, p_active: active };
  }
  function getSessionPin() { try { return sessionStorage.getItem(PIN_SESSION_KEY) || ''; } catch (e) { return ''; } }
  function setSessionPin(pin) { try { sessionStorage.setItem(PIN_SESSION_KEY, pin); } catch (e) {} }
  function clearSessionPin() { try { sessionStorage.removeItem(PIN_SESSION_KEY); } catch (e) {} }

  /* v2.3.7: 4팀 서버 저장 — 'all'이면 a → b → c → our 순차 저장, 팀 id면 그 팀만 저장 */
  var SB_ALL_TEAMS = ['a', 'b', 'c', 'our'];
  function startServerSave(teamId) {
    teamId = teamId || S.tab;
    var pin = getSessionPin();
    if (pin) { submitServerSave(teamId, pin); return; }
    openSavePinModal(teamId);
  }
  function openSavePinModal(teamId) {
    var isAll = (teamId === 'all');
    var t = LV.teamById(teamId) || LV.teamById(S.tab);
    var who = isAll
      ? '<b>4팀 모두 (A팀 (LOW) · B팀 (MIDDLE) · C팀 (HIGH) · 우리팀 LVUPBC)</b>'
      : '<b>' + esc(t ? t.labelFull : teamId) + '</b>';
    var html = '<div class="sheet-head"><h3>☁️ 서버 저장 · 관리자 PIN</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint" data-sb-target="' + esc(teamId) + '">' + who + ' 구성을 서버에 저장해요. 관리자 PIN을 입력하면 이 탭에서는 다시 묻지 않고, 탭을 닫으면 바로 지워져요.</p>' +
      '<input class="pin-input" id="sbPin" type="password" maxlength="32" placeholder="관리자 PIN (4자리 이상)" aria-label="관리자 PIN" autocomplete="off">' +
      '<p class="err" id="sbPinErr"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="sbPinOk">☁️ 서버 저장</button></div>';
    openLayer(2, html, { center: true, type: 'sbsave' });
    var el = $('sbPin'); if (el) el.focus();
  }
  function sbSaveSingle(teamId, pin) {
    var payload = savePayload(teamId);
    payload.p_pin = String(pin || '');
    return sbWorkerFetch('POST', SB_SAVE_RPC, payload);
  }
  function sbErrorFromResponse(d) {
    var code = d.error || d.code || 'error';
    if (code === 'bad_pin') {
      clearSessionPin();
      var rem = (typeof d.remaining === 'number') ? (' (' + d.remaining + '회 남음)') : '';
      sbSaveFail('PIN이 맞지 않아요' + rem);
      var el = $('sbPin'); if (el) { el.value = ''; el.focus(); }
      return true;
    }
    if (code === 'locked') { sbSaveFail('PIN을 5번 틀려 5분 동안 잠겼어요. 잠시 뒤 다시 시도해 주세요.'); return true; }
    if (code === 'not_configured') { sbSaveFail('관리자 PIN이 아직 서버에 없어요. SQL의 lvupbc_admin_set_pin을 먼저 실행해 주세요.'); return true; }
    if (code === 'pin_too_short') { sbSaveFail('PIN은 4자 이상이어야 해요.'); return true; }
    sbSaveFail('저장하지 못했어요. (' + code + ')');
    return true;
  }
  function submitServerSave(teamId, pin) {
    teamId = teamId || S.tab;
    pin = String(pin || '');
    var errEl = $('sbPinErr');
    if (teamId === 'all') {
      var total = SB_ALL_TEAMS.length;
      function step(i) {
        if (i >= total) {
          setSessionPin(pin);
          if (layer2Type === 'sbsave') closeLayer(2);
          var e2 = $('sbAdminErr'); if (e2) e2.textContent = '';
          toast('4팀 모두 서버에 저장됐어요! 전 학부모님께 반영됩니다.');
          return;
        }
        var tid = SB_ALL_TEAMS[i];
        var t = LV.teamById(tid);
        var lab = t ? t.label : tid;
        if (errEl) errEl.textContent = lab + ' 저장 중… (' + (i + 1) + '/' + total + ')';
        sbSaveSingle(tid, pin).then(function (res) {
          if (!res || res.status === 0 || res.status >= 500) { sbSaveFail(lab + ' 저장 실패 · 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); return; }
          if (res.status === 404) { sbSaveFail('서버 준비가 아직 안 됐어요. (lvupbc-setup.sql 실행 필요)'); return; }
          if (res.status === 401 || res.status === 403) { sbSaveFail('서버가 요청을 거부했어요.'); return; }
          var d = res.data || {};
          if (d.ok === true) { step(i + 1); return; }
          sbErrorFromResponse(d);
        }).catch(function () {
          sbSaveFail(lab + ' 저장 실패 · 서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
        });
      }
      step(0);
      return;
    }
    if (errEl) errEl.textContent = '저장 중…';
    sbSaveSingle(teamId, pin).then(function (res) {
      if (!res || res.status === 0 || res.status >= 500) { sbSaveFail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); return; }
      if (res.status === 404) { sbSaveFail('서버 준비가 아직 안 됐어요. (lvupbc-setup.sql 실행 필요)'); return; }
      if (res.status === 401 || res.status === 403) { sbSaveFail('서버가 요청을 거부했어요.'); return; }
      var d = res.data || {};
      if (d.ok === true) {
        setSessionPin(pin);
        if (layer2Type === 'sbsave') closeLayer(2);
        var e2 = $('sbAdminErr'); if (e2) e2.textContent = '';
        toast('서버에 저장됐어요! 전 학부모님께 반영됩니다.');
        return;
      }
      sbErrorFromResponse(d);
    }).catch(function () {
      sbSaveFail('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
    });
  }
  function sbSaveFail(msg) {
    if (layer2Type === 'sbsave') { var e = $('sbPinErr'); if (e) e.textContent = msg; }
    else if (modalType === 'admin') { var e2 = $('sbAdminErr'); if (e2) e2.textContent = msg; toast(msg); }
    else toast(msg);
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

    /* v2.3.7: 현재 선택한 팀 + 4팀 모두(A·B·C·우리팀) 서버 저장 — PIN 모달·세션 토큰 하나 재사용 */
    var curT = LV.teamById(S.tab) || LV.teamById('our');
    html += '<div class="admin-sec" data-sb-admin><h4>4. ☁️ 서버 저장 (전 학부모님 반영)</h4>' +
      '<p class="admin-hint">현재 선택한 팀 또는 A·B·C·우리팀 4팀 구성을 Supabase 서버에 저장해요. 관리자 PIN을 한 번 입력하면 이 탭에서는 다시 묻지 않고, 탭을 닫으면 바로 지워져요.</p>' +
      '<div class="sbsave-row" data-sb-actions>' +
      '<button type="button" class="btn primary" data-sb-save="' + esc(S.tab) + '" data-sb-cur="1">☁️ 현재 팀(' + esc(curT.label) + ') 서버 저장</button>' +
      '<button type="button" class="btn primary" data-sb-save="all" data-sb-all="1">☁️ 4팀 모두 서버 저장</button>' +
      '</div>' +
      '<p class="err" id="sbAdminErr"></p></div>';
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
    try { sessionStorage.removeItem(SCREEN_KEY); } catch (e) {}
    gearOrig = {}; pendingSelReset(); faceTarget = 'player'; facePhoto = null;
    hiddenEdit = { a: false, b: false, c: false, our: false }; editTap = null;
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

  // ───────────────────────── 내 아이의 야구용품 락커 (#lv-mykid · 100% localStorage) ─────────────────────────
  function mykidOwnedIds() {
    if (!S.mykid || !S.mykid.owns) return [];
    return LV.ITEMS.filter(function (it) { return S.mykid.owns[it.id] === true; }).map(function (it) { return it.id; });
  }
  function mykidStats() {
    var ids = mykidOwnedIds();
    var sp = LV.safePct(ids);
    return { ids: ids, safePct: sp, safeGrade: LV.safeGrade(sp), pridePct: LV.pridePct(ids), adoptPct: LV.adoptionPct(ids) };
  }
  function defaultMyKidOwns() {
    var m = {}; var inc = teamIncluded('our');
    LV.ITEMS.forEach(function (it) { m[it.id] = inc.indexOf(it.id) >= 0; });
    return m;
  }
  function startMyKid() {
    if (S.mykid) return;
    S.mykid = { name: '', number: '', pos: '', face: null, owns: defaultMyKidOwns() };
    save();
    renderMyKid();
    toast('내 아이의 야구용품 락커를 시작해요 · 본인 폰에만 저장돼요');
  }
  function mkStatCard(kind, label, pct, gradeLabel, gradeKey, foot) {
    return '<div class="mk-stat mk-' + kind + '" data-mk-stat="' + kind + '">' +
      '<span class="mks-lab">' + esc(label) + '</span>' +
      '<b class="mks-pct" data-mk-pct="' + kind + '">' + fmtPct(pct) + '</b>' +
      '<span class="mks-gauge" aria-hidden="true"><i data-mk-fill="' + kind + '" style="width:' + Math.max(6, Math.min(100, pct)) + '%"></i></span>' +
      (gradeLabel ? '<em class="mks-grade sg-' + gradeKey + '" data-mk-grade="' + kind + '">' + esc(gradeLabel) + '</em>' : '') +
      '<span class="mks-foot">' + esc(foot) + '</span>' +
      '</div>';
  }
  function mkOwnChip(it) {
    var on = !!(S.mykid && S.mykid.owns && S.mykid.owns[it.id]);
    return '<button type="button" class="mk-chip' + (on ? ' on' : '') + (it.cat === 'personal' ? ' own' : '') + '" data-mk-own="' + it.id + '" role="checkbox" aria-checked="' + on + '">' +
      '<span class="mk-cicon"><img src="' + it.icon + '" alt=""></span><span class="mk-cname">' + esc(it.name) + '</span><i class="mk-check" aria-hidden="true">' + (on ? '✓' : '') + '</i></button>';
  }
  function renderMyKid() {
    var priv = $('mkPrivacy'), box = $('mkContent'); if (!priv || !box) return;
    if (!S.mykid) {
      /* Step 0: 프라이버시 안심 welcome 카드 (프로필 만들기 전) */
      priv.innerHTML = '<div class="mk-welcome" data-mk-welcome>' +
        '<div class="mk-lock" aria-hidden="true">🔒</div>' +
        '<h3>' + esc(LV.COPY.myKidWelcomeTitle) + '</h3>' +
        '<p class="mk-wb">' + esc(LV.COPY.myKidWelcomeBody) + '</p>' +
        '<p class="mk-ws">' + esc(LV.COPY.myKidWelcomeSub) + '</p>' +
        '<button type="button" class="btn primary big" id="mkStart">' + esc(LV.COPY.myKidStart) + '</button></div>';
      box.innerHTML = '';
      return;
    }
    var st = mykidStats();
    var kid = S.mykid;
    var hasFace = !!kid.face;
    var dispName = kid.name ? kid.name : '내 아이';
    var dispNum = kid.number ? (kid.number + '번') : '등번호 미입력';
    var posTxt = kid.pos ? kid.pos : '포지션 미선택';
    var player = { number: kid.number || '0', name: kid.name || '내 아이', face: kid.face || null };
    var avatar = stageHTML(player, 'front', null, { mini: true, noNumber: !kid.number, noPatch: true, noWear: true });
    priv.innerHTML = '<div class="mk-privmini" data-mk-privmini>' + esc(LV.COPY.myKidCompactPriv) + '</div>';
    var html = '';
    /* 내 아이 전용 3대 지표 대시보드 */
    html += '<section class="mk-card mk-idcard" data-mk-idcard>' +
      '<div class="mk-avatar"><div class="stage">' + avatar + '</div></div>' +
      '<div class="mk-idtxt"><span class="mk-num" data-mk-numlabel>🔢 ' + esc(dispNum) + '</span><b class="mk-name" data-mk-name>' + esc(dispName) + '</b><span class="mk-pos" data-mk-poslabel>' + esc(posTxt) + '</span></div>' +
      '</section>' +
      '<section class="mk-stats" aria-label="내 아이의 야구용품 락커 3대 지표">' +
        mkStatCard('safety', '안전 지표', st.safePct, st.safeGrade.label, st.safeGrade.key, '보호 장비 7종 기준') +
        mkStatCard('pride', '팀 프라이드', st.pridePct, null, '', '팀 통일 장비 12종 기준') +
        mkStatCard('adopt', '장비 채택도', st.adoptPct, null, '', 'B팀(정식시합 참가팀) = 100% 기준') +
      '</section>';
    /* Step 1: 캐릭터 만들기 (이름 · 등번호 · 포지션 · 선택 얼굴 사진) */
    html += '<section class="mk-card mk-form" data-mk-step="1"><h3><i>1</i> 선수 정보</h3>' +
      '<div class="mk-frow"><label for="mkName">이름</label><input id="mkName" class="mk-input" type="text" maxlength="12" placeholder="이름 입력" value="' + esc(kid.name) + '" autocomplete="off"></div>' +
      '<div class="mk-frow"><label for="mkNumber">등번호</label><input id="mkNumber" class="mk-input mk-numinput" type="text" inputmode="numeric" maxlength="3" placeholder="예: 7" value="' + esc(kid.number) + '" autocomplete="off"></div>' +
      '<div class="mk-frow mk-posrow"><span class="mk-flab">포지션 <small>(선택)</small></span><div class="mk-poschips" role="group" aria-label="포지션 선택">';
    LV.COPY.myKidPositions.forEach(function (p) {
      var on = kid.pos === p;
      html += '<button type="button" class="mk-poschip' + (on ? ' on' : '') + '" data-mk-pos="' + esc(p) + '" aria-pressed="' + on + '">' + esc(p) + '</button>';
    });
    html += '</div></div>' +
      '<div class="mk-photorow"><button type="button" class="btn soft mk-photobtn" id="mkPhoto">📷 ' + (hasFace ? '얼굴 사진 바꾸기' : '얼굴 사진 넣기 (선택)') + '</button>' +
      (hasFace ? '<button type="button" class="btn soft mk-photorm" id="mkPhotoRemove">빼기</button>' : '') + '</div>' +
      '<p class="mk-privline">🔒 얼굴 사진은 본인 폰에서만 처리 · 서버 전송 0건</p>' +
      '</section>';
    /* Step 2: 보유 장비 체크 (LVUPBC 기본 품목 미리 체크) */
    html += '<section class="mk-card mk-own" data-mk-step="2"><h3><i>2</i> 우리 아이가 가진 장비 체크 <small>LVUPBC 기본 품목이 미리 체크돼 있어요</small></h3>';
    html += '<div class="mk-owngroup"><b>개인 용품 <small>(개인 준비 장비)</small></b><div class="mk-owngrid">';
    LV.ITEMS.filter(function (it) { return it.cat === 'personal'; }).forEach(function (it) { html += mkOwnChip(it); });
    html += '</div></div><div class="mk-owngroup"><b>팀 용품</b><div class="mk-owngrid">';
    LV.ITEMS.filter(function (it) { return it.cat !== 'personal'; }).forEach(function (it) { html += mkOwnChip(it); });
    html += '</div></div></section>';
    box.innerHTML = html;
    updateMyKidStats();
  }
  function updateMyKidStats() {
    if (!S.mykid) return;
    var st = mykidStats();
    var vals = [['safety', st.safePct], ['pride', st.pridePct], ['adopt', st.adoptPct]];
    vals.forEach(function (pair) {
      var el = document.querySelector('[data-mk-pct="' + pair[0] + '"]');
      if (el) el.textContent = fmtPct(pair[1]);
      var fill = document.querySelector('[data-mk-fill="' + pair[0] + '"]');
      if (fill) fill.style.width = Math.max(6, Math.min(100, pair[1])) + '%';
    });
    var g = document.querySelector('[data-mk-grade="safety"]');
    if (g) { g.textContent = st.safeGrade.label; g.className = 'mks-grade sg-' + st.safeGrade.key; }
    var nm = document.querySelector('[data-mk-name]');
    if (nm) nm.textContent = S.mykid.name || '내 아이';
    var nl = document.querySelector('[data-mk-numlabel]');
    if (nl) nl.textContent = '🔢 ' + (S.mykid.number ? (S.mykid.number + '번') : '등번호 미입력');
    var pl = document.querySelector('[data-mk-poslabel]');
    if (pl) pl.textContent = S.mykid.pos ? S.mykid.pos : '포지션 미선택';
  }
  function silentCloseLayers() {
    [1, 2].forEach(function (n) { var el = layerEl(n); if (el) el.remove(); });
    var root = $('modalRoot'); if (root) root.classList.remove('open');
    cancelPendingTile();
    modalType = null; layer2Type = null; adminPreview = null; facePhoto = null; faceTarget = 'player';
  }
  function openMyKid() {
    silentCloseLayers();
    showScreen('mykid');
    renderMyKid();
    histStack.length = 0;
    var token = 'lv' + (++histSeq);
    histStack.push({ token: token, layer: 'mykid', hash: 'lv-mykid' });
    try { history.replaceState({ lvToken: token, lvLayer: 'mykid', lvHash: 'lv-mykid' }, '', '#lv-mykid'); } catch (e) {}
    var sc = $('mkScroll'); if (sc) sc.scrollTop = 0;
  }
  function exitMyKid() {
    histStack = histStack.filter(function (h) { return h.layer !== 'mykid'; });
    try { history.replaceState({ lvBase: true }, '', location.pathname + location.search); } catch (e) {}
    showScreen('personal');
    renderPersonal();
  }
  function backFromMyKid() {
    var hasMyKid = histStack.some(function (h) { return h.layer === 'mykid'; });
    if (hasMyKid) { try { history.back(); return; } catch (e) {} }
    exitMyKid();
  }
  function onMyKidClick(e) {
    var t = e.target;
    if (t.closest('#mkStart')) { startMyKid(); return; }
    if (t.closest('#btnMyKidBack')) { backFromMyKid(); return; }
    var pos = t.closest('[data-mk-pos]');
    if (pos && S.mykid) {
      var v = pos.dataset.mkPos;
      S.mykid.pos = (S.mykid.pos === v) ? '' : v;
      save();
      Array.prototype.forEach.call($('scr-mykid').querySelectorAll('[data-mk-pos]'), function (c) {
        var on = c.dataset.mkPos === S.mykid.pos;
        c.classList.toggle('on', on); c.setAttribute('aria-pressed', on ? 'true' : 'false');
      });
      updateMyKidStats();
      return;
    }
    var own = t.closest('[data-mk-own]');
    if (own && S.mykid) {
      var oid = own.dataset.mkOwn;
      S.mykid.owns[oid] = !S.mykid.owns[oid];
      save();
      own.classList.toggle('on', !!S.mykid.owns[oid]);
      own.setAttribute('aria-checked', S.mykid.owns[oid] ? 'true' : 'false');
      var chk = own.querySelector('.mk-check'); if (chk) chk.textContent = S.mykid.owns[oid] ? '✓' : '';
      updateMyKidStats();
      return;
    }
    if (t.closest('#mkPhoto')) { openFaceStudio('mykid'); return; }
    if (t.closest('#mkPhotoRemove')) {
      if (S.mykid) { S.mykid.face = null; save(); renderMyKid(); toast('얼굴 사진을 뺐어요'); }
      return;
    }
  }
  function onMyKidInput(e) {
    var t = e.target; if (!S.mykid || !t) return;
    if (t.id === 'mkName') {
      S.mykid.name = String(t.value || '').slice(0, 12); save(); updateMyKidStats();
    } else if (t.id === 'mkNumber') {
      var v = String(t.value || '').replace(/[^0-9]/g, '').slice(0, 3);
      if (t.value !== v) t.value = v;
      S.mykid.number = v; save(); updateMyKidStats();
    }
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

    // v2.3.4: 비교 3팀(A/B/C) 락커 — 빈 안내 문구 / 노란 모드 필터 배너 5연속(<=500ms) 탭 → 히든 수정 모드 ON↔OFF
    if (t.closest('.empty-note') || t.closest('.lk-hint')) { handleHiddenEditTap(); return; }
    var edoff = t.closest('[data-edit-off]');
    if (edoff) { if (isHiddenEdit(S.tab)) toggleHiddenEdit(S.tab); return; }
    var sbs = t.closest('[data-sb-save]');
    if (sbs) { startServerSave(sbs.dataset.sbSave || S.tab); return; }
    if (t.closest('#sbPinOk')) {
      var tgtEl = layerEl(2) ? layerEl(2).querySelector('[data-sb-target]') : null;
      var pinEl = $('sbPin');
      submitServerSave(tgtEl ? tgtEl.getAttribute('data-sb-target') : S.tab, pinEl ? pinEl.value : '');
      return;
    }

    // locker
    if (t.closest('#lkApply')) { closeLayer(1); return; }
    var catb = t.closest('.xltab[data-cat]');
    if (catb) { S.cat = catb.dataset.cat; save(); refreshLocker(false); return; }
    var lkm = t.closest('.lk-modes [data-mode]');
    if (lkm) { setMode(lkm.dataset.mode); return; }
    var lkg = t.closest('[data-lk-guide]');
    if (lkg) { openColorGuide(2); return; }
    var info = t.closest('.tinfo');
    if (info) { cancelPendingTile(); openItemModal(info.dataset.info, { readOnly: true }); return; }
    var tile = t.closest('[data-tile]');
    if (tile) {
      /* 히든 수정 모드 ON: 아이템 1탭으로 즉시 기본 적용 ON↔OFF (기존 7탭 제스처는 OFF 상태에서 그대로 동작) */
      if (isHiddenEdit(S.tab)) { setTeamItemIncluded(tile.dataset.tile, teamIncluded(S.tab).indexOf(tile.dataset.tile) < 0); return; }
      handleTileTap(tile.dataset.tile); return;
    }

    // showroom item detail: 착용 / 해제 — v2.3.4: 누르는 즉시 반영 + 설명창 바로 닫힘
    var wr = t.closest('[data-wear]');
    if (wr) {
      var wid = wr.dataset.wear;
      var wantOn = wr.classList.contains('wear');
      setWearState(wid, wantOn);
      closeLayer(2);
      return;
    }

    // adoption modal: 현재 포함 품목 상세표 접기/펴기
    var adt = t.closest('[data-adopt-toggle]');
    if (adt) {
      var box = $('adoptIncluded');
      if (box) {
        var show = box.hidden;
        box.hidden = !show;
        adt.setAttribute('aria-expanded', show ? 'true' : 'false');
        adt.textContent = show ? '현재 포함 품목 상세표 접기 ▴' : '현재 포함 품목 상세표 보기 ▾';
      }
      return;
    }

    // v2.3.5: 전체 아이템 3탭 모달(현재 · 개인 용품 · 추후 필요) — 카드 탭 → 아이템 상세([착용]/[해제] or [확인])
    var atab = t.closest('[data-alltab]');
    if (atab) { allTabsTab = atab.dataset.alltab; refreshAllTabs(); return; }
    var tci = t.closest('[data-tab-item]');
    if (tci) { openItemModal(tci.dataset.tabItem, { readOnly: false }); return; }

    // v2.3.5: 비교분석표(1화면) ↔ 새 단체 장비 의견을 듣습니다(2화면 · 카톡방 익명 투표 안내 · 앱 내 집계 0)
    if (t.closest('[data-open-vote]')) { openVoteScreen(); return; }
    if (t.closest('[data-back-compare]')) { openCompareSheet(); return; }
    if (t.closest('#btnMyKidStart') || t.closest('#btnMyKid')) { openMyKid(); return; }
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
      if (tile && !t.closest('.tinfo')) {
        e.preventDefault();
        if (isHiddenEdit(S.tab)) { setTeamItemIncluded(tile.dataset.tile, teamIncluded(S.tab).indexOf(tile.dataset.tile) < 0); return; }
        handleTileTap(tile.dataset.tile); return;
      }
    }
    if (e.key !== 'Enter') return;
    if (t.id === 'pinIn') { e.preventDefault(); submitPin(); }
    else if (t.id === 'cPin') { e.preventDefault(); verifyCommentPin(); }
    else if (t.id === 'newPin') { e.preventDefault(); saveNewPin(); }
    else if (t.id === 'sbPin') {
      e.preventDefault();
      var tgtEl = layerEl(2) ? layerEl(2).querySelector('[data-sb-target]') : null;
      submitServerSave(tgtEl ? tgtEl.getAttribute('data-sb-target') : S.tab, t.value);
    }
  }

  function onStageWrapClick(e) {
    var sc = e.target.closest('[data-show-item]');
    if (sc) { openItemModal(sc.dataset.showItem); return; }
  }

  /* v2.3.5: 쇼룸 1줄 배너 → 전체 아이템 3탭 모달 */
  function onAllBannerClick() { openAllTabs('now'); }

  function preloadAssets() {
    loadImg('assets/locker-room-blue.png').catch(function () {});
    loadImg('assets/locker-room-wood.png').catch(function () {});
    loadImg('assets/face-mask.png').then(function (im) { faceMaskImg = im; }).catch(function () {});
    loadImg('assets/face-mask-soft.png').catch(function () {});
    loadImg('assets/face-guide.png').then(function (im) { faceGuideImg = im; }).catch(function () {});
    loadImg('assets/avatar-front-v3.png').then(function (im) { faceAvatarOver = im; }).catch(function () {});
    Object.keys(LV.GEAR_FILES).forEach(function (id) {
      if (LV.NO_AVATAR_LAYER && LV.NO_AVATAR_LAYER[id]) return;   /* v2.3.4: 아바타 손 글러브·배트 레이어 미리 받지 않음 */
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
    $('btnFace').addEventListener('click', function () { openFaceStudio('player'); });
    $('btnLocker').addEventListener('click', openLocker);
    $('btnCompare').addEventListener('click', openCompareSheet);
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
    var abn = $('allBanner'); if (abn) abn.addEventListener('click', onAllBannerClick);
    $('squadGrid').addEventListener('click', onSquadClick);
    $('hiddenFile').addEventListener('change', onHiddenFileChange);
    var sb = $('statBars');
    if (sb) sb.addEventListener('click', function (e) {
      var b = e.target.closest('.statbar[data-stat]');
      if (b) openStatGuide(b.dataset.stat);
    });
    var mkscr = $('scr-mykid');
    if (mkscr) {
      mkscr.addEventListener('click', onMyKidClick);
      mkscr.addEventListener('input', onMyKidInput);
    }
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

    /* v2.3.3: 카메라 앱 갔다가 돌아와 Android가 탭을 새로고침해도 보던 화면 유지 */
    var sess = null;
    try { sess = sessionStorage.getItem(SCREEN_KEY); } catch (e) { sess = null; }
    if (sess === 'squad') { showScreen('squad'); renderSquad(); }
    else if (sess === 'personal') { showScreen('personal'); renderPersonal(); }
    else if (sess === 'mykid') {
      showScreen('mykid'); renderMyKid();
      /* 새로고침으로 #lv-mykid에 바로 들어온 경우에도 뒤로가기 → 팀 라커룸으로 가게 히스토리 연결 */
      histStack.length = 0;
      var mkTok = 'lv' + (++histSeq);
      histStack.push({ token: mkTok, layer: 'mykid', hash: 'lv-mykid' });
      try { history.replaceState({ lvToken: mkTok, lvLayer: 'mykid', lvHash: 'lv-mykid' }, '', '#lv-mykid'); } catch (e) {}
    }
    else { showScreen('intro'); renderSquad(); }
    setupHelperBar();
    preloadAssets();
    fetchRemoteTeamConfigs();   /* v2.3.4: lvupbc_team_configs 실시간 구성 불러오기 (미설치/404 → 조용히 기본값) */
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
    previewList: previewList,
    previewOf: previewOf,
    offOf: offOf,
    onOf: onOf,
    wornList: wornList,
    itemStatus: itemStatus,
    isWornOnAvatar: isWornOnAvatar,
    toggleWear: toggleWear,
    safetyOf: safetyOf,
    prideOf: prideOf,
    adoptionOf: adoptionOf,
    mykidStats: mykidStats,
    openMyKid: openMyKid,
    hasTracksuit: hasTracksuit,
    currentTopOuter: currentTopOuter,
    computeWear: computeWear,
    buildVoteOptions: buildVoteOptions,
    allTabsData: allTabsData,
    countStatus: countStatus,
    ensureLockerTabHasItems: ensureLockerTabHasItems,
    openAllTabs: openAllTabs,
    openCompareSheet: openCompareSheet,
    openVoteScreen: openVoteScreen,
    setTeamItemIncluded: setTeamItemIncluded,
    setWearState: setWearState,
    isHiddenEdit: isHiddenEdit,
    toggleHiddenEdit: toggleHiddenEdit,
    hiddenEdit: function () { return JSON.parse(JSON.stringify(hiddenEdit)); },
    showcaseState: showcaseState,
    fetchRemoteTeamConfigs: fetchRemoteTeamConfigs,
    applyRemoteTeamConfigs: applyRemoteTeamConfigs,
    sbWorkerFetch: sbWorkerFetch,
    savePayload: savePayload,
    wearableIds: WEARABLE.slice(),
    getSessionPin: getSessionPin,
    histStack: function () { return histStack.slice(); },
    faceView: FACE_VIEW,
    storageKey: STORAGE_KEY
  };
})();
