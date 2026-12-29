/* LVUPBC Locker Room v2.6 — 인트로 v2.4(S1 보정·하늘 공 반짝 복원·함성 재배치) + STEP 1 1탭 미니 퀘스트 + STEP 3 확정 공지 → 피팅룸 + STEP 4 사이버 코치 배너 + 타자 헬멧 90%
   · v2.6: 인트로 v2.4 경량본(`assets/lvupbc-intro-v24-web.mp4`) · 포스터·preload·오버레이 DOM 1회 생성 재사용(400ms 이상 지연 시에만 스피너) · STEP 1 안전 지표 1탭 전 잠금 CTA(미니 퀘스트 0/1 → 모달 닫기 후 해제) · STEP 3-B 12/30 간담회 확정 공지 5카드 → `피팅룸 입장하기 ›` · STEP 4 첫 진입 사이버 코치 ⓘ 안내 배너(닫기 가능) · `.layer-helmet` scale(.90) · ?v=20261230-v26b
   · v2.5.3: 인트로 오디오 = 원본 v2.3 깨끗한 오디오 트랙(0.8초 페이드인 + -6dB → AAC LC 48kHz 스테레오 192kbps) · 비디오 트랙 무손실 복사(-c:v copy) · 초기 `video.volume = 0.65`(muted false) · 우상단 `건너뛰기 ›` 왼쪽 🔊/🔇 음소거 토글(44×44 · aria-label · 하단 안내 문구 반영) · ?v=20261228-v253
   · v2.5.2: [라커룸 들어가기] → 전체화면 블랙/네이비 오버레이에서 `assets/lvupbc-intro-v23-web.mp4` 재생(playsinline·소리 ON·로딩 스피너·오류 시 #step1 폴백) · 우상단 `건너뛰기 ›`(44px) · ended 자동 입장 · 세션 1회(`lvupbc_intro_seen_v252`) · `?skipIntro=1` 즉시 입장
   · 공통 상단 1줄 헤더: 좌측 `STEP N / 4` 컬러 배지 + 중앙 화면/팀명 + 우측 🔒 · 하단 pill 배너 삭제 · 큰 진행 바 삭제
   · 사이버 코치(3포즈) 1회성 퀘스트 가이드: STEP 1 (3화면: 인사 3문장 → 총 N종 보기 스포트라이트 → 점수 카드 3개 스포트라이트) · STEP 2 1장 · STEP 3 2단계(안내 → 지표 3개 스포트라이트) · STEP 4 1장 · `건너뛰기`만 · 세션 내 스텝당 1회
   · STEP 2: A·B·C 탭 삭제 → 해당 팀 배너 1개 + 좌우 ‹/› 전환 + 3단 배경(A 없음 / 우리·B 블루 락커 / C 우드 락커)
   · STEP 3: 우리팀 노란 배너 + 지표 3개(형광 -30% 스페셜 컬러 · 우리팀 막대 + `비교 ›` + 1줄 분석) + 타팀 대비 3카드 → 큰 모달
   · STEP 3-B: 12/30 간담회 확정 공지 5줄 요약 카드 → `피팅룸 입장하기 ›` (STEP 4 직행) · 전달 말씀 · 남기는 글 팝업은 🔒 관리자 [남기는 글] 탭에서 유지
   · 단일 흐름: STEP 1 우리팀(보기 전용 · 1탭 미니 퀘스트) → STEP 2 타팀 A/B/C → STEP 3 비교 분석 + 확정 공지 → STEP 4 자유 피팅 쇼룸
   · 단일 🔒 관리자 창: PIN → 탭 5개(우리팀/A팀/B팀/C팀/남기는 글) · 23종 체크박스 · [서버 저장] → 실시간 재계산
   · 단일 원본: Supabase lvupbc_team_configs GET(읽기 공개) → S.included → 모든 화면·지표·안건 금액 실시간 자동 계산
   · 얼굴 사진 스튜디오: 이 기기(localStorage)에서만 처리 · 서버 업로드 없음
   · history/popstate: #intro #step1 #step2 #step3 #agenda #entry #step4 + 모달(#lv-item #lv-face #lv-pin #lv-admin)
   · v2.4.1: 첫 대문(#intro) 복원 · STEP 2 3팀 열람 유도(구경 완료 N/3 · 안 봄/✓ · 자동 다음 버튼) · 좌우 ‹/› 전환
   · v2.4.2: STEP 2(A/B/C) 아바타 무대 크기·위치 STEP 1 고정(hotfix) — 품목 칩 영역 고정 높이 + 내부 스크롤/하단 페이드 힌트
   · v2.4.3: (P0 hotfix) style.css 헤더 주석 조기 종료 토큰 제거 → :root 색상 변수 복구 · 펌웨어 변경 없음
   · v2.4.4: '전달 말씀 · 남기는 글' 카드·팝업 정리 · 🔒 관리자 [남기는 글] 탭 → lvupbc_save_agenda_note 서버 저장(미설치 시 localStorage 폴백)
   · v2.4.5: STEP 3 3개 지표 카드(.mcard) 분리 + 우리팀 ★ 강조(연파랑 행·14px 막대·17px 숫자) · .note-body 내부 스크롤(600자 오버플로 방어)
   · v2.5: 대문 하단 나·루터 무테 스탬프(탭 → narouter.kr/portfolio 새 탭) · STEP 1·2 보유 칩 숨김 → '총 N종 보기 ⌄' 버튼 + 3대 지표 카드(100점 만점 정수·누르면 품목 모달) · STEP 3 MY TEAM 배너 확대 + 44px+ A/B/C 대비 칩(누르면 비교 모달) · 지표 카드 = 우리팀 막대+점수+1줄 분석+'타팀 비교 ›'(누르면 4팀 막대+보유/미보유 품목 모달)
   · NO real person / school references */
(function () {
  'use strict';

  var STORAGE_KEY = 'lvupbc_v24';
  var SCREEN_KEY = 'lvupbc_v24_screen';
  var PIN_SESSION_KEY = 'lvupbc_admin_pin_session';   /* 탭(sessionStorage)에만 — localStorage 저장 안 함 */
  var SB_URL = 'https://sluupjpyaacppgukrkpu.supabase.co';
  var SB_KEY = 'sb_publishable_EVuI8Kmhkp7h9r32se4mgw_QvN_7_hv';
  var SB_CONFIG_PATH = '/rest/v1/lvupbc_team_configs';
  var SB_SAVE_RPC = '/rest/v1/rpc/lvupbc_save_team';
  var SB_NOTE_PATH = '/rest/v1/lvupbc_notes?id=eq.agenda&select=id,body,updated_at';
  var SB_NOTE_RPC = '/rest/v1/rpc/lvupbc_save_agenda_note';
  var NOTE_CACHE_KEY = 'lvupbc_note_v244';   /* 서버 미설치 시 폴백 + 즉시 표시용 캐시 (localStorage) */
  var NAURUTR_URL = 'https://narouter.kr/portfolio/';

  var SEEN_KEY = 'lvupbc_v241_seen';          /* STEP 2 3팀 열람 상태 — 탭(sessionStorage)에만 · 새로 열면 처음부터 유도 */
  var COACH_KEY = 'lvupbc_v251_coach';        /* 사이버 코치 완료/건너뛰기 스텝 — 탭(sessionStorage)에만 · 세션 내 스텝당 1회 */
  var INTRO_SEEN_KEY = 'lvupbc_intro_seen_v252'; /* v2.5.2: 인트로 영상 시청/건너뛰기 — 탭(sessionStorage)에만 · 세션 내 1회 재생 */
  var INTRO_VIDEO_SRC = 'assets/lvupbc-intro-v24-web.mp4?v=20261230-v26b'; /* v2.6: 인트로 v2.4 720p 경량본(4.79MB · S1 보정 · 하늘 공 반짝 · 함성 재배치) */
  var INTRO_POSTER_SRC = 'assets/lvupbc-intro-v24-poster.jpg?v=20261230-v26b'; /* v2.6: 인트로 v2.4 첫 프레임 포스터 */
  var INTRO_VOLUME = 0.65; /* v2.5.3: 인트로 초기 볼륨 65% */
  var TEAM_CYCLE = ['a', 'b', 'c'];
  var STEP_INDEX = { intro: 0, step1: 1, step2: 2, step3: 3, agenda: 3, step4: 4 };
  var STEP_HASH = { intro: '#intro', step1: '#step1', step2: '#step2', step3: '#step3', agenda: '#agenda', step4: '#step4' };
  var COACH_POSE = { 1: 'assets/cybercoach-pose1.png', 2: 'assets/cybercoach-pose2.png', 3: 'assets/cybercoach-pose3.png' };
  var MODAL_HASH = { item: '#lv-item', info: '#lv-info', face: '#lv-face', pin: '#lv-pin', admin: '#lv-admin' };
  var TEAM_KEY = ['a', 'b', 'c', 'our'];
  var TOP_GROUP = ['pullover', 'windbreaker', 'jacket', 'tracksuit'];

  var S = null;
  var modalType = null;            // null | 'item' | 'info' | 'face' | 'pin' | 'admin'
  var adminTeam = 'our';
  var adminDraft = null;           // { our:[], a:[], b:[], c:[] }
  var adminSaving = false;
  var noteText = null;             // '남기는 글' 저장값 (null/빈 값이면 기본 안내문)
  var noteSource = 'default';      // 'default' | 'server' | 'local'
  var noteLocalOnly = false;       // true = 서버 미설치 폴백으로 이 기기에만 저장된 글 (서버 행이 빈 값이어도 지우지 않음)
  var adminNoteDraft = '';         // 관리자 [남기는 글] 탭 입력값
  var adminNoteSaving = false;
  var adminNoteNotice = '';        // 메모 탭 안내 문구
  var adminNoteNoticeOk = false;
  var fitTab = 'all';
  var toastTimer = null;
  var longTimer = null;
  var longFired = false;
  var uidN = 0;
  var IMG_CACHE = {};
  var fileHandler = null;
  var seenTeams = new Set();          // STEP 2에서 한 번이라도 본 타팀 (a/b/c)
  var coach = null;                   // { step, screen, idx } — 열려 있는 사이버 코치 상태
  var coachDone = [];                 // 이번 세션에서 이미 보여 준 스텝
  var coachLen = 0;                   // 현재 스텝 코치 화면 수
  var introVideoOpen = false;         // v2.5.2: 인트로 영상 오버레이 열림 상태
  var introLoadingTimer = null;       // v2.6: 400ms 지연 시에만 스피너 표시용 타이머
  var safetyQuestPending = false;     // v2.6: STEP 1 안전 지표 모달이 열린 상태(닫으면 미니 퀘스트 완료)

  // face studio
  var facePhoto = null;
  var FACE_Z0 = 0.7;
  var faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
  var faceDrag = null;
  var faceMaskImg = null;
  var faceAvatarOver = null;
  var FACE = { cx: 511, cy: 287, size: 264 };
  var FACE_VIEW = { cx: 512, cy: 350, span: 620 };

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

  function toast(msg) {
    var t = $('toast'); if (!t) return;
    t.textContent = msg; t.classList.add('show');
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
  function normalizeIds(arr) {
    var ids = [];
    (Array.isArray(arr) ? arr : []).forEach(function (id) { if (typeof id === 'string' && LV.byId(id) && ids.indexOf(id) < 0) ids.push(id); });
    return LV.ITEMS.filter(function (it) { return ids.indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
  }
  function defaultIncluded() {
    return {
      our: LV.DEFAULT_OUR_ON.slice(),
      a: LV.TEAMS.a.included.slice(),
      b: LV.TEAMS.b.included.slice(),
      c: LV.TEAMS.c.included.slice()
    };
  }
  function loadState() {
    var raw = null;
    try { raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || 'null'); } catch (e) { raw = null; }
    if (!raw || typeof raw !== 'object') raw = {};
    var st = {
      step: 'step1',
      view: 'front',
      step2Team: 'b',
      face: null,
      fitWorn: null,
      included: defaultIncluded(),
      helperDismissed: false,
      safetyQuestDone: false,
      fitCoachBannerOff: false
    };
    if (raw.view === 'front' || raw.view === 'back') st.view = raw.view;
    if (raw.step2Team === 'a' || raw.step2Team === 'b' || raw.step2Team === 'c') st.step2Team = raw.step2Team;
    if (typeof raw.face === 'string' && raw.face.indexOf('data:image') === 0) st.face = raw.face;
    st.helperDismissed = raw.helperDismissed === true;
    st.safetyQuestDone = raw.safetyQuestDone === true;
    st.fitCoachBannerOff = raw.fitCoachBannerOff === true;
    if (raw.included && typeof raw.included === 'object') {
      TEAM_KEY.forEach(function (tid) {
        if (Array.isArray(raw.included[tid])) st.included[tid] = normalizeIds(raw.included[tid]);
      });
    }
    if (raw.fitWorn && typeof raw.fitWorn === 'object') {
      var fw = {};
      LV.FIT_ITEMS.forEach(function (f) { fw[f.id] = raw.fitWorn[f.id] === true; });
      st.fitWorn = fw;
    }
    return st;
  }
  var saveWarned = false;
  function save() {
    try { localStorage.setItem(STORAGE_KEY, JSON.stringify(S)); }
    catch (e) {
      if (!saveWarned) { saveWarned = true; toast('기기 저장 공간이 부족해요. 이미지를 줄이거나 정리해 주세요.'); }
    }
  }

  // ───────────────────────── single source of truth (team / metrics) ─────────────────────────
  function includedOf(tid) {
    tid = tid || 'our';
    var arr = (S.included && S.included[tid]) ? S.included[tid] : [];
    return LV.ITEMS.filter(function (it) { return arr.indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
  }
  function countStatus(tid) {
    var inc = includedOf(tid);
    var own = 0;
    inc.forEach(function (id) { var it = LV.byId(id); if (it && it.cat === 'personal') own += 1; });
    return { total: inc.length, now: inc.length - own, own: own };
  }
  function safetyOf(tid) {
    var ids = includedOf(tid);
    var pct = LV.safePct(ids);
    return { pts: LV.safePoints(ids), pct: pct, grade: LV.safeGrade(pct) };
  }
  function prideOf(tid) { return { pts: LV.pridePts(includedOf(tid)), pct: LV.pridePct(includedOf(tid)) }; }
  function adoptionOf(tid) { var ids = includedOf(tid); return { pts: ids.length, pct: LV.adoptionPct(ids) }; }
  function relDelta(tid) { return Math.round(adoptionOf(tid).pct - adoptionOf('our').pct); }
  function sumRange(ids) {
    var out = { low: 0, avg: 0, high: 0 };
    ids.forEach(function (id) { var it = LV.byId(id); if (!it) return; out.low += it.low; out.avg += it.avg; out.high += it.high; });
    return out;
  }
  function manRange(low, high) {
    function man(n) { return Math.round(n / 10000) + '만'; }
    return '약 ' + man(low) + '~' + man(high) + '원';
  }

  // ───────────────────────── v2.4.4 '전달 말씀 · 남기는 글' (서버 lvupbc_notes + localStorage 폴백) ─────────────────────────
  function noteDisplay() {
    var v = (typeof noteText === 'string') ? noteText.trim() : '';
    return v ? v : LV.AGENDA_MEMO_DEFAULT;
  }
  function loadLocalNote() {
    try {
      var raw = JSON.parse(localStorage.getItem(NOTE_CACHE_KEY) || 'null');
      if (raw && typeof raw.body === 'string' && raw.body.trim()) {
        noteText = raw.body; noteSource = 'local'; noteLocalOnly = raw.local_only === true;
      }
    } catch (e) {}
  }
  function saveLocalNote(txt, localOnly) {
    try {
      if (txt) localStorage.setItem(NOTE_CACHE_KEY, JSON.stringify({ body: txt, local_only: !!localOnly, saved_at: new Date().toISOString() }));
      else localStorage.removeItem(NOTE_CACHE_KEY);
    } catch (e) {}
  }
  function fetchRemoteNote() {
    sbWorkerFetch('GET', SB_NOTE_PATH, null).then(function (res) {
      if (!res || res.status !== 200 || !Array.isArray(res.data)) return;   /* 테이블 미설치(404/PGRST205) → 로컬 캐시/기본 문구 유지 */
      var row = null;
      for (var i = 0; i < res.data.length; i++) if (res.data[i] && res.data[i].id === 'agenda') row = res.data[i];
      if (!row || typeof row.body !== 'string') return;
      var body = row.body;
      if (body.trim()) {
        var changed = (body !== noteText);
        noteText = body; noteSource = 'server'; noteLocalOnly = false;
        saveLocalNote(body, false);
        if (changed) render();
      } else if (noteText && !noteLocalOnly) {
        /* 서버가 진본인데 비어 있음 → 기본 안내문으로 되돌림 (폴백 전용 로컬 글은 건드리지 않음) */
        noteText = null; noteSource = 'default';
        saveLocalNote('');
        render();
      }
    }).catch(function () {});
  }

  // ───────────────────────── tone / stage / layers ─────────────────────────
  function applyTone(tone) {
    var cl = document.body.classList;
    ['tone-our', 'tone-a', 'tone-b', 'tone-c'].forEach(function (c) { cl.remove(c); });
    cl.add('tone-' + (tone || 'our'));
    var meta = document.querySelector('meta[name="theme-color"]');
    var map = { our: '#2563eb', a: '#475569', b: '#059669', c: '#1e3a5f' };
    if (meta) meta.setAttribute('content', map[tone || 'our'] || '#2563eb');
  }

  var NUM_FONT = "'Arial Black', Impact, 'Noto Sans CJK KR', 'Malgun Gothic', sans-serif";

  function faceLayerHTML(faceUrl) {
    var bx = FACE.cx - FACE.size / 2, by = FACE.cy - FACE.size / 2;
    var st = 'left:' + r2(bx / 1024 * 100) + '%;top:' + r2(by / 1536 * 100) + '%;width:' + r2(FACE.size / 1024 * 100) + '%;height:' + r2(FACE.size / 1536 * 100) + '%;';
    return '<div class="stage-layer face-layer" data-face="1" style="z-index:' + LV.Z_FACE + '">' +
      '<img class="face-img" src="' + faceUrl + '" alt="" draggable="false" style="' + st + '"></div>';
  }

  /* TEAM A/B/C chest patch — covers the LVUPBC lettering per outerwear (same coords as v2.3) */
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

  /* stageHTML(teamId, view, wear, opts) — wear keys: pullover/windbreaker/jacket/tracksuit/backpack/shoes/helmet/batglove/leg/elbow/sliding */
  function stageHTML(tid, view, wear, opts) {
    opts = opts || {};
    wear = wear || {};
    var team = LV.teamById(tid);
    var layers = [];
    layers.push({ z: LV.Z_BASE, html: '<img class="stage-layer img av-base" data-layer="base" src="assets/avatar-' + view + '.png" alt="" draggable="false" style="z-index:' + LV.Z_BASE + '">' });
    if (view === 'front' && S.face && !opts.noFace) layers.push({ z: LV.Z_FACE, html: faceLayerHTML(S.face) });
    Object.keys(wear).forEach(function (id) {
      if (!wear[id]) return;
      var file = LV.GEAR_FILES[id]; if (!file) return;
      if (view === 'back' && LV.FRONT_ONLY[id]) return;
      var z = LV.GEAR_Z[id] || 50;
      var extra = (id === 'batglove' && wear.sliding) ? ' clip-left' : '';
      layers.push({ z: z, html: '<img class="stage-layer img gear layer-' + id + extra + '" data-gear="' + id + '" src="assets/gear/gear-' + file + '-' + view + '.png" alt="" draggable="false" style="z-index:' + z + '">' });
    });
    if (view === 'front' && !opts.noPatch && team && tid !== 'our') {
      if (!wear.tracksuit) {
        var top = wear.jacket ? 'jacket' : (wear.windbreaker ? 'windbreaker' : (wear.pullover ? 'pullover' : 'none'));
        layers.push({ z: LV.Z_PATCH, html: chestPatchSVG(team, top) });
      }
    }
    layers.sort(function (a, b) { return a.z - b.z; });
    var uid = 'u' + (++uidN);
    return '<div class="stage-inner" data-view="' + view + '" data-uid="' + uid + '">' + layers.map(function (l) { return l.html; }).join('') + '</div>';
  }

  /* v2.4.1: STEP 2 타팀 아바타는 3팀이 한눈에 구분되도록 표시 우선순위/착장 레이어만 다르게 (included 품목·수치·가격 불변)
     A(기본 시작) = 기본 유니폼 + TEAM A 패치 · B(추천 균형) = 풀오버 + 야구가방(백팩) + 헬멧 + 팔꿈치·정강이 보호대 + TEAM B 패치 · C(풀세팅) = 야구잠바 + 야구가방(백팩) + 헬멧 + 팔꿈치·정강이 보호대 + TEAM C 패치 */
  function teamStageWear(tid) {
    var inc = includedOf(tid);
    var t = LV.teamById(tid) || {};
    var wear = {};
    var order = ['pullover', 'windbreaker', 'jacket'];
    if (t.stageOuter && order.indexOf(t.stageOuter) >= 0) {
      order = [t.stageOuter].concat(order.filter(function (x) { return x !== t.stageOuter; }));
    }
    for (var i = 0; i < order.length; i++) {
      if (inc.indexOf(order[i]) >= 0) { wear[order[i]] = true; break; }
    }
    (t.stageExtra || []).forEach(function (id) { if (inc.indexOf(id) >= 0) wear[id] = true; });
    return wear;
  }

  function fitStages() {
    Array.prototype.forEach.call(document.querySelectorAll('#view [data-stage]'), function (st) {
      var box = st.closest('.stagebox'); if (!box) return;
      var cs = getComputedStyle(box);
      var W = box.clientWidth - parseFloat(cs.paddingLeft) - parseFloat(cs.paddingRight);
      var H = box.clientHeight - parseFloat(cs.paddingTop) - parseFloat(cs.paddingBottom);
      if (W <= 0 || H <= 0) return;
      var h = Math.max(120, Math.min(H, W * 1.5));
      st.style.height = Math.round(h) + 'px';
      st.style.width = Math.round(h * 2 / 3) + 'px';
    });
  }

  // ───────────────────────── STEP 2 seen-team tracking ─────────────────────────
  function loadSeen() {
    seenTeams = new Set();
    try {
      var arr = JSON.parse(sessionStorage.getItem(SEEN_KEY) || '[]');
      if (Array.isArray(arr)) arr.forEach(function (id) { if (TEAM_CYCLE.indexOf(id) >= 0) seenTeams.add(id); });
    } catch (e) {}
  }
  function saveSeen() {
    try { sessionStorage.setItem(SEEN_KEY, JSON.stringify(Array.from(seenTeams))); } catch (e) {}
  }
  function markSeen(id) {
    if (TEAM_CYCLE.indexOf(id) < 0 || seenTeams.has(id)) return false;
    seenTeams.add(id); saveSeen(); return true;
  }
  function countSeen() { return seenTeams.size; }
  function nextUnseenTeam(fromId) {
    var i = TEAM_CYCLE.indexOf(fromId);
    for (var k = 1; k <= TEAM_CYCLE.length; k++) {
      var id = TEAM_CYCLE[(i + k) % TEAM_CYCLE.length];
      if (!seenTeams.has(id)) return id;
    }
    return null;
  }

  // ───────────────────────── navigation (hash + popstate) ─────────────────────────
  function isStep(step) { return step === 'intro' || !!STEP_INDEX[step] || step === 'entry'; }
  function normStep(step) { return step === 'entry' ? 'step4' : step; }
  function stepFromHash() {
    var h = (location.hash || '').replace('#', '');
    if (h === 'entry') return 'step4';
    return isStep(h) ? h : null;
  }
  function pushStep(step) {
    try { history.pushState({ lvStep: step }, '', STEP_HASH[step]); } catch (e) {}
  }
  function go(step) {
    step = normStep(step);
    if (!isStep(step) || step === S.step) return;
    pushStep(step);
    showStep(step, true);
  }
  function showStep(step) {
    step = normStep(step);
    if (!isStep(step)) step = 'intro';
    S.step = step;
    try { sessionStorage.setItem(SCREEN_KEY, step); } catch (e) {}
    render();
    maybeShowCoach(step);
  }

  function onPopState(e) {
    var st = e.state;
    if (st && st.lvModal) return;                 /* 앞으로 가기로 모달 상태에 도착 — 무시 */
    if (introVideoOpen) stopIntroVideo(false, false);
    if (coach) closeCoach();
    if (modalType) closeModal(true);
    var step = (st && st.lvStep) ? st.lvStep : (stepFromHash() || 'step1');
    step = normStep(step);
    if (isStep(step) && step !== S.step) showStep(step);
    else if (modalType === null) fitStages();
  }

  // ───────────────────────── modal layer ─────────────────────────
  function openModal(type, innerHTML, opts) {
    opts = opts || {};
    var root = $('modalRoot');
    var oldSheet = root.querySelector('.sheet');
    var sc = oldSheet ? oldSheet.scrollTop : 0;
    root.innerHTML = '<div class="overlay' + (opts.center ? ' center' : '') + '" data-overlay="1"><div class="sheet ' + (opts.sheetClass || '') + '" role="dialog" aria-modal="true">' + innerHTML + '</div></div>';
    root.classList.add('open');
    modalType = type;
    if (opts.replace && history.state && history.state.lvModal) {
      try { history.replaceState({ lvStep: S.step, lvModal: type }, '', MODAL_HASH[type] || '#lv-modal'); } catch (e) {}
    } else if (!opts.noHistory) {
      try { history.pushState({ lvStep: S.step, lvModal: type }, '', MODAL_HASH[type] || '#lv-modal'); } catch (e) {}
    }
    if (opts.keepScroll) { var ns = root.querySelector('.sheet'); if (ns) ns.scrollTop = sc; }
  }
  function closeModal(fromPop) {
    var root = $('modalRoot');
    if (!root) return;
    root.classList.remove('open'); root.innerHTML = '';
    var t = modalType; modalType = null;
    if (t === 'face') { facePhoto = null; faceDrag = null; }
    if (t === 'admin') { adminDraft = null; adminSaving = false; adminNoteSaving = false; adminNoteNotice = ''; adminNoteNoticeOk = false; }
    if (!fromPop && history.state && history.state.lvModal) {
      try { history.back(); } catch (e) {}
    }
    /* v2.6: STEP 1 안전 지표 모달을 닫으면 미니 퀘스트 즉시 완료 → [다음 · 타팀 구경하기] 해제 */
    if (safetyQuestPending) {
      safetyQuestPending = false;
      if (!S.safetyQuestDone) {
        S.safetyQuestDone = true;
        save();
        if (S.step === 'step1') render();
      }
    }
  }

  // ───────────────────────── top bar (v2.5.1 1줄 헤더: STEP N / 4 배지 + 중앙 화면/팀명 + 🔒) ─────────────────────────
  function topInfo(step) {
    if (step === 'step1') return { n: 1, tone: 'blue', title: '우리팀 라커룸' };
    if (step === 'step2') {
      var t = LV.teamById(S.step2Team) || LV.teamById('b');
      return { n: 2, tone: S.step2Team, title: t.label + ' · ' + t.tabSub };
    }
    if (step === 'step3') return { n: 3, tone: 'blue', title: '4팀 비교 · 안건' };
    if (step === 'agenda') return { n: 3, tone: 'blue', title: '확정 공지 · 피팅룸' };
    return { n: 4, tone: 'navy', title: '자유 피팅 쇼룸' };
  }
  function renderTop(step) {
    var lock = '<button type="button" class="lockbtn" id="btnAdmin" aria-label="관리자 설정" title="관리자 설정">🔒</button>';
    if (step === 'intro') { $('topbar').innerHTML = '<div class="tb-right">' + lock + '</div>'; return; }
    var info = topInfo(step);
    var h = '<span class="tb-step tb-' + info.tone + '" data-tb-step="' + info.n + '">STEP ' + info.n + ' / 4</span>';
    h += '<div class="tb-title" data-tb-title>' + esc(info.title) + '</div>';
    h += '<div class="tb-right">' + lock + '</div>';
    $('topbar').innerHTML = h;
  }

  // ───────────────────────── shared HTML pieces ─────────────────────────
  function flipBtnHTML() {
    return '<button type="button" class="flipbtn" data-flip aria-label="앞면과 뒷면 전환">' +
      '<span class="fv' + (S.view === 'front' ? ' on' : '') + '">앞</span><span class="sl">/</span><span class="fv' + (S.view === 'back' ? ' on' : '') + '">뒤</span></button>';
  }
  function floatcardsHTML(tid) {
    var inc = includedOf(tid);
    var h = '';
    if (inc.indexOf('glove') >= 0) {
      h += '<button type="button" class="floatcard fc-left" data-item-open="glove" aria-label="글러브 상세 보기">' +
        '<span class="fc-box"><img src="assets/glove-showcase.png" alt="" draggable="false"></span><span class="fc-label">글러브</span></button>';
    }
    if (inc.indexOf('bat') >= 0) {
      h += '<button type="button" class="floatcard fc-right" data-item-open="bat" aria-label="알벳 배트 상세 보기">' +
        '<span class="fc-box"><img src="assets/icons/icon-bat.png" alt="" draggable="false"></span><span class="fc-label">알벳 배트</span></button>';
    }
    return h;
  }
  function chipsHTML(tid) {
    var inc = includedOf(tid);
    var cur = [], own = [];
    inc.forEach(function (id) { var it = LV.byId(id); (it.cat === 'personal' ? own : cur).push(it); });
    var h = '<div class="chips">';
    if (cur.length) {
      h += '<div class="chiprow"><span class="grp grp-cur">현재 ' + cur.length + '</span>' +
        cur.map(function (it) { return '<span class="chip chip-cur" data-chip="' + it.id + '">' + esc(it.chip || it.name) + '</span>'; }).join('') + '</div>';
    }
    if (own.length) {
      h += '<div class="chiprow"><span class="grp grp-own">개인 ' + own.length + '</span>' +
        own.map(function (it) { return '<span class="chip chip-own" data-chip="' + it.id + '">' + esc(it.chip || it.name) + '</span>'; }).join('') + '</div>';
    }
    return '<div class="chips-wrap">' + h + '</div></div>';
  }
  /* v2.4.2: 품목 칩 영역이 고정 높이보다 길면(A 9종 / B 20종 / C 23종) 하단 페이드 힌트 표시 — 끝까지 스크롤하면 숨김 */
  function syncChipsFade() {
    Array.prototype.forEach.call(document.querySelectorAll('#view .chips-wrap'), function (w) {
      var c = w.querySelector('.chips'); if (!c) return;
      var can = c.scrollHeight > c.clientHeight + 1;
      w.classList.toggle('can-scroll', can);
      w.classList.toggle('at-end', !can || c.scrollTop + c.clientHeight >= c.scrollHeight - 2);
    });
  }
  // ───────────────────────── v2.5 3대 지표 — 100점 만점 정수(점) 통일 ─────────────────────────
  function metricOf(key) {
    for (var i = 0; i < LV.METRICS.length; i++) if (LV.METRICS[i].key === key) return LV.METRICS[i];
    return null;
  }
  function metricPct(key, tid) {
    if (key === 'safety') return safetyOf(tid).pct;
    if (key === 'pride') return prideOf(tid).pct;
    return adoptionOf(tid).pct;
  }
  function metricPts(key, tid) { return Math.round(metricPct(key, tid)); }
  /* 지표별 기준 품목 — 안전: 보호 장비 7종 · 팀 프라이드: 팀 통일 장비 12종 · 장비 채택도: B팀 기본 20종 */
  function metricItemIds(key) {
    if (key === 'safety') return LV.SAFE_ITEMS.map(function (s) { return s.id; });
    if (key === 'pride') return LV.PRIDE_ITEMS.slice();
    return LV.TEAMS.b.included.slice();
  }
  function metricBasisNote(key) {
    if (key === 'safety') return '안전 지표 = 보호 장비 7종(헬멧·팔꿈치·정강이·슬라이딩·배팅장갑·글러브·배트) 기준 100점 만점';
    if (key === 'pride') return '팀 프라이드 = 유니폼 6종 · 츄리닝 상·하 · 바람막이 · 풀오버 · 야구잠바 · 야구가방(백팩) 12종 기준 100점 만점';
    return '장비 채택도 = 정식 시합 참가팀(B팀) 기본 20종 기준 100점 만점';
  }
  /* 1줄 분석글 — 실제 우리팀 포함 품목(S.included.our) 기준 조건부 문구 */
  function metricAnalysis(key) {
    var inc = includedOf('our');
    if (key === 'safety') {
      var miss = LV.SAFE_ITEMS.filter(function (s) { return inc.indexOf(s.id) < 0; });
      if (!miss.length) return '보호 장비 7종을 모두 갖춰 안전 지표가 100점 만점이에요.';
      if (inc.indexOf('helmet') < 0) return '타석 머리 보호(헬멧)부터 비어 있어요. 가장 먼저 챙길 품목이에요.';
      if (miss.length === 1) return LV.byId(miss[0].id).name + ' 하나만 더하면 안전 지표가 100점이 돼요.';
      if (miss.length === 2) return '부상을 막아 주는 보호대류가 2종만 비어 있어요. 필요한 것부터 채우면 좋아요.';
      return '타격·주루 시 부상을 막아 주는 보호대류가 아직 비어 있어요.';
    }
    if (key === 'pride') {
      var pMiss = LV.PRIDE_ITEMS.filter(function (id) { return inc.indexOf(id) < 0; });
      if (!pMiss.length) return '유니폼·츄리닝·단체복까지 모두 갖춰 팀 프라이드가 100점 만점이에요.';
      var uniMiss = LV.UNIFORM6.filter(function (id) { return inc.indexOf(id) < 0; });
      if (!uniMiss.length) {
        var outerLeft = ['windbreaker', 'pullover', 'jacket', 'backpack'].filter(function (id) { return inc.indexOf(id) < 0; });
        if (outerLeft.length >= 2) return '유니폼·츄리닝이 탄탄해요. 동계 단체복까지 더하면 팀 이미지가 확 살아요.';
        if (outerLeft.length === 1) return LV.byId(outerLeft[0]).name + ' 하나만 더하면 팀 프라이드가 100점이에요.';
      }
      return '유니폼·츄리닝이 아직 비어 있어요. 기본 단체복부터 맞추면 팀 이미지가 살아나요.';
    }
    var a = metricPts('adoption', 'our');
    if (a > 100) return '정식 시합 참가팀(B팀) 기준 100점을 넘어섰어요. 시합 준비가 탄탄해요.';
    if (a === 100) return '정식 시합 참가팀(B팀) 기준 100점을 채웠어요. 시합 준비가 탄탄해요.';
    if (a >= 50) return '정식 시합 참가팀(B팀) 기준 절반을 넘었어요. 필요한 것부터 채우면 좋아요.';
    return '정식 시합 참가팀(B팀) 기준 아직 절반이 안 돼요. 필요한 것부터 채우면 좋아요.';
  }

  /* v2.5: STEP 1·2 3대 지표 카드 — 100점 만점 정수(점) · 누르면 해당 보유/미보유 품목 모달 */
  function miniStatHTML(tid) {
    var h = '<div class="mini-stats">';
    LV.METRICS.forEach(function (m) {
      var pts = metricPts(m.key, tid);
      var cls = 'ms-blue';
      if (m.key === 'safety') cls = pts >= 100 ? 'ms-safe' : (pts >= LV.SAFE_WARN_PCT ? 'ms-warn' : 'ms-danger');
      else if (m.key === 'adoption' && pts >= 100) cls = 'ms-safe';
      h += '<button type="button" class="ms" data-metric-open="' + m.key + '" data-mstat="' + m.key + '" aria-haspopup="dialog" aria-label="' + esc(m.short + ' ' + pts + '점 · 보유·미보유 품목 보기') + '">' +
        '<span class="ms-t">' + esc(m.short) + '</span>' +
        '<b class="' + cls + '">' + pts + '<small>점</small></b>' +
        '<em class="ms-more" aria-hidden="true">품목 보기 ›</em></button>';
    });
    return h + '</div>';
  }

  /* v2.5: 보유 품목 칩 목록 숨김 → '총 N종 보기 ⌄' 버튼(누르면 보유/미보유 품목 모달) */
  function totalOpenHTML(tid) {
    var cnt = countStatus(tid);
    return '<button type="button" class="cnt-open" data-items-open="' + tid + '" data-total="' + tid + '" aria-haspopup="dialog" aria-label="' + esc('총 ' + cnt.total + '종 보유·미보유 품목 보기') + '">' +
      '<b>총 ' + cnt.total + '종 보기</b><span class="co-chev" aria-hidden="true">⌄</span></button>';
  }

  // ───────────────────────── INTRO (v2.5.2 슬림화 2카드 — 라커룸 카드 + 공식 나·루터 배너 카드 · v2.3 인트로 영상 연결) ─────────────────────────
  function htmlIntro() {
    var h = '<div class="stagebox intro-stage"><div class="stage" data-stage>' + stageHTML('our', 'front', {}, {}) + '</div></div>';
    h += '<div class="intro-wrap">';
    h += '<section class="intro-card">' +
      '<span class="intro-badge">LVUPBC · 웅상 레벨업 BC</span>' +
      '<h1>우리 팀 라커룸</h1>' +
      '<p class="intro-sub">유니폼 입혀 보고 · 장비 비교하고<br>학부모 의견까지 한 곳에서</p>' +
      '<button type="button" class="btn primary big intro-cta" data-intro-start>라커룸 들어가기</button>' +
      '</section>';
    /* v2.5.1: 하단 공식 나·루터(NA+ROUTER) 배너 카드 — 상단 #faf9f5 통일 · 공식 벡터 card-horizon-boat.svg(산세·나룻배·안개 블루) · 탭 → 새 탭 */
    h += '<a class="nr-card" href="' + NAURUTR_URL + '" target="_blank" rel="noopener" aria-label="나·루터 NA+ROUTER — 내 길과 사람을 잇는 고요한 공간 (새 탭으로 열림)">' +
      '<span class="nr-top"><span class="nr-txt"><span class="nr-line1"><span class="nr-ko">나<span class="nr-dot">·</span>루터</span><span class="nr-en">NA+ROUTER</span></span>' +
      '<span class="nr-tag">내 길과 사람을 잇는 고요한 공간</span></span>' +
      '<span class="nr-go">둘러보기 ›</span></span>' +
      '<img class="nr-art" src="assets/narutr-card-horizon-boat.svg" alt="" draggable="false"></a>';
    h += '</div>';
    return h;
  }

  // ───────────────────────── v2.6 인트로 영상(v2.4 경량본) 오버레이 — DOM 1회 생성 재사용 · 포스터 즉시 표시 · 400ms 지연 시에만 스피너 ─────────────────────────
  function introVideoSeen() {
    try { if (sessionStorage.getItem(INTRO_SEEN_KEY) === '1') return true; } catch (e) {}
    try { return new URLSearchParams(location.search).get('skipIntro') === '1'; } catch (e) { return /[?&]skipIntro=1(&|$)/.test(location.search); }
  }
  function markIntroVideoSeen() { try { sessionStorage.setItem(INTRO_SEEN_KEY, '1'); } catch (e) {} }
  function clearIntroLoadingTimer() {
    if (introLoadingTimer) { clearTimeout(introLoadingTimer); introLoadingTimer = null; }
  }
  function setIntroLoading(on) {
    var ld = $('introVideoLoading');
    if (ld) ld.classList.toggle('show', !!on);
  }
  /* v2.6: 페이지 초기 로드 때 오버레이 DOM 1회 생성 — <video preload="auto" poster> 가 미리 버퍼링되고, 열 때는 .open 만 붙인다 */
  function ensureIntroDom() {
    var root = $('introVideoRoot');
    if (!root || $('introVideoLayer')) return;
    root.innerHTML = '<div class="iv-layer" id="introVideoLayer" role="dialog" aria-modal="true" aria-label="LVUPBC 인트로 영상">' +
      '<video class="iv-video" id="introVideoEl" poster="' + INTRO_POSTER_SRC + '" playsinline webkit-playsinline preload="auto"></video>' +
      '<div class="iv-loading" id="introVideoLoading" aria-hidden="true"><span class="iv-spin"></span></div>' +
      '<div class="iv-actions">' +
        '<button type="button" class="iv-mute" id="introVideoMute" aria-label="소리 끄기" aria-pressed="false">🔊</button>' +
        '<button type="button" class="iv-skip" id="introVideoSkip">건너뛰기 ›</button>' +
      '</div>' +
      '<div class="iv-note" id="introVideoNote">소리와 함께 재생됩니다</div>' +
      '</div>';
    var v = $('introVideoEl');
    if (!v) return;
    v.setAttribute('src', INTRO_VIDEO_SRC);
    v.volume = INTRO_VOLUME;
    var muteBtn = $('introVideoMute');
    function syncIntroMute() {   /* v2.5.3: 🔊/🔇 아이콘 · aria-label · 하단 안내 문구 동기화 */
      var m = !!v.muted;
      if (muteBtn) {
        muteBtn.textContent = m ? '🔇' : '🔊';
        muteBtn.setAttribute('aria-label', m ? '소리 켜기' : '소리 끄기');
        muteBtn.setAttribute('aria-pressed', m ? 'true' : 'false');
      }
      var noteEl = $('introVideoNote');
      if (noteEl) noteEl.textContent = m ? '음소거됨 · 다시 누르면 소리가 켜집니다' : '소리와 함께 재생됩니다';
    }
    v._syncIntroMute = syncIntroMute;
    if (muteBtn) muteBtn.addEventListener('click', function () { v.muted = !v.muted; syncIntroMute(); });
    v.addEventListener('playing', function () { clearIntroLoadingTimer(); setIntroLoading(false); });
    v.addEventListener('ended', function () { if (introVideoOpen) stopIntroVideo(true, true); });
    v.addEventListener('error', function () { if (introVideoOpen) stopIntroVideo(true, false); });   /* 로드/재생 오류 → #step1 즉시 폴백 */
    var sk = $('introVideoSkip');
    if (sk) sk.addEventListener('click', function () { stopIntroVideo(true, true); });
  }
  function stopIntroVideo(goStep1, markSeen) {
    var wasOpen = introVideoOpen;
    introVideoOpen = false;
    clearIntroLoadingTimer();
    setIntroLoading(false);
    var v = $('introVideoEl');
    if (v) { try { v.pause(); v.currentTime = 0; } catch (e) {} }
    var root = $('introVideoRoot');
    if (root) {
      root.classList.remove('open');
      root.setAttribute('aria-hidden', 'true');
    }
    document.body.classList.remove('is-iv-open');
    if (markSeen) markIntroVideoSeen();
    if (goStep1 && wasOpen) go('step1');
  }
  function startIntroFlow() {
    if (introVideoSeen()) { go('step1'); return; }
    openIntroVideo();
  }
  function openIntroVideo() {
    var root = $('introVideoRoot');
    if (!root) { go('step1'); return; }
    ensureIntroDom();
    var v = $('introVideoEl');
    if (!v) { go('step1'); return; }
    introVideoOpen = true;
    root.setAttribute('aria-hidden', 'false');
    root.classList.add('open');
    document.body.classList.add('is-iv-open');
    v.muted = false;
    v.volume = INTRO_VOLUME;
    if (v._syncIntroMute) v._syncIntroMute();
    try { v.currentTime = 0; } catch (e) {}
    setIntroLoading(false);
    clearIntroLoadingTimer();
    /* v2.6: 로딩 문구 깜빡임 제거 — 400ms 넘게 실제로 지연될 때만 스피너만 표시 */
    introLoadingTimer = setTimeout(function () {
      introLoadingTimer = null;
      if (!introVideoOpen || !v) return;
      if (v.readyState < 3 || v.paused) setIntroLoading(true);
    }, 400);
    try {
      var pr = v.play();
      if (pr && pr.then) {
        pr.then(function () { clearIntroLoadingTimer(); setIntroLoading(false); }).catch(function () {
          if (!introVideoOpen) return;
          /* 자동재생 거부(모바일 정책) 시 음소거로 한 번 더 시도, 그래도 실패하면 #step1 폴백 */
          try { v.muted = true; if (v._syncIntroMute) v._syncIntroMute(); } catch (e) {}
          var pr2 = null;
          try { pr2 = v.play(); } catch (e) { stopIntroVideo(true, false); return; }
          if (pr2 && pr2.catch) pr2.catch(function () { if (introVideoOpen) stopIntroVideo(true, false); });
        });
      }
    } catch (e) { stopIntroVideo(true, false); }
  }

  // ───────────────────────── STEP 1 (v2.6: 안전 지표 1탭 미니 퀘스트 — 완료 전 [다음 · 타팀 구경하기] 잠금) ─────────────────────────
  function htmlStep1() {
    var cnt = countStatus('our');
    var done = S.safetyQuestDone === true;
    var h = '<div class="stagebox">';
    h += '<span class="stage-pill">현재 우리팀 기본 구성</span>';
    h += '<div class="stage" data-stage>' + stageHTML('our', S.view, {}, {}) + '</div>';
    h += flipBtnHTML();
    h += floatcardsHTML('our');
    h += '</div>';
    h += '<div class="bcard">' +
      '<div class="bc-head"><h2>우리팀 LVUPBC</h2><span class="cnt-pill" data-cnt="our">현재 ' + cnt.now + ' · 개인 ' + cnt.own + '</span></div>' +
      totalOpenHTML('our') + miniStatHTML('our') +
      '<div class="btnrow" style="margin-top:10px">' +
        (done
          ? '<button type="button" class="btn primary big grow" data-go="step2">다음 · 타팀 구경하기 ›</button>'
          : '<button type="button" class="btn primary big grow is-locked" data-go-locked="step2" disabled aria-disabled="true">🔒 안전 지표를 먼저 눌러 보세요</button>') +
      '</div>' +
      '</div>';
    if (!done) {
      h += '<div class="tapq" id="tapq" aria-hidden="true">' +
        '<div class="tapq-ring" id="tapqRing"></div>' +
        '<div class="tapq-bub" id="tapqBub" role="status">' +
          '<div class="tapq-top"><span class="tapq-tag">미니 퀘스트</span><span class="tapq-cnt" data-tapq-cnt>0 / 1 · 손가락 1탭</span></div>' +
          '<div class="tapq-main">여기를 눌러 보세요 👉</div>' +
          '<div class="tapq-sub">안전 지표를 누르면 점수와<br>보유·미보유 품목이 <b>열려요!</b></div>' +
          '<div class="tapq-tail" id="tapqTail"></div>' +
        '</div>' +
        '<div class="tapq-ripple r1" id="tapqR1"></div>' +
        '<div class="tapq-ripple r2" id="tapqR2"></div>' +
        '<div class="tapq-hand" id="tapqHand">👆</div>' +
      '</div>';
    }
    return h;
  }
  /* v2.6: 안전 지표 점수 카드에 노란 스포트라이트·말풍선·손가락 포인터 위치 계산 */
  function layoutTapQuest() {
    if (S.step !== 'step1' || S.safetyQuestDone === true) return;
    var card = document.querySelector('#view .ms[data-mstat="safety"]');
    var ring = $('tapqRing'), bub = $('tapqBub'), hand = $('tapqHand'), r1 = $('tapqR1'), r2 = $('tapqR2'), tail = $('tapqTail');
    if (!card || !ring || !bub) return;
    var r = card.getBoundingClientRect();
    var vw = window.innerWidth;
    ring.style.left = (r.left - 5) + 'px'; ring.style.top = (r.top - 5) + 'px';
    ring.style.width = (r.width + 10) + 'px'; ring.style.height = (r.height + 10) + 'px';
    var bw = Math.min(236, vw - 16), bh = 104;
    var cx = r.left + r.width / 2;
    var bl = Math.max(8, Math.min(vw - 8 - bw, cx - 105));
    var bt = r.top - bh - 14;
    var below = false;
    if (bt < 60) { bt = r.bottom + 14; below = true; }
    bub.style.left = bl + 'px'; bub.style.top = bt + 'px'; bub.style.width = bw + 'px';
    if (tail) {
      tail.style.left = Math.max(15, Math.min(bw - 30, cx - bl - 8)) + 'px';
      if (below) { tail.style.bottom = 'auto'; tail.style.top = '-9px'; tail.style.transform = 'rotate(225deg)'; }
      else { tail.style.top = 'auto'; tail.style.bottom = '-9px'; tail.style.transform = 'rotate(45deg)'; }
    }
    var py = r.top + r.height * 0.60;
    if (r1) { r1.style.left = (cx - 30) + 'px'; r1.style.top = (py - 30) + 'px'; }
    if (r2) { r2.style.left = (cx - 21) + 'px'; r2.style.top = (py - 21) + 'px'; }
    if (hand) { hand.style.left = (cx - 20) + 'px'; hand.style.top = (py - 22) + 'px'; }
  }

  // ───────────────────────── STEP 2 (v2.5.1: A·B·C 탭 삭제 → 아바타 위 해당 팀 배너 1개 + 좌우 ‹/› 전환 + 3단 배경) ─────────────────────────
  function htmlStep2() {
    var tid = S.step2Team;
    var t = LV.teamById(tid);
    var cnt = countStatus(tid);
    var d = relDelta(tid);
    var dCls = d > 0 ? 'up' : (d === 0 ? 'flat' : 'down');
    var dTxt = '우리팀 대비 ' + (d > 0 ? '+' + d + '점' : d + '점');
    var nxt = nextUnseenTeam(tid);
    var pos = TEAM_CYCLE.indexOf(tid) + 1;
    var h = '<div class="stagebox">';
    h += '<div class="team-banner tb2-' + tid + '" data-team-banner="' + tid + '"><b>' + esc(t.label + ' · ' + pos + ' / 3') + '</b></div>';
    h += '<span class="stage-pill rel ' + dCls + '" data-rel-delta="' + d + '">' + dTxt + '</span>';
    h += '<button type="button" class="stage-arrow sa-prev" data-step2-nav="prev" aria-label="이전 팀 보기">‹</button>';
    h += '<div class="stage" data-stage>' + stageHTML(tid, S.view, teamStageWear(tid), {}) + '</div>';
    h += '<button type="button" class="stage-arrow sa-next" data-step2-nav="next" aria-label="다음 팀 보기">›</button>';
    h += flipBtnHTML();
    h += floatcardsHTML(tid);
    h += '</div>';
    h += '<div class="bcard">' +
      '<div class="bc-head compact"><h2 data-team-title="' + tid + '">' + esc(t.labelFull) + '</h2><span class="cnt-pill" data-cnt="' + tid + '">현재 ' + cnt.now + ' · 개인 ' + cnt.own + '</span></div>' +
      totalOpenHTML(tid) + miniStatHTML(tid) +
      '<div class="btnrow" style="margin-top:10px"><button type="button" class="btn ghost" data-go="step1">‹ 이전</button>' +
      (nxt
        ? '<button type="button" class="btn primary fs15 grow" data-step2-next="' + nxt + '">다음 · ' + esc(LV.teamById(nxt).shortLabel) + ' (' + esc(LV.teamById(nxt).tabSub) + ') 보기 ›</button>'
        : '<button type="button" class="btn primary fs15 grow" data-go="step3">다음 · 비교 분석 ›</button>') +
      '</div>' +
      '</div>';
    return h;
  }
  function setStep2Team(id) {
    if (TEAM_CYCLE.indexOf(id) < 0 || S.step2Team === id) return;
    S.step2Team = id; save(); render();
  }
  function step2Shift(dir) {
    var i = TEAM_CYCLE.indexOf(S.step2Team);
    var id = TEAM_CYCLE[(i + dir + TEAM_CYCLE.length) % TEAM_CYCLE.length];
    setStep2Team(id);
  }

  // ───────────────────────── STEP 3 (v2.5.1: LVUPBC 고유색 유지 · 형광 -30% 지표/대비 3카드 · 우리팀 막대 + 비교 › + 1줄 분석) ─────────────────────────
  function deltaChipsHTML() {
    var ourPts = metricPts('adoption', 'our');
    return ['a', 'b', 'c'].map(function (oid) {
      var t = LV.teamById(oid);
      var d = ourPts - metricPts('adoption', oid);
      var txt = d > 0 ? ('+' + d + '점') : (d === 0 ? '동점' : (d + '점'));
      var total = countStatus(oid).total;
      return '<button type="button" class="dchip d-' + oid + '" data-compare-open="' + oid + '" data-delta-team="' + oid + '" data-delta="' + d + '" aria-haspopup="dialog" aria-label="' + esc(t.shortLabel + ' 대비 ' + txt + ' — 품목 비교 보기') + '">' +
        '<b class="dc-title">' + esc(t.shortLabel) + ' 대비</b>' +
        '<span class="dc-sub">' + esc((t.chipSub || t.tabSub) + ' (' + total + '종)') + '</span>' +
        '<span class="dc-val">' + txt + '</span>' +
        '<em class="dc-go" aria-hidden="true">차이 ›</em></button>';
    }).join('');
  }
  /* 4팀 비교 모달 전용 막대 줄 — 정수 점(점) 통일 · 우리팀 ★ 줄은 연파랑 강조 */
  function mcRowHTML(label, pts, cls, wPct) {
    var w = Math.max(0, Math.min(100, wPct));
    var fill = (pts > 0) ? Math.max(4, w) : 0;
    if (cls === 'our') {
      return '<div class="mc-row our" data-mrow="our"><span class="mc-l">우리팀 ★</span>' +
        '<span class="mc-track" aria-hidden="true"><i class="our" style="width:' + r1(fill) + '%"></i></span>' +
        '<b class="mc-v">' + pts + '점</b></div>';
    }
    return '<div class="mc-row" data-mrow="' + cls + '"><span class="mc-l">' + label + '</span>' +
      '<span class="mc-track" aria-hidden="true"><i class="' + cls + '" style="width:' + r1(fill) + '%"></i></span>' +
      '<b class="mc-v ' + cls + '">' + pts + '점</b></div>';
  }
  /* 모달용 4팀 비교 막대 (100점 만점 정수 · 채택도는 최대값 비례 폭) */
  function metricTeamsHTML(key) {
    var pcts = ['our', 'a', 'b', 'c'].map(function (id) { return metricPct(key, id); });
    var maxPct = Math.max.apply(null, pcts.concat([100]));
    var h = '<section class="cmp4" data-cmp4="' + key + '" aria-label="4팀 비교 막대">';
    h += mcRowHTML('우리팀 ★', Math.round(pcts[0]), 'our', pcts[0] / maxPct * 100);
    ['a', 'b', 'c'].forEach(function (tid, i) {
      h += mcRowHTML(esc(LV.teamById(tid).barLabel), Math.round(pcts[i + 1]), tid, pcts[i + 1] / maxPct * 100);
    });
    return h + '</section>';
  }
  function metricCardHTML(m) {
    var pts = metricPts(m.key, 'our');
    var fill = pts > 0 ? Math.max(4, Math.min(100, pts)) : 0;
    return '<section class="mcard m-' + m.key + '" data-metric-card="' + m.key + '" data-metric-open="' + m.key + '" role="button" tabindex="0" aria-haspopup="dialog" aria-label="' + esc(m.short + ' ' + pts + '점 · 타팀 비교와 보유·미보유 품목 보기') + '">' +
      '<span class="mc-accent" aria-hidden="true"></span>' +
      '<div class="mc-head"><span class="mc-title">' + esc(m.short) + '</span><b class="mc-score" data-mscore="' + m.key + '">' + pts + '<small>점</small></b>' +
      '<span class="mcmp" data-mcmp="' + m.key + '">비교 ›</span></div>' +
      '<div class="mc-track" aria-hidden="true"><i class="fill" style="width:' + fill + '%"></i></div>' +
      '<p class="mc-desc" data-mdesc="' + m.key + '">' + esc(metricAnalysis(m.key)) + '</p>' +
      '</section>';
  }
  function htmlStep3() {
    var cnt = countStatus('our');
    var h = '<div class="view-scroll s3">';
    h += '<section class="hero-card" data-hero-our>' +
      '<span class="mytag">우리팀 기준</span>' +
      '<h2 class="hero-title" data-hero-title>LVUPBC · 현재 ' + cnt.total + '종</h2>' +
      '<p class="hero-sub">기본 유니폼 중심 · 개인 장비 비중 높음</p></section>';
    LV.METRICS.forEach(function (m) { h += metricCardHTML(m); });
    h += '<h3 class="delta-head">타팀 대비 차이 눌러서 보기</h3>';
    h += '<div class="deltas">' + deltaChipsHTML() + '</div>';
    h += '</div>';
    h += '<div class="btnrow view-foot"><button type="button" class="btn ghost" data-go="step2">‹ 이전</button>' +
      '<button type="button" class="btn primary fs15 grow s3-cta" data-go="agenda">확정 공지 · 피팅룸 ›</button></div>';
    return h;
  }

  // ───────────────────────── v2.6 STEP 3-B 확정 공지 (12/30 간담회) → 피팅룸 입장 ─────────────────────────
  function htmlAgenda() {
    var h = '<div class="view-scroll s3 notice" data-notice="1">';
    h += '<section class="hero-card" data-notice-hero>' +
      '<span class="mytag">' + esc(LV.NOTICE_TAG) + '</span>' +
      '<h2 class="hero-title">' + esc(LV.NOTICE_TITLE) + '</h2>' +
      '<p class="hero-sub">' + esc(LV.NOTICE_SUB) + '</p></section>';
    LV.NOTICE_ITEMS.forEach(function (n, i) {
      h += '<section class="ncard" data-notice-card="' + i + '" data-notice-key="' + n.key + '" style="--nc:' + n.color + '">' +
        '<span class="nc-bar" aria-hidden="true"></span>' +
        '<div class="nc-top"><span class="nc-label">' + esc(n.label) + '</span><span class="nc-chip' + (n.chipGreen ? ' g' : '') + '">' + esc(n.chip) + '</span></div>' +
        '<div class="nc-main">' + n.mainHTML + '</div>' +
        '<div class="nc-sub">' + n.subHTML + '</div>' +
        '</section>';
    });
    h += '<p class="notice-foot">' + esc(LV.NOTICE_FOOT) + '</p>';
    h += '</div>';
    h += '<div class="btnrow view-foot"><button type="button" class="btn ghost" data-go="step3">‹ 이전</button>' +
      '<button type="button" class="btn primary big grow s3-cta" data-go="step4">피팅룸 입장하기 ›</button></div>';
    return h;
  }
  /* 전달 말씀 · 남기는 글 큰 팝업 (🔒 관리자 [남기는 글] 실시간 저장값 — AGENDA_MEMO_DEFAULT + localStorage 폴백) */
  function openNoteModal() {
    var html = infoHeroHTML(LV.AGENDA_MEMO_TITLE + ' · ' + LV.AGENDA_MEMO_SUB, LV.AGENDA_MEMO_HEADING, '', false) +
      '<div class="note-pop-body" data-note-body>' + esc(noteDisplay()) + '</div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>닫기</button></div>';
    openModal('info', html, { center: true, sheetClass: 'item-sheet info-sheet note-sheet' });
  }


  // ───────────────────────── STEP 4 fitting room ─────────────────────────
  function defaultFitWorn() {
    var m = {};
    LV.FIT_ITEMS.forEach(function (f) { m[f.id] = false; });
    if (includedOf('our').indexOf('helmet') >= 0) m.helmet = true;
    return m;
  }
  function fitWornMap() {
    if (!S.fitWorn) S.fitWorn = defaultFitWorn();
    LV.FIT_ITEMS.forEach(function (f) { if (typeof S.fitWorn[f.id] !== 'boolean') S.fitWorn[f.id] = false; });
    return S.fitWorn;
  }
  function fitWearForStage() {
    var w = {};
    var fw = fitWornMap();
    Object.keys(fw).forEach(function (k) { if (fw[k]) w[k] = true; });
    return w;
  }
  function fitItemsForTab(tab) {
    if (tab === 'all') return LV.FIT_ITEMS.slice();
    return LV.FIT_ITEMS.filter(function (f) { return f.group === tab; });
  }
  function fitSrcItem(f) { return LV.byId(f.src || f.id); }
  function fitName(id) {
    for (var i = 0; i < LV.FIT_ITEMS.length; i++) if (LV.FIT_ITEMS[i].id === id) return LV.FIT_ITEMS[i].tile;
    var it = LV.byId(id); return it ? it.name : id;
  }
  function fitTileHTML(f) {
    var on = !!fitWornMap()[f.id];
    var it = fitSrcItem(f);
    var nm = esc(f.tile);
    return '<div class="ftile' + (on ? ' on' : '') + '" data-fit="' + f.id + '" role="button" tabindex="0" aria-pressed="' + (on ? 'true' : 'false') + '" aria-label="' + esc((f.tile === '트레이닝' ? '트레이닝' : it.name) + (on ? ' 착용 해제' : ' 착용')) + '">' +
      '<button type="button" class="finfo" data-fit-info="' + f.id + '" aria-label="' + esc(it.name + ' 상세 정보') + '">ⓘ</button>' +
      '<span class="ficon"><img src="' + it.icon + '" alt="" draggable="false"></span>' +
      '<span class="fname">' + nm + '</span></div>';
  }
  function htmlDock() {
    var tabs = LV.FIT_GROUPS.map(function (g) {
      var on = g.id === fitTab;
      return '<button type="button" class="dtab' + (on ? ' on' : '') + '" data-fittab="' + g.id + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '">' + esc(g.label) + '</button>';
    }).join('');
    var items = fitItemsForTab(fitTab);
    return '<div class="dock"><div class="dock-tabs" role="tablist" aria-label="아이템 분류">' + tabs + '</div>' +
      '<div class="dock-grid" data-fitgrid="' + fitTab + '">' + items.map(fitTileHTML).join('') + '</div>' +
      '<p class="dock-hint">1번 탭: 착용/해제 · ⓘ: 가격·기능 상세 정보</p></div>';
  }
  function htmlStep4() {
    var h = '<div class="stagebox"><div class="stage" data-stage>' + stageHTML('our', S.view, fitWearForStage(), {}) + '</div>' + flipBtnHTML() + '</div>';
    /* v2.6: 피팅룸 첫 진입 시 사이버 코치 ⓘ 안내 배너 (닫기 가능 · 닫으면 기기에 저장) */
    if (S.fitCoachBannerOff !== true) {
      h += '<div class="fit-coach" data-fit-coach-banner>' +
        '<span class="fc-ico"><img src="assets/cybercoach-head.png" alt="" draggable="false"></span>' +
        '<div class="fc-body">' +
          '<div class="fc-head"><span class="fc-tag">사이버 코치</span><span class="fc-note">장비 설명 · 바로 착용</span></div>' +
          '<p class="fc-txt">아이콘의 인포(<i class="fc-i" aria-hidden="true">i</i>) 아이콘을 누르면<br>장비 설명이 나오고, <b>바로 착용</b>해 볼 수 있어요!</p>' +
        '</div>' +
        '<button type="button" class="fc-x" data-fit-coach-close aria-label="사이버 코치 안내 닫기">✕</button>' +
        '</div>';
    }
    h += '<div class="fit-tools"><button type="button" class="btn ghost" id="btnFitBack" data-go="agenda">‹ 이전</button>' +
      '<button type="button" class="btn" id="btnFace">내 아이 얼굴 끼우기</button>' +
      '<button type="button" class="btn" id="btnFitReset">초기화</button></div>';
    h += htmlDock();
    return h;
  }
  function toggleFit(id) {
    var fw = fitWornMap();
    if (LV.FIT_ITEMS.every(function (f) { return f.id !== id; })) return;
    var willOn = !fw[id];
    if (willOn) {
      if (TOP_GROUP.indexOf(id) >= 0) TOP_GROUP.forEach(function (g) { fw[g] = false; });
      fw[id] = true;
    } else {
      fw[id] = false;
    }
    save();
    var st = document.querySelector('#view [data-stage]');
    if (st) st.innerHTML = stageHTML('our', S.view, fitWearForStage(), {});
    Array.prototype.forEach.call(document.querySelectorAll('#view .ftile'), function (tile) {
      var on = !!fw[tile.dataset.fit];
      tile.classList.toggle('on', on);
      tile.setAttribute('aria-pressed', on ? 'true' : 'false');
    });
    toast((willOn ? '착용 · ' : '착용 해제 · ') + fitName(id));
    fitStages();
  }
  function updateDock() {
    var oldDock = document.querySelector('#view .dock'); if (!oldDock) return;
    var oldGrid = oldDock.querySelector('.dock-grid');
    var sc = oldGrid ? oldGrid.scrollTop : 0;
    oldDock.outerHTML = htmlDock();
    var g = document.querySelector('#view .dock-grid'); if (g) g.scrollTop = sc;
    fitStages();
  }

  // ───────────────────────── render dispatch ─────────────────────────
  function render() {
    var step = S.step;
    if (step === 'step2') markSeen(S.step2Team);   /* STEP 2 진입 시 현재 보이는 팀 자동 열람 */
    document.body.classList.toggle('is-intro', step === 'intro');
    document.body.classList.toggle('is-step2', step === 'step2');
    document.body.classList.toggle('is-agenda', step === 'agenda');
    if (step !== 'step1') { safetyQuestPending = false; }
    applyTone(step === 'step2' ? S.step2Team : 'our');
    renderTop(step);
    var v = $('view');
    v.className = 'view view-' + step;
    if (step === 'intro') v.innerHTML = htmlIntro();
    else if (step === 'step1') v.innerHTML = htmlStep1();
    else if (step === 'step2') v.innerHTML = htmlStep2();
    else if (step === 'step3') v.innerHTML = htmlStep3();
    else if (step === 'agenda') v.innerHTML = htmlAgenda();
    else v.innerHTML = htmlStep4();
    requestAnimationFrame(function () { fitStages(); syncChipsFade(); if (coach) layoutCoach(); if (S.step === 'step1' && !S.safetyQuestDone) layoutTapQuest(); });
  }

  // ───────────────────────── v2.5.1 사이버 코치 1회성 퀘스트 가이드 (3포즈 · 노란 스포트라이트 · 건너뛰기만) ─────────────────────────
  var COACH_STEPS = ['step1', 'step2', 'step3', 'step4'];
  function coachLoad() {
    coachDone = [];
    try {
      var arr = JSON.parse(sessionStorage.getItem(COACH_KEY) || '[]');
      if (Array.isArray(arr)) arr.forEach(function (s) { if (COACH_STEPS.indexOf(s) >= 0 && coachDone.indexOf(s) < 0) coachDone.push(s); });
    } catch (e) {}
  }
  function coachSave() { try { sessionStorage.setItem(COACH_KEY, JSON.stringify(coachDone)); } catch (e) {} }
  function coachScreens(step) {
    if (step === 'step1') {
      var tot = countStatus('our').total;
      return [
        { pose: 1, kind: 'sentences', dots: 0, next: '다음 ›', sentences: [
          '안녕하세요, 학부모님. 레벨업 BC의 사이버 코치 인사드립니다.',
          '새로운 도약을 준비하는 레벨업 BC에 맞추어 신규 시스템을 도입했습니다.',
          '현재 우리 팀 상황을 한눈에 보실 수 있도록 라커룸을 준비했습니다.'
        ] },
        { pose: 2, kind: 'text', dots: 1, next: '다음 ›', spots: ['.cnt-open'],
          text: '지금 우리팀 기본 장비는 총 ' + tot + '종입니다. 눌러 보시면 보유·미보유 품목이 크게 열립니다.' },
        { pose: 3, kind: 'text', dots: 2, next: '시작하기!', spots: ['.mini-stats'],
          text: '안전·프라이드·채택도 점수도 모두 눌러 보실 수 있습니다. 천천히 둘러봐 주세요!' }
      ];
    }
    if (step === 'step2') return [
      { pose: 2, kind: 'text', frac: '1 / 1', next: '확인 ›', text: '좌우 화살표로 A·B·C팀을 비교해 보실 수 있습니다.' }
    ];
    if (step === 'step3') return [
      { pose: 2, kind: 'text', frac: '1 / 2', next: '다음 ›', text: '이제 A·B·C팀과 우리 팀을 한눈에 비교해 드리겠습니다. 우리 팀 기준부터 보실 수 있습니다.' },
      { pose: 3, kind: 'text', frac: '2 / 2', next: '비교 보기 ›', spots: ['.mcard'], text: "각 지표나 'A·B·C팀 대비'를 누르시면 차이점과 부족한 장비가 큰 팝업 창으로 열립니다." }
    ];
    if (step === 'step4') return [
      { pose: 3, kind: 'text', frac: '1 / 1', next: '입혀보기 ›', text: '이제 원하시는 장비를 자유롭게 입혀 보고 비교해 보실 수 있습니다. 아이 얼굴 사진도 기기 안에서만 합성됩니다.' }
    ];
    return [];
  }
  function maybeShowCoach(step) {
    if (COACH_STEPS.indexOf(step) < 0) return;
    if (coachDone.indexOf(step) >= 0) return;
    coachDone.push(step); coachSave();
    coach = { step: step, screen: 0, idx: 0 };
    renderCoach();
  }
  function closeCoach() {
    coach = null; coachLen = 0;
    var root = $('coachRoot');
    if (root) { root.innerHTML = ''; root.classList.remove('open'); }
    document.body.classList.remove('coach-open');
    /* v2.6: 코치 안내가 닫히면 STEP 1 안전 지표 1탭 미니 퀘스트 위치를 다시 잡아 준다 */
    if (S && S.step === 'step1' && !S.safetyQuestDone) requestAnimationFrame(layoutTapQuest);
  }
  function coachAdvance() {
    if (!coach) return;
    var list = coachScreens(coach.step), sc = list[coach.screen]; if (!sc) { closeCoach(); return; }
    if (sc.kind === 'sentences' && coach.idx < sc.sentences.length - 1) { coach.idx += 1; renderCoach(); return; }
    if (coach.screen < list.length - 1) { coach.screen += 1; coach.idx = 0; renderCoach(); return; }
    closeCoach();
  }
  function coachSkip() { closeCoach(); }
  function coachDotsHTML(active, n) {
    var h = '<span class="coach-dots" aria-hidden="true">';
    for (var i = 0; i < n; i++) h += '<i' + (i === active ? ' class="on"' : '') + '></i>';
    return h + '</span>';
  }
  function renderCoach() {
    var root = $('coachRoot'); if (!root || !coach) return;
    var list = coachScreens(coach.step), sc = list[coach.screen]; if (!sc) { closeCoach(); return; }
    coachLen = list.length;
    var text = (sc.kind === 'sentences') ? sc.sentences[coach.idx] : sc.text;
    var ind = sc.frac ? ('<span class="coach-frac">' + esc(sc.frac) + '</span>') : coachDotsHTML(sc.dots || 0, 3);
    var h = '<div class="coach-layer" data-coach-step="' + coach.step + '" data-coach-screen="' + coach.screen + '" data-coach-idx="' + coach.idx + '">' +
      '<div class="coach-dim" aria-hidden="true"></div>' +
      '<div class="coach-spots" aria-hidden="true"></div>' +
      '<button type="button" class="coach-skip" data-coach-skip>건너뛰기</button>' +
      '<div class="coach-rpg" role="dialog" aria-modal="true" aria-label="사이버 코치 안내">' +
        '<img class="coach-char" src="' + COACH_POSE[sc.pose] + '" alt="" draggable="false">' +
        '<div class="coach-box">' +
          '<span class="coach-tag">사이버 코치</span>' + ind +
          '<p class="coach-text" data-coach-text>' + esc(text) + '</p>' +
          '<div class="coach-actions"><button type="button" class="coach-next" data-coach-next>' + esc(sc.next) + '</button></div>' +
        '</div>' +
      '</div>' +
      '</div>';
    root.innerHTML = h;
    root.classList.add('open');
    document.body.classList.add('coach-open');
    requestAnimationFrame(function () { layoutCoach(); });
  }
  function coachSpotsFor(sc) {
    var out = [];
    (sc.spots || []).forEach(function (sel) {
      Array.prototype.forEach.call(document.querySelectorAll('#view ' + sel), function (el) { out.push(el); });
    });
    return out;
  }
  /* 스포트라이트 대상은 같은 모양의 크리스프 클론(실제 DOM)으로 딤 위에 올리고, 노란 링을 둘러싼다.
     대상이 화면 아래쪽(STEP 1 총 N종 보기/점수 카드)이면 대화창을 그 위에, 위쪽(STEP 3 지표 3개)이면 대화창을 아래에 둬서 글자 가림 0건. */
  function layoutCoach() {
    if (!coach) return;
    var root = $('coachRoot'); if (!root) return;
    var layer = root.querySelector('.coach-layer'); if (!layer) return;
    var list = coachScreens(coach.step), sc = list[coach.screen]; if (!sc) return;
    var spotsEl = layer.querySelector('.coach-spots');
    var stage = layer.querySelector('.coach-rpg');
    var charEl = layer.querySelector('.coach-char');
    var boxEl = layer.querySelector('.coach-box');
    if (!spotsEl || !stage) return;
    spotsEl.innerHTML = '';
    var vh = window.innerHeight;
    var targets = coachSpotsFor(sc);
    var union = null;
    targets.forEach(function (el) {
      var r = el.getBoundingClientRect();
      if (r.width <= 0 || r.height <= 0) return;
      if (!union) union = { l: r.left, t: r.top, r: r.right, b: r.bottom };
      else { union.l = Math.min(union.l, r.left); union.t = Math.min(union.t, r.top); union.r = Math.max(union.r, r.right); union.b = Math.max(union.b, r.bottom); }
      var wrap = document.createElement('div');
      wrap.className = 'coach-spot';
      wrap.style.left = r.left + 'px'; wrap.style.top = r.top + 'px';
      wrap.style.width = r.width + 'px'; wrap.style.height = r.height + 'px';
      var clone = el.cloneNode(true);
      clone.removeAttribute('id');
      Array.prototype.forEach.call(clone.querySelectorAll('[id]'), function (n) { n.removeAttribute('id'); });
      Array.prototype.forEach.call(clone.querySelectorAll('button,[tabindex]'), function (n) { n.setAttribute('tabindex', '-1'); });
      clone.setAttribute('aria-hidden', 'true');
      wrap.appendChild(clone);
      spotsEl.appendChild(wrap);
    });
    if (union) {
      var ring = document.createElement('div');
      ring.className = 'coach-ring';
      ring.style.left = (union.l - 5) + 'px'; ring.style.top = (union.t - 5) + 'px';
      ring.style.width = (union.r - union.l + 10) + 'px'; ring.style.height = (union.b - union.t + 10) + 'px';
      spotsEl.appendChild(ring);
    }
    var topbar = $('topbar');
    var topSafe = (topbar ? topbar.getBoundingClientRect().bottom : 48) + 8;
    var safeB = 12;
    var overlap = 74;
    var boxH = boxEl ? boxEl.offsetHeight : 160;
    stage.style.bottom = '';
    stage.style.top = '';
    charEl.style.display = '';
    charEl.style.height = '';
    var ch;
    if (union) {
      if (union.t > vh * 0.5) {
        stage.style.bottom = (vh - union.t + 12) + 'px';
        var availAbove = union.t - 12 - topSafe;
        ch = Math.min(300, availAbove - boxH + overlap);
      } else {
        stage.style.bottom = 'calc(' + safeB + 'px + env(safe-area-inset-bottom))';
        var availBelow = vh - safeB - (union.b + 12);
        ch = Math.min(300, availBelow - boxH + overlap);
      }
    } else {
      stage.style.bottom = 'calc(' + safeB + 'px + env(safe-area-inset-bottom))';
      var availAll = vh - safeB - topSafe;
      ch = Math.min(300, availAll - boxH + overlap);
    }
    if (ch < 90) { charEl.style.display = 'none'; charEl.style.height = '0px'; }
    else charEl.style.height = Math.round(ch) + 'px';
    layer.setAttribute('data-coach-union', union ? [Math.round(union.l), Math.round(union.t), Math.round(union.r), Math.round(union.b)].join(',') : '');
  }
  function onCoachClick(e) {
    var t = e.target; if (!t) return;
    if (t.closest('[data-coach-skip]')) { coachSkip(); return; }
    if (t.closest('[data-coach-next]')) { coachAdvance(); return; }
  }


  // ───────────────────────── item detail modal ─────────────────────────
  function openItemModal(fitId) {
    var it = null, dispName = '', desc = '';
    var f = null;
    LV.FIT_ITEMS.forEach(function (x) { if (x.id === fitId) f = x; });
    if (f) {
      it = fitSrcItem(f);
      dispName = f.tile;
      desc = it.desc;
      if (fitId === 'tracksuit') {
        desc = '훈련 전후 몸을 따뜻하게 유지하는 트레이닝복 상·하의 한 벌 구성입니다. 상·하의를 따로 갖춰 체온 관리와 갈아입기에 편해요.';
      }
    } else {
      it = LV.byId(fitId);
      if (it) { dispName = it.name; desc = it.desc; }
    }
    if (!it) return;
    var cat = LV.catById(it.cat);
    var used = !!it.usedRange;
    var pros = it.pros.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var cons = it.cons.map(function (p) { return '<li>' + esc(p) + '</li>'; }).join('');
    var icon = it.icon;
    var html = '<div class="item-hero">' +
      '<div class="hero-icon"><img src="' + icon + '" alt="" draggable="false"></div>' +
      '<div class="hero-txt"><span class="hero-cat">' + esc(cat.label + ' · ' + it.season) + '</span>' +
      '<span class="hero-name">' + esc(dispName) + '</span></div>' +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="pricebox' + (used ? ' used' : '') + '">' +
        '<div><span>' + (used ? '최저(중고)' : '최저') + '</span><b>' + LV.fmt(it.low) + '</b></div>' +
        '<div class="pmid"><span>평균</span><b>' + LV.fmt(it.avg) + '</b></div>' +
        '<div><span>' + (used ? '최고(신품)' : '최고') + '</span><b>' + LV.fmt(it.high) + '</b></div>' +
      '</div>' +
      (it.clothing ? '<p class="clothing-note">👕 ' + esc(LV.COPY.clothingNote) + '</p>' : '') +
      '<section class="mblock"><h4>특성 · 용도</h4><p>' + esc(desc) + '</p></section>' +
      '<section class="mblock safe"><h4>부상 예방 <small>(미착용 시 위험)</small></h4><p>' + esc(it.prevent) + '</p></section>' +
      '<div class="proscons">' +
        '<section class="mblock pros"><h4>장점</h4><ul>' + pros + '</ul></section>' +
        '<section class="mblock cons"><h4>단점</h4><ul>' + cons + '</ul></section>' +
      '</div>' +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openModal('item', html, { center: true, sheetClass: 'item-sheet' });
  }

  // ───────────────────────── v2.5 큰 인포창(중앙 모달) — 보유/미보유 품목 · 지표 · A/B/C 대비 비교 ─────────────────────────
  function infoHeroHTML(eyebrow, nameHTML, rightHTML, nameIsHTML) {
    return '<div class="item-hero info-hero">' +
      '<div class="hero-txt"><span class="hero-cat">' + esc(eyebrow) + '</span><span class="hero-name">' + (nameIsHTML ? nameHTML : esc(nameHTML)) + '</span></div>' +
      (rightHTML || '') +
      '<button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>';
  }
  function itemTileHTML(it, owned) {
    return '<div class="imtile' + (owned ? ' on' : ' miss') + '" data-imitem="' + it.id + '" data-imowned="' + (owned ? '1' : '0') + '">' +
      '<span class="imicon"><img src="' + it.icon + '" alt="" draggable="false"></span>' +
      '<span class="imtxt"><b>' + esc(it.name) + '</b><em>' + (owned ? '보유' : '미보유') + '</em></span></div>';
  }
  /* 기준 품목 ids 를 보유/미보유 두 그룹으로 나눠 타일 그리드로 표시 */
  function itemGroupHTML(ids, inc) {
    var owned = ids.filter(function (id) { return inc.indexOf(id) >= 0; });
    var missing = ids.filter(function (id) { return inc.indexOf(id) < 0; });
    var h = '<section class="imblock have" data-imblock="owned"><h4>보유 품목 <span>' + owned.length + '종</span></h4>' +
      (owned.length ? '<div class="imgrid">' + owned.map(function (id) { return itemTileHTML(LV.byId(id), true); }).join('') + '</div>' : '<p class="im-empty">보유 품목이 없어요.</p>') +
      '</section>';
    h += '<section class="imblock miss" data-imblock="missing"><h4>미보유 품목 <span>' + missing.length + '종</span></h4>' +
      (missing.length ? '<div class="imgrid">' + missing.map(function (id) { return itemTileHTML(LV.byId(id), false); }).join('') + '</div>' : '<p class="im-empty">미보유 품목이 없어요.</p>') +
      '</section>';
    return h;
  }
  /* 총 N종 보기 ⌄ — 해당 팀의 23종 보유/미보유 품목 리스트 (STEP 1·2) */
  function openItemsModal(tid) {
    var t = LV.teamById(tid); if (!t) return;
    var cnt = countStatus(tid);
    var inc = includedOf(tid);
    var allIds = LV.ITEMS.map(function (it) { return it.id; });
    var miss = LV.ITEMS.length - cnt.total;
    var html = infoHeroHTML('보유 품목 · 총 ' + cnt.total + '종', t.labelFull + ' · 품목', '') +
      '<div class="list-sum" data-list-sum><span><em>총</em><b>' + cnt.total + '</b>종</span><span><em>현재</em><b>' + cnt.now + '</b></span><span><em>개인</em><b>' + cnt.own + '</b></span><span><em>미보유</em><b>' + miss + '</b>종</span></div>' +
      itemGroupHTML(allIds, inc) +
      '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openModal('info', html, { center: true, sheetClass: 'item-sheet info-sheet' });
  }
  /* 3대 지표 큰 인포창 — STEP 1·2는 그 팀 기준 보유/미보유 품목, STEP 3는 4팀 비교 막대 + 우리팀 보유/미보유 품목 */
  function openMetricModal(key, tid) {
    var m = metricOf(key); if (!m) return;
    tid = tid || (S.step === 'step2' ? S.step2Team : 'our');
    var t = LV.teamById(tid) || LV.teamById('our');
    var pts = metricPts(key, tid);
    var ids = metricItemIds(key);
    var inc = includedOf(tid);
    var showTeams = (S.step === 'step3');
    var eyebrow = '100점 만점 · ' + m.tag + (tid !== 'our' ? ' · ' + t.shortLabel : '');
    var html = infoHeroHTML(eyebrow, m.title, '<div class="hero-score"><b>' + pts + '</b><small>점</small></div>', true) +
      '<p class="info-desc">' + esc(m.desc) + '</p>';
    if (showTeams) html += metricTeamsHTML(key);
    html += itemGroupHTML(ids, inc);
    html += '<p class="im-note">' + esc(metricBasisNote(key)) + '</p>';
    html += '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openModal('info', html, { center: true, sheetClass: 'item-sheet info-sheet' });
  }
  /* STEP 3 A/B/C 대비 칩 — 우리팀이 더 가진 품목 vs 상대팀만 가진 품목 비교 */
  function openCompareModal(oid) {
    var t = LV.teamById(oid); if (!t || oid === 'our') return;
    var ourPts = metricPts('adoption', 'our'), oPts = metricPts('adoption', oid);
    var d = ourPts - oPts;
    var dCls = d > 0 ? 'up' : (d === 0 ? 'flat' : 'down');
    var dTxt = d > 0 ? ('+' + d + '점') : (d === 0 ? '동점' : (d + '점'));
    var our = includedOf('our'), oth = includedOf(oid);
    var ourOnly = LV.ITEMS.filter(function (it) { return our.indexOf(it.id) >= 0 && oth.indexOf(it.id) < 0; });
    var othOnly = LV.ITEMS.filter(function (it) { return oth.indexOf(it.id) >= 0 && our.indexOf(it.id) < 0; });
    var both = LV.ITEMS.filter(function (it) { return oth.indexOf(it.id) >= 0 && our.indexOf(it.id) >= 0; });
    var html = infoHeroHTML('장비 채택도 · 100점 만점 · 우리팀 대비', '우리팀 vs ' + t.label, '') +
      '<div class="cmp-box" data-cmp-box="' + oid + '">' +
        '<div class="cb-col our"><span>우리팀 ★</span><b>' + ourPts + '<small>점</small></b><em>' + our.length + '종</em></div>' +
        '<div class="cb-diff ' + dCls + '">' + dTxt + '</div>' +
        '<div class="cb-col other"><span>' + esc(t.label) + '</span><b style="color:' + esc(t.color) + '">' + oPts + '<small>점</small></b><em>' + oth.length + '종</em></div>' +
      '</div>';
    html += '<section class="imblock have our-more" data-cmp-block="our-only"><h4>우리팀이 더 가진 품목 <span>' + ourOnly.length + '종</span></h4>' +
      (ourOnly.length ? '<div class="imgrid">' + ourOnly.map(function (it) { return itemTileHTML(it, true); }).join('') + '</div>' : '<p class="im-empty">우리팀이 더 가진 품목이 없어요.</p>') + '</section>';
    html += '<section class="imblock miss other-more" data-cmp-block="other-only"><h4>' + esc(t.shortLabel) + '만 가진 품목 <span>' + othOnly.length + '종</span></h4>' +
      (othOnly.length ? '<div class="imgrid">' + othOnly.map(function (it) { return itemTileHTML(it, false); }).join('') + '</div>' : '<p class="im-empty">' + esc(t.shortLabel) + '만 가진 품목이 없어요.</p>') + '</section>';
    html += '<p class="im-note">함께 가진 품목 ' + both.length + '종 · 우리팀 ' + our.length + '종 · ' + esc(t.shortLabel) + ' ' + oth.length + '종</p>';
    html += '<div class="modal-actions"><button type="button" class="btn primary" data-close>확인</button></div>';
    openModal('info', html, { center: true, sheetClass: 'item-sheet info-sheet' });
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
    facePhoto = null; faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
    openModal('face', faceStudioHTML(), {});
    wireFaceCanvas();
  }
  function faceStudioHTML() {
    var hasFace = !!S.face;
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
    var sheet = $('modalRoot').querySelector('.sheet'); if (!sheet) return;
    var sc = sheet.scrollTop;
    sheet.innerHTML = faceStudioHTML();
    sheet.scrollTop = sc;
    wireFaceCanvas();
  }
  function wireFaceCanvas() {
    if (!faceAvatarOver) {
      loadImg('assets/avatar-front-v3.png').then(function (im) {
        faceAvatarOver = im;
        if ($('faceCanvas') && facePhoto) drawFaceEditor();
      }).catch(function () {});
    }
    if (!faceMaskImg) {
      loadImg('assets/face-mask.png').then(function (im) { faceMaskImg = im; if ($('faceCanvas') && facePhoto) drawFaceEditor(); }).catch(function () {});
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
        var k = cv.width / rect.width;
        var toFace = FACE_VIEW.span / FACE.size;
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
  }
  function drawFaceEditor() {
    var cv = $('faceCanvas'); if (!cv) return;
    var W = cv.width, H = cv.height;
    var ctx = cv.getContext('2d');
    ctx.fillStyle = '#eaf2ff'; ctx.fillRect(0, 0, W, H);
    var vx0 = FACE_VIEW.cx - FACE_VIEW.span / 2;
    var vy0 = FACE_VIEW.cy - FACE_VIEW.span / 2;
    var kv = W / FACE_VIEW.span;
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
      if (faceMaskImg) octx.drawImage(faceMaskImg, mox, moy, 1024 * k360, 1536 * k360);
      else { octx.beginPath(); octx.ellipse(180, 180, 360 * 0.36, 360 * 0.27, 0, 0, Math.PI * 2); octx.fill(); }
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
    var W = 360;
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
    S.face = out.toDataURL('image/jpeg', 0.86);
    save();
    facePhoto = null;
    closeModal();
    render();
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

  // ───────────────────────── single 🔒 admin (PIN → team tabs · 23 checkboxes · server save) ─────────────────────────
  function getSessionPin() { try { return sessionStorage.getItem(PIN_SESSION_KEY) || ''; } catch (e) { return ''; } }
  function setSessionPin(pin) { try { sessionStorage.setItem(PIN_SESSION_KEY, pin); } catch (e) {} }
  function clearSessionPin() { try { sessionStorage.removeItem(PIN_SESSION_KEY); } catch (e) {} }

  function openPinModal() {
    openModal('pin',
      '<div class="sheet-head"><h3>🔒 관리자 확인</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<p class="admin-hint">관리자 PIN(4자리 이상)을 입력해 주세요. 팀별 아이템 구성을 바꾸고 [서버 저장]으로 모든 화면에 반영할 수 있어요.</p>' +
      '<input class="pin-input" id="pinIn" type="password" inputmode="numeric" maxlength="32" placeholder="관리자 PIN" autocomplete="off" aria-label="관리자 PIN">' +
      '<p class="err" id="pinErr" role="alert"></p>' +
      '<div class="modal-actions"><button type="button" class="btn soft" data-close>취소</button>' +
      '<button type="button" class="btn primary" id="pinOk">확인</button></div>',
      { center: true });
    var el = $('pinIn'); if (el) el.focus();
  }
  function submitPin() {
    var el = $('pinIn'), err = $('pinErr'); if (!el) return;
    var v = el.value.trim();
    if (v.length < 4) { if (err) err.textContent = 'PIN은 4자리 이상이어야 해요.'; return; }
    setSessionPin(v);
    openAdmin();
  }
  function adminHTML() {
    var t = LV.teamById(adminTeam);
    var labels = { our: '우리팀', a: 'A팀', b: 'B팀', c: 'C팀', note: '남기는 글' };
    var tabs = ['our', 'a', 'b', 'c', 'note'].map(function (tid) {
      var on = adminTeam === tid;
      return '<button type="button" class="ad-team' + (on ? ' on' : '') + '" data-adteam="' + tid + '" role="tab" aria-selected="' + (on ? 'true' : 'false') + '">' + labels[tid] + '</button>';
    }).join('');
    if (adminTeam === 'note') {
      return '<div class="sheet-head"><h3>🔒 관리자 설정</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
        '<div class="ad-teams five" role="tablist" aria-label="관리자 탭 선택">' + tabs + '</div>' +
        '<p class="admin-hint">학부모님 화면의 <b>전달 말씀 · 남기는 글</b> 카드에 그대로 보여요. 비워 두면 기본 안내문이 나와요.</p>' +
        '<div class="ad-list ad-note-list">' +
          '<textarea id="adNote" class="ad-note" maxlength="' + LV.AGENDA_MEMO_MAX + '" placeholder="학부모님께 드리는 말씀을 자유롭게 적어 주세요. (최대 600자)" aria-label="남기는 글 입력">' + esc(adminNoteDraft) + '</textarea>' +
          '<div class="ad-note-meta"><span id="adNoteCount">' + adminNoteDraft.length + ' / ' + LV.AGENDA_MEMO_MAX + '</span></div>' +
        '</div>' +
        '<p class="err' + (adminNoteNoticeOk ? ' ok' : '') + '" id="adErr" role="alert">' + esc(adminNoteNotice) + '</p>' +
        '<div class="ad-foot"><button type="button" class="btn primary" id="adNoteSave"' + (adminNoteSaving ? ' disabled' : '') + '>☁️ 메모 서버 저장</button></div>';
    }
    var list = '';
    LV.ITEMS.forEach(function (it) {
      var on = adminDraft[adminTeam].indexOf(it.id) >= 0;
      list += '<label class="ad-row' + (on ? ' on' : '') + '" data-adrow="' + it.id + '">' +
        '<input type="checkbox" data-aditem="' + it.id + '"' + (on ? ' checked' : '') + '>' +
        '<span class="ad-cat">' + esc(LV.catById(it.cat).label.replace('아이템', '')) + '</span>' +
        '<span class="ad-name">' + esc(it.name) + '</span></label>';
    });
    return '<div class="sheet-head"><h3>🔒 관리자 설정</h3><button type="button" class="closebtn" data-close aria-label="닫기">✕</button></div>' +
      '<div class="ad-teams five" role="tablist" aria-label="관리자 탭 선택">' + tabs + '</div>' +
      '<p class="admin-hint">' + esc(t.labelFull) + ' · 체크한 품목이 이 팀의 기본 구성이 돼요. <b>[서버 저장]</b>을 누르면 모든 화면에 바로 반영됩니다.</p>' +
      '<div class="ad-list" data-adlist="' + adminTeam + '">' + list + '</div>' +
      '<p class="err" id="adErr" role="alert"></p>' +
      '<div class="ad-foot"><button type="button" class="btn primary" id="adSave"' + (adminSaving ? ' disabled' : '') + '>서버 저장</button></div>';
  }
  function openAdmin() {
    adminTeam = 'our';
    adminDraft = {};
    TEAM_KEY.forEach(function (tid) { adminDraft[tid] = includedOf(tid).slice(); });
    adminSaving = false;
    adminNoteDraft = (typeof noteText === 'string') ? noteText.slice(0, LV.AGENDA_MEMO_MAX) : '';
    adminNoteSaving = false; adminNoteNotice = ''; adminNoteNoticeOk = false;
    openModal('admin', adminHTML(), { sheetClass: 'admin', replace: true });
  }
  function adminSwitchTeam(tid) {
    var tn = $('adNote');
    if (tn) adminNoteDraft = tn.value.slice(0, LV.AGENDA_MEMO_MAX);
    adminTeam = tid;
    adminNoteNotice = ''; adminNoteNoticeOk = false;
    rerenderAdmin(false);
  }
  function rerenderAdmin(keepScroll) {
    var root = $('modalRoot');
    var sheet = root.querySelector('.sheet'); if (!sheet) return;
    var sc = sheet.querySelector('.ad-list') ? sheet.querySelector('.ad-list').scrollTop : 0;
    sheet.innerHTML = adminHTML();
    if (keepScroll) { var l = sheet.querySelector('.ad-list'); if (l) l.scrollTop = sc; }
  }
  function adminSetDraft(id, on) {
    var arr = adminDraft[adminTeam].slice();
    var i = arr.indexOf(id);
    if (on && i < 0) arr.push(id);
    if (!on && i >= 0) arr.splice(i, 1);
    adminDraft[adminTeam] = LV.ITEMS.filter(function (it) { return arr.indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
    var row = document.querySelector('[data-adrow="' + id + '"]');
    if (row) row.classList.toggle('on', on);
  }
  function adminErr(msg) { var e = $('adErr'); if (e) e.textContent = msg || ''; }
  function adminSave() {
    if (adminSaving) return;
    var pin = getSessionPin();
    if (!pin) { adminErr('관리자 PIN이 필요해요. 🔒 버튼을 다시 눌러 주세요.'); return; }
    var tid = adminTeam;
    var ids = LV.ITEMS.filter(function (it) { return adminDraft[tid].indexOf(it.id) >= 0; }).map(function (it) { return it.id; });
    var payload = { p_pin: pin, p_team_id: tid, p_included: ids, p_active: null };
    if (tid === 'our') {
      payload.p_active = {};
      LV.ITEMS.forEach(function (it) { payload.p_active[it.id] = true; });
    }
    adminSaving = true;
    adminErr('저장 중…');
    var btn = $('adSave'); if (btn) btn.disabled = true;
    sbWorkerFetch('POST', SB_SAVE_RPC, payload).then(function (res) {
      adminSaving = false;
      var b2 = $('adSave'); if (b2) b2.disabled = false;
      if (!res || res.status === 0 || res.status >= 500) { adminErr('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.'); return; }
      if (res.status === 404) { adminErr('서버 준비가 아직 안 됐어요. (lvupbc-setup.sql 실행 필요)'); return; }
      if (res.status === 401 || res.status === 403) { adminErr('서버가 요청을 거부했어요.'); return; }
      var d = res.data || {};
      if (d.ok === true) {
        S.included[tid] = ids;
        save();
        adminErr('');
        render();
        toast('저장 완료! 모든 화면에 반영됐어요.');
        return;
      }
      if (d.error === 'bad_pin') {
        clearSessionPin();
        adminErr('PIN이 맞지 않아요' + (typeof d.remaining === 'number' ? (' (' + d.remaining + '회 남음)') : ''));
        return;
      }
      if (d.error === 'locked') { adminErr('PIN을 5번 틀려 5분 동안 잠겼어요. 잠시 뒤 다시 시도해 주세요.'); return; }
      if (d.error === 'not_configured') { adminErr('관리자 PIN이 아직 서버에 없어요. SQL의 lvupbc_admin_set_pin을 먼저 실행해 주세요.'); return; }
      adminErr('저장하지 못했어요. (' + (d.error || 'error') + ')');
    }).catch(function () {
      adminSaving = false;
      var b3 = $('adSave'); if (b3) b3.disabled = false;
      adminErr('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.');
    });
  }

  // ───────────────────────── v2.4.4 관리자 [남기는 글] 저장 (lvupbc_save_agenda_note · 미설치 시 localStorage 폴백) ─────────────────────────
  function adminNoteSetMsg(msg, ok) {
    adminNoteNotice = msg || ''; adminNoteNoticeOk = !!ok;
    var e = $('adErr');
    if (e) { e.textContent = msg || ''; e.classList.toggle('ok', !!ok); }
  }
  function applyNoteLocal(val, src) {
    noteText = val;
    noteSource = src || 'local';
    noteLocalOnly = (src !== 'server');
    saveLocalNote(val, noteLocalOnly);
    render();
  }
  function adminNoteSave() {
    if (adminNoteSaving) return;
    var pin = getSessionPin();
    if (!pin) { adminNoteSetMsg('관리자 PIN이 필요해요. 🔒 버튼을 다시 눌러 주세요.', false); return; }
    var ta = $('adNote'); if (ta) adminNoteDraft = ta.value.slice(0, LV.AGENDA_MEMO_MAX);
    var val = adminNoteDraft.slice(0, LV.AGENDA_MEMO_MAX).trim();
    adminNoteSaving = true;
    adminNoteSetMsg('저장 중…', false);
    var btn = $('adNoteSave'); if (btn) btn.disabled = true;
    sbWorkerFetch('POST', SB_NOTE_RPC, { p_pin: pin, p_note: val }).then(function (res) {
      adminNoteSaving = false;
      var b2 = $('adNoteSave'); if (b2) b2.disabled = false;
      var d = (res && res.data) || {};
      var code = d.code || '';
      var notInstalled = res && (res.status === 404 || code === 'PGRST202' || code === 'PGRST205' || code === '42P01' || code === '42883');
      if (notInstalled) {
        applyNoteLocal(val, 'local');
        adminNoteSetMsg('서버 메모 설정 SQL 실행 후 전원 공유돼요. (지금은 이 기기에만 저장됐어요)', true);
        toast('이 기기에 저장했어요. 서버 공유는 SQL 설정 후 가능해요.');
        return;
      }
      if (!res || res.status === 0 || res.status >= 500) { adminNoteSetMsg('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.', false); return; }
      if (res.status === 401 || res.status === 403) { adminNoteSetMsg('서버가 요청을 거부했어요.', false); return; }
      if (d.ok === true) {
        applyNoteLocal(val, 'server');
        adminNoteSetMsg('저장 완료! 학부모님 화면에 바로 반영됐어요.', true);
        toast('남기는 글을 저장했어요!');
        return;
      }
      if (d.error === 'bad_pin') {
        clearSessionPin();
        adminNoteSetMsg('PIN이 맞지 않아요' + (typeof d.remaining === 'number' ? (' (' + d.remaining + '회 남음)') : ''), false);
        return;
      }
      if (d.error === 'locked') { adminNoteSetMsg('PIN을 5번 틀려 5분 동안 잠겼어요. 잠시 뒤 다시 시도해 주세요.', false); return; }
      if (d.error === 'not_configured') { adminNoteSetMsg('관리자 PIN이 아직 서버에 없어요. SQL의 lvupbc_admin_set_pin을 먼저 실행해 주세요.', false); return; }
      adminNoteSetMsg('저장하지 못했어요. (' + (d.error || code || 'error') + ')', false);
    }).catch(function () {
      adminNoteSaving = false;
      var b3 = $('adNoteSave'); if (b3) b3.disabled = false;
      adminNoteSetMsg('서버에 연결하지 못했어요. 잠시 후 다시 시도해 주세요.', false);
    });
  }

  // ───────────────────────── Supabase (lvupbc_* 전용 · Worker fetch로 콘솔 소음 0) ─────────────────────────
  function sbHeaders() { return { apikey: SB_KEY, Authorization: 'Bearer ' + SB_KEY, Accept: 'application/json' }; }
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
    }).catch(function () {});
  }
  function applyRemoteTeamConfigs(rows) {
    var changed = false;
    (rows || []).forEach(function (row) {
      if (!row || TEAM_KEY.indexOf(row.team_id) < 0) return;
      if (!Array.isArray(row.included)) return;
      var norm = normalizeIds(row.included);
      var cur = includedOf(row.team_id);
      if (JSON.stringify(cur) !== JSON.stringify(norm)) { S.included[row.team_id] = norm; changed = true; }
    });
    if (!changed) return;
    save();
    render();
  }

  // ───────────────────────── helper bar (iPhone Safari / Android KakaoTalk) ─────────────────────────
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

  // ───────────────────────── events ─────────────────────────
  function onAppClick(e) {
    var t = e.target; if (!t) return;
    if (t.closest('#btnAdmin')) { openPinModal(); return; }
    if (t.closest('[data-intro-start]')) { startIntroFlow(); return; }   /* v2.5.2: 대문 CTA → 인트로 영상 오버레이(이미 봤으면 #step1) */
    var goEl = t.closest('[data-go]');
    if (goEl) { go(goEl.dataset.go); return; }
    if (t.closest('[data-flip]')) { S.view = (S.view === 'front') ? 'back' : 'front'; save(); render(); return; }
    var nav = t.closest('[data-step2-nav]');
    if (nav) { step2Shift(nav.dataset.step2Nav === 'prev' ? -1 : 1); return; }
    var nx = t.closest('[data-step2-next]');
    if (nx) { setStep2Team(nx.dataset.step2Next); return; }
    if (t.closest('[data-fit-coach-close]')) {   /* v2.6: 피팅룸 사이버 코치 배너 닫기 */
      S.fitCoachBannerOff = true; save();
      var fcb = document.querySelector('#view [data-fit-coach-banner]');
      if (fcb) fcb.remove();
      fitStages();
      return;
    }
    if (t.closest('[data-note-open]')) { openNoteModal(); return; }
    var ito = t.closest('[data-items-open]'); if (ito) { openItemsModal(ito.dataset.itemsOpen); return; }
    var mto = t.closest('[data-metric-open]');
    if (mto) {
      /* v2.6: STEP 1 미니 퀘스트 — 안전 지표 카드를 누르면 모달이 열리고, 닫을 때 퀘스트 완료 */
      if (S.step === 'step1' && mto.dataset.metricOpen === 'safety' && !S.safetyQuestDone) safetyQuestPending = true;
      openMetricModal(mto.dataset.metricOpen); return;
    }
    var cpo = t.closest('[data-compare-open]'); if (cpo) { openCompareModal(cpo.dataset.compareOpen); return; }
    var io = t.closest('[data-item-open]'); if (io) { openItemModal(io.dataset.itemOpen); return; }
    var fi = t.closest('[data-fit-info]'); if (fi) { openItemModal(fi.dataset.fitInfo); return; }
    var ft = t.closest('[data-fit]');
    if (ft) {
      if (longFired) { longFired = false; return; }
      toggleFit(ft.dataset.fit); return;
    }
    var dt = t.closest('[data-fittab]'); if (dt) { fitTab = dt.dataset.fittab; updateDock(); return; }
    if (t.closest('#btnFace')) { openFaceStudio(); return; }
    if (t.closest('#btnFitReset')) { S.fitWorn = defaultFitWorn(); save(); render(); toast('처음 상태로 초기화했어요'); return; }
  }
  function cancelLong() { if (longTimer) { clearTimeout(longTimer); longTimer = null; } }

  function onAppPointerDown(e) {
    var t = e.target; if (!t) return;
    if (t.closest('.finfo')) return;
    var ft = t.closest('[data-fit]'); if (!ft) return;
    cancelLong();
    longFired = false;
    var id = ft.dataset.fit;
    longTimer = setTimeout(function () {
      longTimer = null;
      longFired = true;
      openItemModal(id);
    }, 550);
  }
  function onAppPointerUp() { cancelLong(); }

  function onAppKeydown(e) {
    var t = e.target; if (!t) return;
    if (e.key === 'Enter' || e.key === ' ') {
      if (t.matches && t.matches('section[data-metric-open]')) { e.preventDefault(); openMetricModal(t.dataset.metricOpen); return; }
      var ft = t.closest && t.closest('[data-fit]');
      if (ft && !t.closest('.finfo')) { e.preventDefault(); toggleFit(ft.dataset.fit); }
    }
  }

  function onModalClick(e) {
    var t = e.target; if (!t) return;
    if (t.closest('[data-close]')) { closeModal(false); return; }
    if (t.classList && t.classList.contains('overlay')) { closeModal(false); return; }
    if (t.closest('#pinOk')) { submitPin(); return; }
    if (t.closest('#adSave')) { adminSave(); return; }
    if (t.closest('#adNoteSave')) { adminNoteSave(); return; }
    var at = t.closest('[data-adteam]');
    if (at) { adminSwitchTeam(at.dataset.adteam); return; }
    if (t.closest('#facePick') || t.closest('#faceRepick')) { pickFile(handleFaceFile); return; }
    if (t.closest('#faceReset')) {
      faceEdit = { z: FACE_Z0, tx: 0, ty: 0 };
      var z = $('faceZoom'); if (z) z.value = String(FACE_Z0);
      drawFaceEditor(); return;
    }
    if (t.closest('#faceApply')) { applyFace(); return; }
    if (t.closest('#faceRemove')) {
      S.face = null; save(); closeModal(); render(); toast('얼굴 사진을 뺐어요'); return;
    }
  }
  function onModalInput(e) {
    var t = e.target; if (!t) return;
    if (t.id === 'faceZoom') { faceEdit.z = parseFloat(t.value) || FACE_Z0; drawFaceEditor(); return; }
    if (t.id === 'adNote') {
      adminNoteDraft = t.value.slice(0, LV.AGENDA_MEMO_MAX);
      var nc = $('adNoteCount'); if (nc) nc.textContent = adminNoteDraft.length + ' / ' + LV.AGENDA_MEMO_MAX;
      return;
    }
    if (t.dataset && t.dataset.aditem) { adminSetDraft(t.dataset.aditem, !!t.checked); return; }
  }
  function onModalKeydown(e) {
    var t = e.target; if (!t) return;
    if (e.key !== 'Enter') return;
    if (t.id === 'pinIn') { e.preventDefault(); submitPin(); }
  }

  function preloadAssets() {
    loadImg('assets/locker-room-blue.png').catch(function () {});
    loadImg('assets/locker-room-wood.png').catch(function () {});
    loadImg('assets/cybercoach-pose1.png').catch(function () {});
    loadImg('assets/cybercoach-pose2.png').catch(function () {});
    loadImg('assets/cybercoach-pose3.png').catch(function () {});
    loadImg('assets/narutr-card-horizon-boat.svg').catch(function () {});
    loadImg('assets/face-mask.png').then(function (im) { faceMaskImg = im; }).catch(function () {});
    loadImg('assets/face-mask-soft.png').catch(function () {});
    loadImg('assets/avatar-front-v3.png').then(function (im) { faceAvatarOver = im; }).catch(function () {});
    loadImg('assets/glove-showcase.png').catch(function () {});
    Object.keys(LV.GEAR_FILES).forEach(function (id) {
      if (LV.NO_AVATAR_LAYER && LV.NO_AVATAR_LAYER[id]) return;
      var f = LV.GEAR_FILES[id];
      loadImg('assets/gear/gear-' + f + '-front.png').catch(function () {});
      if (!LV.FRONT_ONLY[id]) loadImg('assets/gear/gear-' + f + '-back.png').catch(function () {});
    });
    LV.ITEMS.forEach(function (it) { loadImg(it.icon).catch(function () {}); });
  }

  function init() {
    S = loadState();
    ensureIntroDom();   /* v2.6: 인트로 영상 오버레이 DOM 1회 생성 · preload=auto + poster 로 미리 버퍼링 */
    loadSeen();
    coachLoad();
    loadLocalNote();
    window.addEventListener('popstate', onPopState);
    var initStep = stepFromHash() || 'intro';
    S.step = initStep;
    try { history.replaceState({ lvStep: initStep }, '', STEP_HASH[initStep]); } catch (e) {}
    render();
    setupHelperBar();

    var app = $('app');
    app.addEventListener('click', onAppClick);
    app.addEventListener('pointerdown', onAppPointerDown);
    app.addEventListener('pointerup', onAppPointerUp);
    app.addEventListener('pointercancel', onAppPointerUp);
    app.addEventListener('pointerleave', onAppPointerUp);
    app.addEventListener('keydown', onAppKeydown);
    $('hiddenFile').addEventListener('change', onHiddenFileChange);

    var mr = $('modalRoot');
    mr.addEventListener('click', onModalClick);
    mr.addEventListener('input', onModalInput);
    mr.addEventListener('change', onModalInput);
    mr.addEventListener('keydown', onModalKeydown);

    var cr = $('coachRoot');
    if (cr) cr.addEventListener('click', onCoachClick);
    document.addEventListener('keydown', function (e) {
      if (e.key !== 'Escape') return;
      if (introVideoOpen) { stopIntroVideo(true, true); return; }
      if (coach) closeCoach();
    });

    window.addEventListener('load', function () { requestAnimationFrame(function () { fitStages(); syncChipsFade(); if (coach) layoutCoach(); if (S.step === 'step1' && !S.safetyQuestDone) layoutTapQuest(); }); });
    window.addEventListener('resize', function () { requestAnimationFrame(function () { fitStages(); syncChipsFade(); if (coach) layoutCoach(); if (S.step === 'step1' && !S.safetyQuestDone) layoutTapQuest(); }); });
    window.addEventListener('orientationchange', function () { setTimeout(function () { fitStages(); syncChipsFade(); if (coach) layoutCoach(); if (S.step === 'step1' && !S.safetyQuestDone) layoutTapQuest(); }, 120); });
    $('view').addEventListener('scroll', function (e) {
      if (e.target && e.target.classList && e.target.classList.contains('chips')) syncChipsFade();
    }, true);
    if (window.ResizeObserver) {
      try { new ResizeObserver(function () { fitStages(); syncChipsFade(); }).observe($('view')); } catch (e) {}
    }
    preloadAssets();
    fetchRemoteTeamConfigs();
    fetchRemoteNote();
    maybeShowCoach(S.step);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();

  // debug hook for automated checks
  window.__LV = {
    state: function () { return S; },
    modal: function () { return modalType; },
    step: function () { return S.step; },
    seenTeams: function () { return Array.from(seenTeams); },
    countSeen: countSeen,
    nextUnseenTeam: nextUnseenTeam,
    setStep2Team: setStep2Team,
    step2Shift: step2Shift,
    coach: function () { return coach; },
    introVideoOpen: function () { return introVideoOpen; },
    introVideoSeen: introVideoSeen,
    startIntroFlow: startIntroFlow,
    stopIntroVideo: stopIntroVideo,
    coachDone: function () { return coachDone.slice(); },
    coachAdvance: coachAdvance,
    coachSkip: coachSkip,
    coachLayout: layoutCoach,
    openNoteModal: openNoteModal,
    syncChipsFade: syncChipsFade,
    go: go,
    includedOf: includedOf,
    countStatus: countStatus,
    safetyOf: safetyOf,
    prideOf: prideOf,
    adoptionOf: adoptionOf,
    relDelta: relDelta,
    metricPct: metricPct,
    metricPts: metricPts,
    metricAnalysis: metricAnalysis,
    metricItemIds: metricItemIds,
    openItemsModal: openItemsModal,
    openMetricModal: openMetricModal,
    openCompareModal: openCompareModal,
    safetyQuestDone: function () { return S.safetyQuestDone === true; },
    layoutTapQuest: layoutTapQuest,
    fitCoachBannerOff: function () { return S.fitCoachBannerOff === true; },
    noteDisplay: noteDisplay,
    noteText: function () { return noteText; },
    noteSource: function () { return noteSource; },
    noteLocalOnly: function () { return noteLocalOnly; },
    adminNoteSave: adminNoteSave,
    adminNoteDraft: function () { return adminNoteDraft; },
    adminSwitchTeam: adminSwitchTeam,
    fetchRemoteNote: fetchRemoteNote,
    sbNoteRpc: SB_NOTE_RPC,
    openItemModal: openItemModal,
    openPinModal: openPinModal,
    openAdmin: openAdmin,
    submitPin: submitPin,
    adminSave: adminSave,
    adminDraft: function () { return adminDraft; },
    adminTeam: function () { return adminTeam; },
    setAdminTeam: adminSwitchTeam,
    toggleFit: toggleFit,
    defaultFitWorn: defaultFitWorn,
    fitWornMap: fitWornMap,
    openFaceStudio: openFaceStudio,
    applyFace: applyFace,
    applyRemoteTeamConfigs: applyRemoteTeamConfigs,
    fetchRemoteTeamConfigs: fetchRemoteTeamConfigs,
    sbWorkerFetch: sbWorkerFetch,
    getSessionPin: getSessionPin,
    clearSessionPin: clearSessionPin,
    face: FACE,
    faceView: FACE_VIEW,
    storageKey: STORAGE_KEY,
    sbRpc: SB_SAVE_RPC
  };
})();
