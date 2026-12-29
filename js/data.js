/* LVUPBC Locker Room v2.6 — data & constants
   · v2.6: COPY.version v2.6 · STEP 3-B 12/30 간담회 확정 공지 5카드(NOTICE_*) 추가 · 구 안건 투표 UI 정리 · 남기는 글 기본 문구 확정 공지 반영
   · v2.5.2: COPY.version v2.5.2 · 데이터 변경 없음
   · 23 items across 4 categories (기본/계절/특수/개인) · 4 teams (A LOW / B MIDDLE / C HIGH / 우리팀 LVUPBC)
   · real-world reference prices (2026-12, 중고~신품) · 3D transparent PNG gear layers · 좌표 정합 그대로 재사용
   · 3대 지표: 안전 지표(상한 100% 캡) · 팀 프라이드 · 장비 채택도(B팀 기본 20종 = 100% 기준)
   · v2.4: 4단계(우리팀 → 타팀 → 비교·안건 → 자유 피팅 쇼룸) · 단일 🔒 관리자 창 · 단일 원본 실시간 계산
   · v2.5: 3대 지표 100점 만점 정수 통일(42점·67점·55점) · METRICS 정의(안전 지표/팀 프라이드/장비 채택도)
   · v2.5.1: 사이버 코치 3포즈 자산 · '전달 말씀 · 남기는 글' 팝업
   · NO real school / person / call references (neutral wording only) */
window.LV = (function () {
  'use strict';

  /* ── Categories (Excel sheet tabs) ── */
  var CATS = [
    { id: 'basic',    label: '기본아이템' },
    { id: 'season',   label: '계절아이템' },
    { id: 'special',  label: '특수아이템' },
    { id: 'personal', label: '개인아이템' }
  ];

  /* ── Mode tags (tile mini badge) ── */
  var TAGS = {
    common:  { label: '공통', cls: 'common' },
    batter:  { label: '타자', cls: 'batter' },
    defense: { label: '수비', cls: 'defense' }
  };

  /* ── 23 Items ──
     cat: basic | season | special | personal
     tag: common | batter | defense
     season: short label shown under the item name
     low / avg / high: reference price range (KRW, 2026-12)
     usedRange: 중고(최저) ~ 신품(최고) 실사용 단가
     clothing: 주문제작 의류 안내 표시
     icon: 512×512 RGBA icon path
     desc / prevent / pros / cons: detail modal content (neutral wording) */
  var ITEMS = [
    /* 기본아이템 (10) */
    { id: 'hat', name: '모자', cat: 'basic', tag: 'common', season: '사계절 · 기본', clothing: true,
      low: 12000, avg: 18000, high: 25000, icon: 'assets/icons/icon-hat.png',
      desc: 'LVUPBC 로고가 들어간 야구 모자. 햇빛과 땀을 막고 팀 유니폼의 통일감을 만들어 줘요.',
      prevent: '강한 햇빛과 눈부심으로 시야가 흐려지는 걸 줄여 줘요. 쓰지 않으면 뜬공 추적이 흔들리기 쉬워요.',
      pros: ['가볍고 통기성이 좋아요', '팀 로고·배색으로 통일감이 살아나요'],
      cons: ['겨울철 보온에는 부족해요', '땀 흡수가 느린 소재는 냄새가 남기 쉬워요'] },
    { id: 'top', name: '상의', cat: 'basic', tag: 'common', season: '사계절 · 기본', clothing: true,
      low: 36000, avg: 48000, high: 62000, icon: 'assets/icons/icon-top.png',
      desc: 'LVUPBC 유니폼 상의. 땀을 흡수하고 배출하는 기능성 원단으로 활동성을 살려 줘요.',
      prevent: '땀에 젖은 옷이 몸에 달라붙어 생기는 체온 저하와 피부 자극을 줄여 줘요. 기능성 상의 없이 땀을 흘리면 움직임이 둔해지기 쉬워요.',
      pros: ['땀 흡수·건조가 빨라요', '팀 로고와 배색이 깔끔해요'],
      cons: ['성장기에는 사이즈 교체가 잦아요', '기능성 원단은 세탁 관리가 필요해요'] },
    { id: 'pants', name: '하의', cat: 'basic', tag: 'common', season: '사계절 · 기본', clothing: true,
      low: 34000, avg: 46000, high: 60000, icon: 'assets/icons/icon-pants.png',
      desc: '슬라이딩과 달리기에 편한 기능성 야구 바지. 무릎·허벅지 움직임이 많아 마찰에 강한 원단이 좋아요.',
      prevent: '슬라이딩·다이빙 때 엉덩이와 무릎의 찰과상을 줄여 줘요. 얇은 면바지로는 찰과상 위험이 커요.',
      pros: ['활동량 많은 동작에 편해요', '오염과 마찰에 강해요'],
      cons: ['흰색은 흙·때가 잘 보여요', '성장기에는 기장 조절이 필요해요'] },
    { id: 'undershirt', name: '언더셔츠', cat: 'basic', tag: 'common', season: '사계절 · 기본', clothing: true,
      low: 15000, avg: 22000, high: 30000, icon: 'assets/icons/icon-undershirt.png',
      desc: '유니폼 안에 입는 기능성 언더셔츠. 땀을 흡수하고 겉옷과 피부 사이를 부드럽게 해 줘요.',
      prevent: '땀에 젖은 유니폼이 피부에 달라붙어 생기는 피부 트러블과 냉증을 줄여 줘요.',
      pros: ['땀 배출과 체온 유지에 좋아요', '유니폼 마찰을 완화해 줘요'],
      cons: ['여분 2~3장이 필요해요', '두꺼운 원단은 여름에 더워요'] },
    { id: 'belt', name: '벨트', cat: 'basic', tag: 'common', season: '사계절 · 기본',
      low: 8000, avg: 12000, high: 18000, icon: 'assets/icons/icon-belt.png',
      desc: '바지가 흘러내리지 않게 잡아 주는 야구 벨트. 허리를 고정해 전력질주와 슬라이딩을 안정시켜요.',
      prevent: '벨트가 풀려 바지가 내려가면 주저앉거나 넘어질 위험이 커져요.',
      pros: ['허리 고정력이 좋아요', '유니폼 핏이 단정해져요'],
      cons: ['뻣뻣한 가죽은 초반에 불편해요', '성장기에는 길이 조절이 필요해요'] },
    { id: 'socks', name: '양말', cat: 'basic', tag: 'common', season: '사계절 · 기본',
      low: 5000, avg: 8000, high: 12000, icon: 'assets/icons/icon-socks.png',
      desc: '발목까지 올라오는 야구 양말. 땀 흡수와 발목 보호, 스파이크와의 마찰 완화를 챙겨요.',
      prevent: '스파이크가 발목을 직접 문질러 물집과 찰과상이 생기는 걸 줄여 줘요.',
      pros: ['땀 흡수와 쿠션감이 좋아요', '스파이크 마찰을 완화해 줘요'],
      cons: ['땀 많은 날은 교체가 필요해요', '얇은 양말은 금세 해져요'] },
    { id: 'tracksuit_top', name: '츄리닝 상의', cat: 'basic', tag: 'common', season: '사계절 · 훈련용', clothing: true,
      low: 50000, avg: 75000, high: 100000, icon: 'assets/icons/icon-tracksuit.png',
      desc: '훈련 전후 몸을 따뜻하게 유지하는 트레이닝복 상의. 상·하의를 따로 갖춰 체온 관리와 갈아입기에 편해요.',
      prevent: '경기 전후 근육이 식으면 근육통과 부상 위험이 커져요. 대기 시간 체온 유지에 좋아요.',
      pros: ['체온 유지와 착용감이 편해요', '상의·하의를 따로 골라 입을 수 있어요'],
      cons: ['경기 중에는 덥고 거추장스러워요', '여분 준비가 필요해요'] },
    { id: 'tracksuit_bottom', name: '츄리닝 하의', cat: 'basic', tag: 'common', season: '사계절 · 훈련용', clothing: true,
      low: 50000, avg: 75000, high: 100000, icon: 'assets/icons/icon-tracksuit.png',
      desc: '훈련 전후 몸을 따뜻하게 유지하는 트레이닝복 하의. 상·하의를 따로 갖춰 체온 관리와 갈아입기에 편해요.',
      prevent: '경기 전후 다리 근육이 식으면 근육통과 햄스트링 부상 위험이 커져요. 대기 시간 체온 유지에 좋아요.',
      pros: ['체온 유지와 착용감이 편해요', '무릎 움직임이 넉넉해요'],
      cons: ['경기 중에는 덥고 거추장스러워요', '여분 준비가 필요해요'] },
    { id: 'backpack', name: '야구가방(백팩)', cat: 'basic', tag: 'common', season: '사계절 · 수납',
      low: 89000, avg: 128000, high: 169000, icon: 'assets/icons/icon-backpack.png', gear: 'backpack',
      desc: '헬멧·배트·글러브·유니폼을 담는 야구가방(백팩). 장비 손상과 분실을 줄이고 무게를 고르게 나눠 줘요.',
      prevent: '배트와 헬멧을 손에 들고 다니다 넘어지면 다칠 위험이 있어요. 등으로 고르게 나눠 어깨 부담을 줄여요.',
      pros: ['수납력이 좋아요', '양어깨 분산으로 이동이 편해요'],
      cons: ['경기 중에는 무겁고 더워요', '장비가 많으면 금방 부족해요'] },
    { id: 'shoes', name: '스파이크', cat: 'basic', tag: 'common', season: '사계절 · 그립', usedRange: true,
      low: 50000, avg: 117500, high: 185000, icon: 'assets/icons/icon-shoes.png', gear: 'shoes',
      desc: '인조잔디와 흙에서 그립을 잡아 주는 야구화. 방향 전환과 스타트 때 미끄러짐을 줄여 줘요.',
      prevent: '미끄러운 운동화로는 스타트와 방향 전환 중 발목이 꺾이기 쉬워요. 발목·무릎 부상 예방의 기본이에요.',
      pros: ['그립력이 좋아 스타트·회전이 안정돼요', '쿠션으로 발 피로를 덜어 줘요'],
      cons: ['성장기에는 교체가 잦아요', '인조잔디용·흙용 구분이 필요해요'] },

    /* 계절아이템 (4) */
    { id: 'windbreaker', name: '바람막이', cat: 'season', tag: 'common', season: '가을용', clothing: true,
      low: 100000, avg: 125000, high: 150000, icon: 'assets/icons/icon-windbreaker.png', gear: 'windbreaker',
      desc: '가을 환절기 바람과 찬 공기를 막아 주는 얇은 바람막이. 땀 배출과 보온을 함께 챙겨요.',
      prevent: '아침·저녁 찬 바람에 몸이 식으면 근육이 뻣뻣해지고 어깨·팔 부상 위험이 커져요.',
      pros: ['가을 환절기 대응에 좋아요', '가볍고 땀 배출이 쉬워요'],
      cons: ['한겨울 보온에는 부족해요', '바람을 막는 원단은 통기성이 다소 떨어져요'] },
    { id: 'pullover', name: '풀오버', cat: 'season', tag: 'common', season: '동계용', clothing: true,
      low: 100000, avg: 125000, high: 150000, icon: 'assets/icons/icon-pullover.png', gear: 'pullover-hoodie',
      desc: '유니폼 위에 겹쳐 입는 도톰한 후드형 보온 상의. 넉넉한 래글런 핏으로 던지고 치는 어깨 움직임이 편해요.',
      prevent: '추운 날씨에 근육과 어깨가 식으면 어깨·팔꿈치 통증과 햄스트링 부상 위험이 높아져요. 대기·준비운동 중 체온 유지에 효과적이에요.',
      pros: ['보온력이 우수해요', '활동성이 좋고 수년간 착용할 수 있어요'],
      cons: ['추가 비용이 들어요', '한여름에는 쓰지 않아 가방 부피를 차지해요'] },
    { id: 'jacket', name: '야구잠바', cat: 'season', tag: 'common', season: '겨울용', clothing: true,
      low: 150000, avg: 200000, high: 250000, icon: 'assets/icons/icon-jacket.png', gear: 'jacket',
      desc: '한겨울 훈련과 이동을 버텨 주는 보온 야구잠바. 팀 단체 통일감과 보온을 함께 챙겨요.',
      prevent: '혹한기 야외 대기에서 체온이 떨어지면 감기와 근육 경직, 부상 위험이 커져요.',
      pros: ['한겨울 보온에 가장 좋아요', '방풍과 팀 통일감이 뛰어나요'],
      cons: ['가격 부담이 높아요', '움직임 많은 훈련에는 다소 두꺼워요'] },
    { id: 'summer', name: '하계티', cat: 'season', tag: 'common', season: '여름용', clothing: true,
      low: 40000, avg: 55000, high: 70000, icon: 'assets/icons/icon-summer-tee.png',
      desc: '한여름 땀 배출과 통기성에 집중한 기능성 하계티. 유니폼 안팎으로 입어 쾌적함을 유지해요.',
      prevent: '한여름에 땀이 마르지 않으면 체온이 오르고 어지럼증과 피부 트러블이 생길 수 있어요.',
      pros: ['통기성과 땀 배출이 좋아요', '가볍고 건조가 빨라요'],
      cons: ['보온력은 없어요', '자외선 차단은 따로 챙겨야 해요'] },

    /* 특수아이템 (2) */
    { id: 'neckwarmer', name: '넥워머', cat: 'special', tag: 'common', season: '겨울용 · 목',
      low: 12000, avg: 18000, high: 26000, icon: 'assets/icons/icon-neckwarmer.png',
      desc: '목과 턱을 감싸 찬 공기를 막아 주는 넥워머. 겨울 훈련과 대기 시간에 목 보온에 좋아요.',
      prevent: '찬 공기를 목으로 마시면 기관지와 목 근육이 붓기 쉬워요. 목을 따뜻하게 지켜 감기와 근육 경직을 줄여요.',
      pros: ['목과 턱을 따뜻하게 보온해요', '가볍고 착용이 쉬워요'],
      cons: ['땀이 차면 답답할 수 있어요', '자주 세탁해야 해요'] },
    { id: 'wintergloves', name: '동계 방한장갑', cat: 'special', tag: 'common', season: '겨울용 · 손',
      low: 19000, avg: 28000, high: 39000, icon: 'assets/icons/icon-winter-gloves.png',
      desc: '손을 보온해 주는 겨울 방한장갑. 대기와 이동 시간에 손가락이 굳지 않게 지켜 줘요.',
      prevent: '손가락이 얼면 감각이 둔해져 배트·글러브 그립이 흔들리고 동상 위험도 있어요.',
      pros: ['보온력이 좋아요', '미끄럼 방지 코팅이 되어 있어요'],
      cons: ['경기용 배팅장갑과 별도예요', '두꺼우면 세밀한 동작이 어려워요'] },

    /* 개인아이템 (7) */
    { id: 'helmet', name: '타자 헬멧', cat: 'personal', tag: 'batter', season: '머리 보호',
      low: 39000, avg: 69000, high: 89000, icon: 'assets/icons/icon-helmet.png', gear: 'helmet',
      desc: '타석에서 머리와 턱·관자놀이를 보호하는 타자 헬멧. 사구와 파울 타구로부터 얼굴과 머리를 지켜요.',
      prevent: '공은 빠르게 날아와요. 헬멧을 쓰지 않으면 머리 충격과 치아·안면 부상으로 이어질 수 있어요.',
      pros: ['머리·턱·관자놀이를 보호해요', '이너 패드로 착용감이 좋아요'],
      cons: ['성장기에는 사이즈 교체가 필요해요', '땀이 차고 무겁게 느껴질 수 있어요'] },
    { id: 'bat', name: '알벳 배트', cat: 'personal', tag: 'batter', season: '사계절 · 타격',
      low: 159000, avg: 235000, high: 349000, icon: 'assets/icons/icon-bat.png', gear: 'bat',
      desc: '유소년 공인 알루미늄 배트. 가볍고 균형 잡힌 스윙으로 정확한 타격을 돕고 공인 규격을 충족해요.',
      prevent: '손에 맞지 않는 무거운 배트는 팔꿈치·손목 부상과 타격 자세가 무너질 수 있어요.',
      pros: ['가볍고 스윙 속도가 빨라요', '유소년 공인 규격을 갖췄어요'],
      cons: ['가격대가 높아요', '성장하면 교체가 필요해요'] },
    { id: 'batglove', name: '배팅장갑', cat: 'personal', tag: 'batter', season: '사계절 · 그립',
      low: 25000, avg: 38000, high: 55000, icon: 'assets/icons/icon-batting-gloves.png', gear: 'batting-gloves',
      desc: '배트 그립을 안정적으로 잡아 주고 손바닥 마찰과 물집을 줄여 주는 배팅장갑.',
      prevent: '맨손으로 배트를 오래 휘두르면 물집과 손바닥 찰과상이 생기고, 그립이 미끄러져 배트를 놓칠 수 있어요.',
      pros: ['그립력과 손바닥 보호가 좋아요', '땀을 잘 흡수해요'],
      cons: ['땀과 흙에 금세 낡아요', '여분 2켤레를 준비하는 게 좋아요'] },
    { id: 'leg', name: '정강이 보호대', cat: 'personal', tag: 'batter', season: '정강이·발등', usedRange: true,
      low: 25000, avg: 45000, high: 65000, icon: 'assets/icons/icon-leg-guard.png', gear: 'leg-guard',
      desc: '정강이와 발등을 감싸 사구와 파울 타구로부터 뼈를 지키는 타자 보호대.',
      prevent: '정강이와 발등은 뼈가 얇아 맞으면 골절과 큰 멍이 생길 수 있어요. 한 번의 사고가 선수의 안전을 위협할 수 있어요.',
      pros: ['정강이·발등 충격을 흡수해요', '가볍고 착용이 간단해요'],
      cons: ['땀이 차고 답답할 수 있어요', '성장기에는 사이즈 교체가 필요해요'] },
    { id: 'elbow', name: '팔꿈치 보호대', cat: 'personal', tag: 'batter', season: '팔꿈치 보호', usedRange: true,
      low: 20000, avg: 40000, high: 60000, icon: 'assets/icons/icon-elbow-guard.png', gear: 'elbow-guard',
      desc: '팔꿈치 뼈를 보호하는 타자용 팔꿈치 가드. 사구와 파울 타구 충격을 부드럽게 분산해요.',
      prevent: '팔꿈치에 공이 맞으면 뼈와 신경이 다칠 수 있고 타격 폼까지 무너져요.',
      pros: ['팔꿈치 충격을 완화해 줘요', '착용감이 유연해요'],
      cons: ['오래 쓰면 땀 냄새가 남아요', '사이즈가 안 맞으면 흘러내려요'] },
    { id: 'sliding', name: '슬라이딩 장갑', cat: 'personal', tag: 'batter', season: '사계절 · 주루', usedRange: true,
      low: 15000, avg: 47000, high: 79000, icon: 'assets/icons/icon-sliding-mitt.png', gear: 'sliding-mitt',
      desc: '베이스 슬라이딩 때 바닥에 닿는 손과 손목을 보호하는 슬라이딩 장갑. 마찰과 미끄럼을 줄여요.',
      prevent: '맨손 슬라이딩은 손바닥·손가락·손목의 찰과상과 골절 위험이 커요. 손을 보호하고 베이스 터치를 안정시켜요.',
      pros: ['손바닥과 손목을 보호해요', '슬라이딩 때 미끄럼을 줄여요'],
      cons: ['쓰는 손 한쪽만 착용해 관리가 필요해요', '배팅장갑과 별도 비용이에요'] },
    { id: 'glove', name: '글러브(시합용)', cat: 'personal', tag: 'defense', season: '사계절 · 포구', usedRange: true,
      low: 100000, avg: 300000, high: 500000, icon: 'assets/icons/icon-glove.png', gear: 'glove',
      desc: '타구를 잡고 송구를 돕는 시합용 가죽 글러브. 손 크기에 맞고 길이 들면 공을 잡는 느낌이 달라져요.',
      prevent: '손에 맞지 않는 글러브로 공을 받으면 손가락이 꺾여 관절과 인대를 다칠 수 있어요.',
      pros: ['포구와 송구가 안정돼요', '가죽이 손에 익으면 최고의 느낌이에요'],
      cons: ['가격대가 매우 넓어요', '성장기에는 교체가 잦아요'] }
  ];

  /* ── v2.4: 칩(짧은 이름) · 자유 피팅 도크 4탭 분류 ── */
  var CHIP_NAMES = {
    hat: '모자', top: '상의', pants: '하의', undershirt: '언더셔츠', belt: '벨트', socks: '양말',
    tracksuit_top: '츄리닝 상', tracksuit_bottom: '츄리닝 하', backpack: '야구가방(백팩)', shoes: '스파이크',
    windbreaker: '바람막이', pullover: '풀오버', jacket: '야구잠바', summer: '하계티',
    neckwarmer: '넥워머', wintergloves: '방한장갑', helmet: '헬멧', bat: '알벳 배트', batglove: '배팅장갑',
    leg: '정강이', elbow: '팔꿈치', sliding: '슬라이딩', glove: '글러브'
  };
  ITEMS.forEach(function (it) { it.chip = CHIP_NAMES[it.id] || it.name; });

  /* 자유 피팅 쇼룸 도크: 4탭(전체/의류/보호대/가방·소품) — 어느 탭도 0개가 되지 않게 정확히 분류 */
  var FIT_GROUPS = [
    { id: 'all',   label: '전체' },
    { id: 'cloth', label: '의류' },
    { id: 'guard', label: '보호대' },
    { id: 'bag',   label: '가방·소품' }
  ];
  var FIT_ITEMS = [
    { id: 'pullover',    group: 'cloth', tile: '풀오버' },
    { id: 'windbreaker', group: 'cloth', tile: '바람막이' },
    { id: 'jacket',      group: 'cloth', tile: '야구잠바' },
    { id: 'tracksuit',   group: 'cloth', tile: '트레이닝', src: 'tracksuit_top' },
    { id: 'helmet',      group: 'guard', tile: '헬멧' },
    { id: 'batglove',    group: 'guard', tile: '배팅장갑' },
    { id: 'elbow',       group: 'guard', tile: '팔꿈치' },
    { id: 'leg',         group: 'guard', tile: '정강이' },
    { id: 'sliding',     group: 'guard', tile: '슬라이딩' },
    { id: 'backpack',    group: 'bag',   tile: '야구가방(백팩)' },
    { id: 'shoes',       group: 'bag',   tile: '스파이크' }
  ];

  /* ── 3D gear PNG layers (1024×1536 RGBA, same coordinate system as avatar) ── */
  var GEAR_FILES = {
    tracksuit: 'tracksuit',
    pullover: 'pullover-hoodie', windbreaker: 'windbreaker', jacket: 'jacket', backpack: 'backpack',
    shoes: 'shoes', helmet: 'helmet', bat: 'bat', batglove: 'batting-gloves',
    leg: 'leg-guard', elbow: 'elbow-guard', sliding: 'sliding-mitt', glove: 'glove'
  };
  var FRONT_ONLY = { helmet: true, bat: true, batglove: true, leg: true, elbow: true, sliding: true, glove: true };
  /* v2.3.4: 손에 들던 배트·글러브 레이어를 아바타에서 완전 제외 — 쇼케이스(플로팅) 아이콘으로만 표시 */
  var NO_AVATAR_LAYER = { glove: true, bat: true };
  /* v2.3.4: 쇼룸 설명창에서 [착용]/[해제] 두 버튼이 나오는 14종 (나머지 9종은 [확인]만) */
  var WEARABLE_IDS = ['windbreaker', 'pullover', 'jacket', 'tracksuit_top', 'tracksuit_bottom',
    'backpack', 'shoes', 'helmet', 'batglove', 'leg', 'elbow', 'sliding', 'bat', 'glove'];
  var CONFIRM_ONLY_IDS = ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks', 'summer', 'neckwarmer', 'wintergloves'];
  var GEAR_NAMES = {
    tracksuit: '트레이닝',
    pullover: '풀오버', windbreaker: '바람막이', jacket: '야구잠바', backpack: '야구가방(백팩)',
    shoes: '스파이크', helmet: '타자 헬멧', bat: '알벳 배트', batglove: '배팅장갑',
    leg: '정강이 보호대', elbow: '팔꿈치 보호대', sliding: '슬라이딩 장갑', glove: '글러브(시합용)'
  };
  /* z-index: base 10 → face 15 → shoes 20 → tracksuit 29 → pullover 30 → windbreaker 32 → jacket 34 → number 35
     → chest patch 38 → backpack 40 → elbow/leg 45 → sliding 50 → helmet 55 → batting gloves 60
     → glove 70 → bat 80 → backpack badge 95 → admin custom 120 */
  var GEAR_Z = {
    shoes: 20, tracksuit: 29, pullover: 30, windbreaker: 32, jacket: 34, backpack: 40,
    elbow: 45, leg: 45, sliding: 50, helmet: 55, batglove: 60, glove: 70, bat: 80
  };
  var Z_BASE = 10, Z_FACE = 15, Z_NUM = 35, Z_PATCH = 38, Z_BADGE = 95, Z_CUSTOM = 120;

  /* ── 우리팀 LVUPBC 기본 포함 — 라이브 DB lvupbc_team_configs('our', 11종)와 일치 ── */
  var DEFAULT_OUR_ON = ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks',
    'tracksuit_top', 'tracksuit_bottom', 'helmet', 'bat', 'glove'];
  /* 유니폼 6종 (중간값 기준 안내용) */
  var UNIFORM6 = ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks'];

  /* ── 4 Teams (corridor left→right: a ← our → b → c) ──
     A/B/C: reference bundles — A = lowest, B = average (100% 기준선), C = highest.
     Each team's included set lives in runtime state (S.included) so the locker 7-tap ON / 8-tap OFF
     gesture can edit any of the 4 teams and everything recalculates live. */
  var TEAM_ORDER = ['a', 'our', 'b', 'c'];
  var TEAMS = {
    a: {
      id: 'a', order: 1, tier: 'LOW', label: 'A팀 (LOW)', sub: '취미반 수준',
      labelFull: 'A팀 (LOW) · 취미반 수준', tag: '취미반', chipSub: '취미반',
      desc: '핵심 장비만 담은 실속 구성', level: '취미반 수준', shortLabel: 'A팀', tabSub: '기본 시작', deltaLabel: 'A팀(취미)', barLabel: 'A팀 (취미반)',
      priceKey: 'low', defaultTop: 'none', stageOuter: null, stageExtra: [],
      color: '#475569', colorDark: '#334155', soft: '#e2e8f0', tint: '#f1f5f9', stroke: '#cbd5e1',
      patchFill: '#475569', patchStroke: '#e2e8f0', patchText: '#ffffff',
      included: ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks', 'glove', 'bat', 'shoes']
    },
    b: {
      id: 'b', order: 3, tier: 'MIDDLE', label: 'B팀 (MIDDLE)', sub: '정식시합 참가팀',
      labelFull: 'B팀 (MIDDLE) · 정식시합 참가팀', tag: '정식시합 참가팀', chipSub: '추천 균형',
      desc: '계절 대응과 타자 보호를 갖춘 균형 구성', level: '정식시합 참가팀', shortLabel: 'B팀', tabSub: '추천 균형', deltaLabel: 'B팀(시합)', barLabel: 'B팀 (시합팀)',
      priceKey: 'avg', defaultTop: 'windbreaker', stageOuter: 'pullover', stageExtra: ['helmet', 'elbow', 'leg', 'backpack'],
      color: '#059669', colorDark: '#047857', soft: '#d1fae5', tint: '#ecfdf5', stroke: '#a7f3d0',
      patchFill: '#059669', patchStroke: '#d1fae5', patchText: '#ffffff',
      /* B팀 기본 포함 20종 — 개인 장비 + 야구가방(백팩) + 스파이크 포함 (제외: jacket, neckwarmer, wintergloves) */
      included: ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks', 'summer', 'windbreaker', 'pullover',
                 'tracksuit_top', 'tracksuit_bottom', 'backpack', 'shoes', 'helmet', 'bat',
                 'batglove', 'leg', 'elbow', 'sliding', 'glove']
    },
    c: {
      id: 'c', order: 4, tier: 'HIGH', label: 'C팀 (HIGH)', sub: '전국 상위팀',
      labelFull: 'C팀 (HIGH) · 전국 상위팀', tag: '전국 상위팀', chipSub: '풀세팅',
      desc: '머리부터 발끝까지 갖춘 풀세팅', level: '전국 상위팀', shortLabel: 'C팀', tabSub: '풀세팅', deltaLabel: 'C팀(상위)', barLabel: 'C팀 (전국상위)',
      priceKey: 'high', defaultTop: 'jacket', stageOuter: 'jacket', stageExtra: ['helmet', 'elbow', 'leg', 'backpack'],
      color: '#1e3a5f', colorDark: '#0f2540', soft: '#f6e7c4', tint: '#fbf5e6', stroke: '#d4a13e',
      gold: '#d4a13e', goldBright: '#fcd366',
      patchFill: '#1e3a5f', patchStroke: '#d4a13e', patchText: '#fcd366',
      included: ITEMS.map(function (it) { return it.id; })
    },
    our: {
      id: 'our', order: 2, tier: 'OUR', label: '우리팀 LVUPBC', sub: '',
      labelFull: '우리팀 LVUPBC', tag: '자유 선택', shortLabel: '우리팀',
      desc: 'LVUPBC 기본 유니폼 + 우리가 고르는 장비', level: '',
      priceKey: 'avg', defaultTop: 'none',
      color: '#2563eb', colorDark: '#1d4ed8', soft: '#dbeafe', tint: '#eff6ff', stroke: '#bfdbfe',
      patchFill: '#2563eb', patchStroke: '#ffffff', patchText: '#ffffff',
      included: null   /* runtime S.included.our (default = DEFAULT_OUR_ON) */
    }
  };
  /* default reference totals: A = low sum, B = avg sum, C = high sum */
  ['a', 'b', 'c'].forEach(function (id) {
    var t = TEAMS[id];
    t.total = ITEMS.reduce(function (acc, it) { return acc + (t.included.indexOf(it.id) >= 0 ? it[t.priceKey] : 0); }, 0);
  });

  /* ── 3대 스탯 (v2.3.3) ──
     ① 안전 지표  = 보호 장비 7종 가중치만 합산 (helmet > elbow > leg > sliding > batglove > glove = bat)
     ② 팀 프라이드 = 팀 통일 장비 12종(유니폼 6 + 츄리닝 상·하의 + 바람막이 + 풀오버 + 야구잠바 + 야구가방(백팩))
     ③ 장비 채택도 = B팀(정식시합 참가팀) 기본 20종 = 100% 기준          */
  var SAFE_ITEMS = [
    { id: 'helmet',    w: 21, short: '머리·턱 보호' },
    { id: 'elbow',     w: 20, short: '팔꿈치 보호' },
    { id: 'leg',       w: 19, short: '정강이·발등 보호' },
    { id: 'sliding',   w: 18, short: '손·손목 보호' },
    { id: 'batglove',  w: 17, short: '손바닥 보호' },
    { id: 'glove',     w: 16, short: '포구·송구 보호' },
    { id: 'bat',       w: 16, short: '타격 그립 보호' }
  ];
  var SAFE_BASE = SAFE_ITEMS.reduce(function (a, s) { return a + s.w; }, 0);   /* 127 */
  var SAFE_WARN_PCT = 40;
  function safePoints(ids) {
    ids = ids || [];
    return SAFE_ITEMS.reduce(function (acc, s) { return acc + (ids.indexOf(s.id) >= 0 ? s.w : 0); }, 0);
  }
  function safePct(ids) {
    /* v2.3.5: 안전 지표 MAX 100% 캡 — 쇼룸 스탯바·비교분석표·모달 모두 100%를 넘지 않게 통일 */
    if (!SAFE_BASE) return 0;
    return Math.min(100, Math.round(safePoints(ids) / SAFE_BASE * 1000) / 10);
  }
  function safeGrade(pct) {
    if (pct >= 100) return { key: 'safe', label: 'SAFE' };
    if (pct >= SAFE_WARN_PCT) return { key: 'warn', label: '경고' };
    return { key: 'danger', label: '위험' };
  }

  var PRIDE_ITEMS = ['hat', 'top', 'pants', 'undershirt', 'belt', 'socks',
    'tracksuit_top', 'tracksuit_bottom', 'windbreaker', 'pullover', 'jacket', 'backpack'];
  function pridePts(ids) {
    ids = ids || [];
    return PRIDE_ITEMS.reduce(function (acc, id) { return acc + (ids.indexOf(id) >= 0 ? 1 : 0); }, 0);
  }
  function pridePct(ids) {
    return Math.round(pridePts(ids) / PRIDE_ITEMS.length * 1000) / 10;
  }

  /* B팀(정식시합 참가팀) 기본 20종 = 100% 기준 */
  var B_BASE = TEAMS.b.included.length;
  function adoptionPct(ids) {
    ids = ids || [];
    if (!B_BASE) return 0;
    return Math.round(ids.length / B_BASE * 1000) / 10;
  }

  /* v2.3까지 쓰던 전체 가중치 표 — 참고용으로만 남김 (화면 지표는 위 SAFE_ITEMS 기준) */
  var SAFETY_W = {
    helmet: 21, elbow: 20, leg: 19, sliding: 18, batglove: 17,
    glove: 16, bat: 16,
    pullover: 15, windbreaker: 15, jacket: 15, neckwarmer: 14, wintergloves: 14,
    summer: 13, tracksuit_top: 13, tracksuit_bottom: 13,
    hat: 13, top: 13, pants: 13, undershirt: 13, belt: 13, socks: 13,
    backpack: 12, shoes: 4
  };
  var SAFETY_BASE = SAFE_BASE;
  var SAFETY_WARN_PCT = SAFE_WARN_PCT;
  var safetyPoints = safePoints;
  var safetyPct = safePct;
  var safetyGrade = safeGrade;

  /* ── v2.6: 12/30 간담회 확정 공지 5줄 요약 (STEP 3-B) ──
     총무님 최종 공지를 그대로 요약한다. mainHTML/subHTML 은 코드 내 상수(신뢰 문자열)다. */
  var NOTICE_TAG = '12/30 간담회 확정 공지';
  var NOTICE_TITLE = '동계훈련 · 팀 운영 안내';
  var NOTICE_SUB = '총무님이 정리해 주신 최종 공지를 요약했습니다.';
  var NOTICE_ITEMS = [
    { key: 'schedule', color: '#0d9488', label: '동계훈련 일정', chip: '4주간',
      mainHTML: '1월 4일 ~ 1월 30일',
      subHTML: '월~토 주 6일 · 수·토 오전훈련 · 오전·오후 2~3시간' },
    { key: 'fee', color: '#2563eb', label: '훈련 비용', chip: '실비 수준',
      mainHTML: '기존 월회비 + <b>50만 원</b>',
      subHTML: '4주간 식대 · 간식비 · 보조코치님 코칭비 포함' },
    { key: 'gear', color: '#16a34a', label: '팀 공용 장비', chip: '추후 밴드 신청', chipGreen: true,
      mainHTML: '풀오버 · 팀 가방 <span class="nc-paren">(20만 원 이하)</span>',
      subHTML: '선수반 <b>필수</b> · 취미반 <b>선택</b> 구매' },
    { key: 'indoor', color: '#6366f1', label: '실내연습장', chip: '대청소 예정',
      mainHTML: '<b>1월 중순</b> 완공 예정',
      subHTML: '완공 전까지 기존 훈련장 이용 · 대청소 날짜는 추후 조율' },
    { key: 'benefit', color: '#d97706', label: '선수반 혜택', chip: '선수반',
      mainHTML: '전용 락커 설치 · 추가 개방',
      subHTML: '정규 훈련 외 실내야구장 추가 연습 운영' }
  ];
  var NOTICE_FOOT = '※ 세부 일정·문의는 총무님 공지 원문을 확인해 주세요.';
  /* 🔒 관리자 [남기는 글] 탭 · 전달 말씀 팝업 기본 문구 (v2.6: 확정 공지 반영) */
  var AGENDA_MEMO_TITLE = '전달 말씀 · 남기는 글';
  var AGENDA_MEMO_SUB = '학부모회 안내';
  var AGENDA_MEMO_HEADING = '학부모님께 드리는 안내';
  var AGENDA_MEMO_DEFAULT = '동계훈련은 1월 4일 ~ 1월 30일, 월~토 주 6일(수·토 오전훈련, 오전·오후 2~3시간) 진행됩니다.\n훈련 비용은 기존 월회비 + 50만 원이며 4주간 식대 · 간식비 · 보조코치님 코칭비가 포함됩니다.\n\n팀 공용 장비는 풀오버 · 팀 가방(20만 원 이하)이며 선수반 필수 · 취미반 선택 구매입니다.\n실내연습장은 1월 중순 완공 예정이고 대청소 날짜는 추후 조율합니다.\n선수반은 전용 락커 설치 · 추가 개방 혜택이 있습니다.\n\n궁금한 점은 총무님 공지 원문을 확인해 주세요^^';
  var AGENDA_MEMO_MAX = 600;

  /* ── v2.5: 3대 지표 정의 — 화면은 100점 만점 정수(점)로 통일 표시, 점수·품목은 app.js가 실시간 계산 ── */
  var METRICS = [
    { key: 'safety',   short: '안전 지표',   title: '🛡️ 안전 지표',   tag: '부상 예방',       desc: '경기 중 부상 위험을 예방하는 안전 점수입니다.' },
    { key: 'pride',    short: '팀 프라이드', title: '👑 팀 프라이드', tag: '유니폼 · 단체복', desc: '아이들이 한 팀이라는 소속감과 자긍심을 느끼게 하는 팀 이미지 점수입니다.' },
    { key: 'adoption', short: '장비 채택도', title: '📊 장비 채택도', tag: 'B팀 기준 100점',  desc: '정식 참가팀(B팀) 수준을 기준으로 한 야구팀 장비 준비 점수입니다.' }
  ];

  /* ── 상태 용어 ── */
  var STATUS = {
    now:     { label: '현재',        short: '현재' },
    personal:{ label: '개인 용품',   sub: '(개인 준비 장비)', short: '개인' },
    expect:  { label: '추후 필요 예상', short: '예상' },
    trial:   { label: '가상체험',     short: '가상체험' }
  };

  var COPY = {
    version: 'v2.6.1',
    priceNote: '시중 공개가(2026-12) 기준 참고값 · 브랜드·구매처에 따라 달라질 수 있어요.',
    facePrivacy: '아이 얼굴 사진은 이 기기에서만 처리되며 서버로 전송·저장되지 않아요.',
    clothingNote: '의류는 모두 주문제작 상품으로 재질·옵션에 따라 가격이 변동될 수 있습니다.',
    safetyNote: '안전 지표는 보호 장비 7종 가중치 기준 · 실제 경기 안전은 규정·착용 상태에 따라 다름',
    helperIphone: '아이폰 사용 부모님께서는 링크 복사 후 사파리로 이용 부탁드립니다.',
    helperKakao: '카카오톡 안에서는 일부 기능이 제한될 수 있어요. 외부 브라우저로 열어 주세요.'
  };

  var DEFAULTS = {
    view: 'front',
    step2Team: 'b',
    face: null,
    helperDismissed: false
  };

  function defaultOurSelected() {
    var m = {};
    ITEMS.forEach(function (it) { m[it.id] = DEFAULT_OUR_ON.indexOf(it.id) >= 0; });
    return m;
  }
  function emptyPreview() {
    var m = {};
    ITEMS.forEach(function (it) { m[it.id] = false; });
    return m;
  }
  function emptyActive() {
    var m = {};
    ITEMS.forEach(function (it) { m[it.id] = true; });
    return m;
  }
  function isDefaultOur(id) { return DEFAULT_OUR_ON.indexOf(id) >= 0; }
  function byId(id) {
    for (var i = 0; i < ITEMS.length; i++) if (ITEMS[i].id === id) return ITEMS[i];
    return null;
  }
  function itemsByCat(cat) {
    return ITEMS.filter(function (it) { return it.cat === cat; });
  }
  function catById(id) {
    for (var i = 0; i < CATS.length; i++) if (CATS[i].id === id) return CATS[i];
    return null;
  }
  function teamById(id) { return TEAMS[id] || null; }
  function fmt(n) { return Number(n).toLocaleString('ko-KR') + '원'; }
  function fmtShort(n) {
    n = Number(n) || 0;
    if (n >= 10000) {
      var man = Math.round(n / 1000) / 10;
      return (Math.round(man * 10) / 10).toFixed(man % 1 === 0 ? 0 : 1) + '만';
    }
    return n.toLocaleString('ko-KR') + '원';
  }
  function itemTotalFor(team, key) {
    return ITEMS.reduce(function (acc, it) {
      return acc + (team.included && team.included.indexOf(it.id) >= 0 ? it[key] : 0);
    }, 0);
  }

  return {
    CATS: CATS, TAGS: TAGS, ITEMS: ITEMS, TEAMS: TEAMS, TEAM_ORDER: TEAM_ORDER,
    GEAR_FILES: GEAR_FILES, FRONT_ONLY: FRONT_ONLY, NO_AVATAR_LAYER: NO_AVATAR_LAYER, GEAR_NAMES: GEAR_NAMES, GEAR_Z: GEAR_Z,
    WEARABLE_IDS: WEARABLE_IDS, CONFIRM_ONLY_IDS: CONFIRM_ONLY_IDS,
    Z_BASE: Z_BASE, Z_FACE: Z_FACE, Z_NUM: Z_NUM, Z_PATCH: Z_PATCH, Z_BADGE: Z_BADGE, Z_CUSTOM: Z_CUSTOM,
    DEFAULT_OUR_ON: DEFAULT_OUR_ON, UNIFORM6: UNIFORM6,
    SAFETY_W: SAFETY_W, SAFETY_BASE: SAFETY_BASE, SAFETY_WARN_PCT: SAFETY_WARN_PCT,
    SAFE_ITEMS: SAFE_ITEMS, SAFE_BASE: SAFE_BASE, SAFE_WARN_PCT: SAFE_WARN_PCT,
    PRIDE_ITEMS: PRIDE_ITEMS, B_BASE: B_BASE, METRICS: METRICS, STATUS: STATUS,
    safePoints: safePoints, safePct: safePct, safeGrade: safeGrade,
    pridePts: pridePts, pridePct: pridePct, adoptionPct: adoptionPct,
    safetyPoints: safetyPoints, safetyPct: safetyPct, safetyGrade: safetyGrade,
    NOTICE_TAG: NOTICE_TAG, NOTICE_TITLE: NOTICE_TITLE, NOTICE_SUB: NOTICE_SUB, NOTICE_ITEMS: NOTICE_ITEMS, NOTICE_FOOT: NOTICE_FOOT,
    AGENDA_MEMO_TITLE: AGENDA_MEMO_TITLE, AGENDA_MEMO_SUB: AGENDA_MEMO_SUB, AGENDA_MEMO_HEADING: AGENDA_MEMO_HEADING, AGENDA_MEMO_DEFAULT: AGENDA_MEMO_DEFAULT, AGENDA_MEMO_MAX: AGENDA_MEMO_MAX,
    FIT_GROUPS: FIT_GROUPS, FIT_ITEMS: FIT_ITEMS, CHIP_NAMES: CHIP_NAMES,
    COPY: COPY, DEFAULTS: DEFAULTS,
    byId: byId, itemsByCat: itemsByCat, catById: catById, teamById: teamById,
    fmt: fmt, fmtShort: fmtShort, itemTotalFor: itemTotalFor,
    defaultOurSelected: defaultOurSelected, emptyPreview: emptyPreview, emptyActive: emptyActive,
    isDefaultOur: isDefaultOur
  };
})();
