/* LVUPBC Locker Room v1 — data & constants (verified benchmark prices, 2026-12) */
window.LV = (function () {
  'use strict';

  /* groups: owned = 이미 보유(기본 체크) / team = 단체 공통 비교 품목 / personal = 개인 자유 장비
     ax, ay, w = 기본 장비 이미지/레이어 중심좌표(x,y)와 기준 폭 (1024×1536 아바타 기준 좌표) */
  var ITEMS = [
    // ── 이미 보유 (7종 · LVUPBC 기본 체크)
    { id: 'hat',        name: '모자',                    group: 'owned', ax: 512, ay: 130,  w: 300 },
    { id: 'top',        name: '상의(LVUPBC)',            group: 'owned', ax: 512, ay: 590,  w: 380 },
    { id: 'pants',      name: '하의',                    group: 'owned', ax: 512, ay: 1050, w: 340 },
    { id: 'turtleneck', name: '블루 터틀넥 언더셔츠',      group: 'owned', ax: 512, ay: 420,  w: 240 },
    { id: 'belt',       name: '블루 벨트',               group: 'owned', ax: 512, ay: 735,  w: 290 },
    { id: 'socks',      name: '블루 양말',               group: 'owned', ax: 512, ay: 1350, w: 360 },
    { id: 'tracksuit',  name: '츄리닝(트레이닝복)',       group: 'owned', ax: 512, ay: 800,  w: 460 },

    // ── 단체 공통 비교 품목 (최저 / 평균 / 최고)
    { id: 'basic6',   name: '기본 6종 풀세트',        group: 'team', low: 105000, avg: 113000, high: 121000, ax: 512, ay: 620,  w: 400 },
    { id: 'pullover', name: '풀오버',                 group: 'team', low: 45000,  avg: 58500,  high: 72000,  ax: 512, ay: 600,  w: 380 },
    { id: 'jacket',   name: '바람막이 + 야구잠바',     group: 'team', low: 130000, avg: 160000, high: 190000, ax: 512, ay: 600,  w: 470 },
    { id: 'summer',   name: '하계티·넥워머·방한장갑',  group: 'team', low: 71000,  avg: 83500,  high: 96000,  ax: 512, ay: 430,  w: 300 },
    { id: 'backpack', name: '야구가방(백팩)',          group: 'team', low: 112500, avg: 140750, high: 169000, ax: 512, ay: 620,  w: 420 },
    { id: 'batglove', name: '배팅장갑(유소년)',        group: 'team', low: 29600,  avg: 41350,  high: 53100,  ax: 512, ay: 905,  w: 560 },
    { id: 'shoes',    name: '인조잔디화 + 스파이크',    group: 'team', low: 164000, avg: 249500, high: 335000, ax: 512, ay: 1425, w: 420 },

    // ── 개인 자유 장비 (분리 표기)
    { id: 'glove', name: '글러브(가죽~오더)',  group: 'personal', low: 125000, avg: 605000,  high: 1085000, ax: 250, ay: 905, w: 170 },
    { id: 'bat',   name: '유소년 공인 알벳',    group: 'personal', low: 140000, avg: 245000,  high: 350000,  ax: 790, ay: 880, w: 200 }
  ];

  var TABS = [
    { id: 's1',   label: '실속팀',   sub: '최저가', tier: 'low' },
    { id: 's2',   label: '표준팀',   sub: '평균가', tier: 'avg' },
    { id: 's3',   label: '엘리트팀', sub: '최고가', tier: 'high' },
    { id: 'our',  label: '우리팀',   sub: 'LVUPBC', tier: 'our' },
    { id: 'vote', label: '투표·의견', sub: '익명',   tier: 'vote' }
  ];

  var TIER_META = {
    low:  { name: '실속팀',   basis: '최저가 기준', caption: '시중 최저가 기준으로 맞춘 구성이에요.' },
    avg:  { name: '표준팀',   basis: '평균가 기준', caption: '최저·최고의 가운데 값(중앙값) 기준 구성이에요.' },
    high: { name: '엘리트팀', basis: '최고가 기준', caption: '시중 최고가 기준으로 맞춘 구성이에요.' }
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
    facePrivacy: '아이 얼굴 사진은 이 기기에서만 처리되며 서버로 전송·저장되지 않아요.',
    squadNote: '프로토타입 v1 (현재 기기 저장 · 추후 Supabase 실시간 공유 연결)',
    voteNote: '코치님은 안 보는 학부모 전용 공간이에요 · 이름은 저장되지 않아요.'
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

  return {
    ITEMS: ITEMS, TABS: TABS, TIER_META: TIER_META, VOTE_OPTIONS: VOTE_OPTIONS,
    COPY: COPY, GROUPS: GROUPS, DEFAULTS: DEFAULTS,
    byId: byId, itemsByGroup: itemsByGroup, sum: sum, fmt: fmt
  };
})();
