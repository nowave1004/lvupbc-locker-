/* LVUPBC Locker Room v2 — data & constants
   (verified benchmark prices 2026-12 · 3D transparent PNG gear layers v2) */
window.LV = (function () {
  'use strict';

  /* groups: owned = 이미 보유(기본 체크) / team = 단체 공통 비교 품목 / personal = 개인 자유 장비
     ax, ay, w = ADMIN 사용자 이미지 업로드 시 기본 중심좌표(x,y)와 기준 폭 (1024×1536 아바타 좌표)
     gear = assets/gear/gear-<파일>-front|back.png 레이어 키 (FRONT_ONLY 품목은 앞면 전용)
     badge = 별도 3D PNG가 없는 품목의 상태 배지 문구 (억지 2D 도형을 그리지 않는다) */
  var ITEMS = [
    // ── 이미 보유 (7종 · LVUPBC 기본 체크)
    { id: 'hat',        name: '모자',                group: 'owned', ax: 512, ay: 130,  w: 300 },
    { id: 'top',        name: '상의(LVUPBC)',        group: 'owned', ax: 512, ay: 590,  w: 380 },
    { id: 'pants',      name: '하의',                group: 'owned', ax: 512, ay: 1050, w: 340 },
    { id: 'turtleneck', name: '블루 터틀넥 언더셔츠',  group: 'owned', ax: 512, ay: 420,  w: 240 },
    { id: 'belt',       name: '블루 벨트',           group: 'owned', ax: 512, ay: 735,  w: 290 },
    { id: 'socks',      name: '블루 양말',           group: 'owned', ax: 512, ay: 1350, w: 360 },
    { id: 'tracksuit',  name: '츄리닝(트레이닝복)',    group: 'owned', ax: 512, ay: 800,  w: 460, badge: '추가 옵션 · 이미지 준비중' },

    // ── 단체 공통 비교 품목 (최저 / 평균 / 최고)
    { id: 'basic6',     name: '기본 6종 풀세트',                       group: 'team', low: 105000, avg: 113000, high: 121000, ax: 512, ay: 620,  w: 400, badge: '기본 유니폼 착용' },
    { id: 'pullover',   name: '풀오버',                                group: 'team', low: 45000,  avg: 58500,  high: 72000,  ax: 512, ay: 600,  w: 380, gear: 'pullover' },
    { id: 'windbreaker',name: '바람막이',                              group: 'team', low: 55000,  avg: 68000,  high: 82000,  ax: 512, ay: 600,  w: 470, gear: 'windbreaker', splitNote: true },
    { id: 'jacket',     name: '야구잠바',                              group: 'team', low: 75000,  avg: 92000,  high: 108000, ax: 512, ay: 600,  w: 470, gear: 'jacket', splitNote: true },
    { id: 'summer',     name: '하계티·넥워머·방한장갑',                 group: 'team', low: 71000,  avg: 83500,  high: 96000,  ax: 512, ay: 430,  w: 300, badge: '추가 옵션 · 이미지 준비중' },
    { id: 'backpack',   name: '야구가방(백팩)',                         group: 'team', low: 112500, avg: 140750, high: 169000, ax: 512, ay: 620,  w: 420, gear: 'backpack' },
    { id: 'batglove',   name: '배팅장갑(유소년)',                       group: 'team', low: 29600,  avg: 41350,  high: 53100,  ax: 512, ay: 905,  w: 560, gear: 'batglove' },
    { id: 'shoes',      name: '인조잔디화 + 스파이크',                  group: 'team', low: 164000, avg: 249500, high: 335000, ax: 512, ay: 1425, w: 420, gear: 'shoes' },

    // ── 개인 자유 장비 (분리 표기)
    { id: 'glove', name: '글러브(가죽~오더)',  group: 'personal', low: 125000, avg: 605000,  high: 1085000, ax: 250, ay: 905, w: 170, gear: 'glove' },
    { id: 'bat',   name: '유소년 공인 알벳',    group: 'personal', low: 140000, avg: 245000,  high: 350000,  ax: 790, ay: 880, w: 200, gear: 'bat' }
  ];

  /* 3D 장비 PNG 레이어 (1024×1536 RGBA · avatar-front-v3 / avatar-back-v2 와 동일 좌표계) */
  var GEAR_FILES = {
    pullover: 'pullover', windbreaker: 'windbreaker', jacket: 'jacket', backpack: 'backpack',
    shoes: 'shoes', batglove: 'batting-gloves', glove: 'glove', bat: 'bat'
  };
  var FRONT_ONLY = { batglove: true, glove: true, bat: true };
  var GEAR_NAMES = {
    pullover: '풀오버', windbreaker: '바람막이', jacket: '야구잠바', backpack: '야구가방(백팩)',
    shoes: '스파이크', batglove: '배팅장갑', glove: '글러브', bat: '배트'
  };
  /* 기존 기본 6종 루틴과 동일한 레이어 순서 (앞면: shoes→pullover→windbreaker→jacket→배번→batglove→glove→bat→backpack,
     뒷면: shoes→pullover→windbreaker→jacket→등번호→backpack→배번 배지) */
  var GEAR_Z = { shoes: 20, pullover: 30, windbreaker: 40, jacket: 50, batglove: 60, glove: 70, bat: 80, backpack: 90 };
  var Z_BASE = 10, Z_FACE = 15, Z_NUM = 55, Z_BADGE = 95, Z_CUSTOM = 120;

  var TABS = [
    { id: 's1',   label: '실속형',   sub: '합리 출발', tier: 'low',  team: true },
    { id: 's2',   label: '중급형',   sub: '균형 성장', tier: 'avg',  team: true },
    { id: 's3',   label: '최상급',   sub: '명문 엘리트', tier: 'high', team: true },
    { id: 'our',  label: '우리팀',   sub: 'LVUPBC',   tier: 'our',  team: true },
    { id: 'vote', label: '투표·의견', sub: '익명',     tier: 'vote', team: false }
  ];

  /* 4대 팀 라커룸 — ◀ / ▶ 복도 투어 순서 (실속형 → 중급형 → 최상급 → 우리팀) */
  var TEAM_ORDER = ['s1', 's2', 's3', 'our'];
  var TEAMS = {
    s1: {
      id: 's1', order: 1, tier: 'low', short: '실속형', title: '합리 출발팀', label: '실속형 · 합리 출발팀',
      basis: '최저가 기준',
      gear: ['pullover', 'shoes'],
      gearLine: '기본 LVUPBC 유니폼 + 풀오버 + 스파이크',
      tagline: '꼭 필요한 것부터 차곡차곡, 최저가 출발선',
      points: ['차분한 라이트 그레이·화이트 라커룸', '시중 최저가 기준 3단 잣대의 시작점', '풀오버 + 스파이크로 기본기부터']
    },
    s2: {
      id: 's2', order: 2, tier: 'avg', short: '중급형', title: '균형 성장팀', label: '중급형 · 균형 성장팀',
      basis: '평균가 기준',
      gear: ['pullover', 'windbreaker', 'backpack', 'shoes', 'batglove'],
      gearLine: '풀오버 + 바람막이 + 야구가방(백팩) + 스파이크 + 배팅장갑',
      tagline: '기본에 한 겹 더, 균형 잡힌 성장 구성',
      points: ['깔끔한 블루·민트 조명 라커룸', '최저·최고의 가운데(중앙값) 평균가 기준', '바람막이·백팩·배팅장갑까지 한 번에']
    },
    s3: {
      id: 's3', order: 3, tier: 'high', short: '최상급', title: '명문 엘리트팀', label: '최상급 · 명문 엘리트팀',
      basis: '최고가 기준',
      gear: ['jacket', 'backpack', 'shoes', 'batglove', 'glove', 'bat'],
      gearLine: '야구잠바 + 야구가방(백팩) + 스파이크 + 배팅장갑 + 글러브 + 배트',
      tagline: '머리부터 발끝까지, 프리미엄 풀세팅',
      points: ['딥네이비 + 골드 포인트 광택 조명 라커룸', '시중 최고가 기준 프리미엄 구성', '개인 장비(글러브·배트)까지 풀세팅']
    },
    our: {
      id: 'our', order: 4, tier: 'our', short: '우리팀', title: '웅상 LVUPBC', label: '우리팀 · 웅상 LVUPBC',
      basis: '평균가 기준 · 자유 선택',
      gear: null,
      gearLine: '기본 LVUPBC 유니폼',
      tagline: 'LVUPBC 기본 유니폼 + 우리가 고르는 장비',
      points: ['원본 LVUPBC 블루 팀 라커룸', '관리자(ADMIN)가 켜 둔 아이템만 자유롭게 토글', '[적용]을 누르면 고른 장비가 캐릭터에 그대로 장착']
    }
  };

  /* 4-option anonymous vote — exact wording from the coach call */
  var VOTE_OPTIONS = [
    '풀오버 + 야구가방(백팩) 진행 찬성',
    '야구잠바(선택 옵션)까지 관심 있어요',
    '견적 금액 보고 결정하고 싶어요',
    '지금은 기존 걸로 유지 / 보류'
  ];

  var COPY = {
    priceNote: '시중 공개가(2026-12) 기준 참고값 · 평균은 최저·최고 중앙값 · 특정 팀·학교 실명 미표기',
    splitNote: '바람막이·야구잠바는 공개 번들 시세(130,000 / 160,000 / 190,000원)를 품목별로 나눈 참고 배분값이에요.',
    facePrivacy: '아이 얼굴 사진은 이 기기에서만 처리되며 서버로 전송·저장되지 않아요.',
    squadNote: '프로토타입 v2 (현재 기기 저장 · 추후 Supabase 실시간 공유 연결)',
    voteNote: '코치님은 안 보는 학부모 전용 공간이에요 · 이름은 저장되지 않아요.',
    adminOff: '끄면 ‘우리팀 LVUPBC’ 목록과 우리팀 아바타 장비 레이어에서 빠져요. 이미지를 올리면 흰 배경을 지우고 크기·위치를 맞출 수 있어요.'
  };

  var GROUPS = {
    owned:    { title: '이미 보유',        sub: 'LVUPBC 기본 체크', short: '이미 보유' },
    team:     { title: '단체 공통 비교 품목', sub: '',                short: '단체 공통' },
    personal: { title: '개인 자유 장비',     sub: '분리 표기',         short: '개인 장비' }
  };

  var DEFAULTS = {
    players: [{ id: 'p1', name: '준성', number: '1', face: null }],
    activePlayer: 'p1',
    bg: 'blue',
    view: 'front',
    tab: 's1',
    lastTeam: 's1',
    adminPin: '0000',
    votes: [0, 0, 0, 0],
    myVote: null,
    board: []
  };

  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }
  function itemsByGroup(g) {
    return ITEMS.filter(function (it) { return it.group === g; });
  }
  function sum(group, tier) {
    return itemsByGroup(group).reduce(function (a, it) { return a + (it[tier] || 0); }, 0);
  }
  function fmt(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function teamById(id) { return TEAMS[id] || null; }
  function tabById(id) {
    for (var i = 0; i < TABS.length; i++) if (TABS[i].id === id) return TABS[i];
    return null;
  }

  return {
    ITEMS: ITEMS, TABS: TABS, TEAMS: TEAMS, TEAM_ORDER: TEAM_ORDER,
    GEAR_FILES: GEAR_FILES, FRONT_ONLY: FRONT_ONLY, GEAR_NAMES: GEAR_NAMES, GEAR_Z: GEAR_Z,
    Z_BASE: Z_BASE, Z_FACE: Z_FACE, Z_NUM: Z_NUM, Z_BADGE: Z_BADGE, Z_CUSTOM: Z_CUSTOM,
    VOTE_OPTIONS: VOTE_OPTIONS, COPY: COPY, GROUPS: GROUPS, DEFAULTS: DEFAULTS,
    byId: byId, itemsByGroup: itemsByGroup, sum: sum, fmt: fmt, teamById: teamById, tabById: tabById
  };
})();
