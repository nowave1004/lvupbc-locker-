# LVUPBC Game Locker Room v2.3.2

- 라이브: https://nowave1004.github.io/lvupbc-locker-/
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-3` (v2.3 작업 전 HEAD `ad7291a`) · `safe-20261223-v2-3-1` (v2.3.1 전 `3d04061`) · `safe-20261223-v2-3-2` (v2.3.2 전 `b374697`)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages` 두 줄로 반영합니다.
- 저장 키: `lvupbc_locker_v23`
- 캐시 무효화: `index.html`의 CSS/JS 태그에 `?v=20261223-v232` (v2.3.2)

## v2.3.2 핫픽스 (2026-12-23)

- **트레이닝 칩**: `의류 상의` 줄에 `풀오버 / 바람막이 / 야구잠바 / 트레이닝 / 유니폼` 5칩. `assets/gear/gear-tracksuit-front.png`·`gear-tracksuit-back.png`(1024×1536 RGBA)를 `GEAR_FILES.tracksuit = 'tracksuit'` · `GEAR_NAMES.tracksuit = '트레이닝'` · `GEAR_Z.tracksuit = 29`(풀오버 30 바로 아래, 스파이크 20 위)로 등록. 칩을 누르면 상·하의 일체형 트레이닝 레이어가 앞면·뒷면 모두 착용됩니다.
  - A팀은 `tracksuit_top/bottom`이 없어 칩이 보이지 않습니다(유니폼만). B·C팀은 기본 포함이라 칩이 보이고, 우리팀은 기본 포함(10종) 상태에서 바로 착용됩니다. 우리팀에서 7탭으로 `tracksuit_top/bottom`을 OFF하면 탭 시 두 품목이 쌍으로 `예시 착용`(`+@ +150,000원`)됩니다.
  - 360px에서 5칩이 한 줄에 들어가도록 `.outerbar` gap 4px·padding 0 8px, `.outerchip` 10.5px·padding 0 7px로 조정(칩 줄 내부 가로 스크롤 0, 락커 `#lkOuter` 포함).
  - B·C팀이 트레이닝을 착용하면 `TEAM B/C` 가슴 패치는 겹쳐 그리지 않습니다(트레이닝 레이어 위에는 패치 없음).
  - 슬라이딩 장갑이 함께 착용되면 모드와 관계없이 배팅장갑을 왼쪽 절반만 남깁니다(`clip-left`).
- **전체 모드 `computeWear()` 버그 수정**: `전체` 모드에서도 착용(worn) 중인 `elbow·leg·sliding·batglove·glove·bat·shoes·backpack` 레이어를 모두 아바타에 즉시 마운트합니다. 타자 헬멧은 우리팀에서 `예시 착용`으로 직접 켰을 때만 모자 대신 표시하고, A/B/C 기본 전체 모드는 모자를 유지합니다(헬멧 강제 없음).
- 검증: `work/lvupbc-tests/check_v232.py local` → **81 / 81 PASS** · `check_v232.py live` → **72 / 72 PASS**(정적 9항목은 로컬 전용) · v2.3.1 7탭 회귀(`check_v231.py` 태그만 v232로 치환) → **31 / 31 PASS**. 콘솔 에러 0 · 360px 가로 오버플로 0 · 5칩 줄 내부 스크롤 0.
- 라이브 스크린샷: `downloads/lvupbc-v2-3-2-tracksuit-360.png`, `downloads/lvupbc-v2-3-2-all-wear-360.png`

## v2.3 핵심 변경

### 1. 뒤로 가기 · 해시 히스토리
- 모든 레이어가 실제 해시 조각을 가진 `history.pushState`로 쌓입니다: `#lv-locker`, `#lv-vote`, `#lv-modal`, `#lv-admin`, `#lv-face`, `#lv-pin`.
- Android 하드웨어/하단 뒤로 가기(Chrome·삼성 인터넷·카카오톡 인앱)는 **가장 위 레이어 하나만** 닫습니다: 상세 모달 → 락커 유지 / 락커 → 쇼룸 유지 / 비교·투표 → 쇼룸 유지.
- `✕`·배경 탭으로 닫아도 `history.go(-n)`으로 히스토리와 동기화되어 불필요한 항목이 남지 않습니다.
- PIN → ADMIN처럼 같은 레이어를 다시 그리면 `history.replaceState`로 해시만 `#lv-pin` → `#lv-admin`으로 바꿉니다.

### 2. B팀 기본 포함 20종 확장 + `부상 예방체크` 기준선 동적 재보정
- B팀(MIDDLE · 정식시합 참가팀) 기본 포함: `hat, top, pants, undershirt, belt, socks, summer, windbreaker, pullover, tracksuit_top, tracksuit_bottom, backpack, shoes, helmet, bat, batglove, leg, elbow, sliding, glove` (20종 · 제외 `jacket, neckwarmer, wintergloves`).
- 기준선 `SAFETY_BASE = safetyPoints(B팀 기본 included)` = **290** (B팀 = 100% SAFE). 경고선 `SAFETY_WARN_PCT` = **42%**.
- 기본값: **A팀 39.3% 위험 · 우리팀 LVUPBC 46.9% 경고 · B팀 100% SAFE · C팀 114.8% VERY SAFE**.
- 가중치 우선순위는 그대로: helmet 21 > elbow 20 > leg 19 > sliding 18 > batglove 17 > glove 16 = bat 16 > 계절 보온 15/14 > 기본·기타 13/12 > shoes 4.

| 팀 | 기본 포함 | 합산 기준 | 기본 합계 | 부상 예방체크 |
|---|---|---|---:|---|
| **A팀 (LOW) · 취미반** | 9종 (유니폼 6종 + 글러브 + 알벳 + 스파이크) | 최저가(low) | **419,000원** | **39.3% · 위험** |
| **B팀 (MIDDLE) · 정식시합 참가팀** | 20종 (위 목록) | 평균(avg) | **1,628,500원** | **100% · SAFE** |
| **C팀 (HIGH) · 전국 상위팀** | 23종 ALL | 최고가(high) | **2,643,000원** | **114.8% · VERY SAFE** |
| **우리팀 LVUPBC** | 10종 (`hat, top, pants, undershirt, belt, socks, tracksuit_top, tracksuit_bottom, glove, bat`) | 평균(avg) | **839,000원** | **46.9% · 경고** |

### 3. 문구 정리
- 모든 UI 라벨을 **`부상 예방체크`** 로 통일했습니다.
- 팀별 합산 기준 helper 문구(최저가·중간가·최고가 합산 등)를 팀 헤더·복도 배지·락커 헤더·비교 카드에서 모두 제거했습니다. (팀 이름 · 부제 · 품목 수 · 금액만)
- 비교 카드 안내 문구는 단계 표현으로 끝납니다: `… · 취미반 수준` / `… · 정식시합 참가팀 수준` / `… · 전국 상위팀 수준`.
- 락커 · 쇼룸 안내: `적색 배경은 미포함 아이템 표기입니다.`
- 장문 미반영 안내 문구를 제거하고, 쇼룸 가격 바는 **`기본 839,000원`** 과 **`+@ +125,000원 = 964,000원`** delta만 표시합니다.

### 4. 락커(보기 전용) vs 쇼룸(우리팀만 예시 착용) 역할 분리
- **락커(4팀 모두)**: 일반 탭은 **상품 상세 모달(보기 전용)** 만 엽니다. 착용 토글 버튼·모달 토글 버튼 없음.
- **비밀 관리자 다중 탭(4팀 A/B/C/우리팀 모두 동작)**: 락커 아이템 타일을 350ms 이내 간격으로 연속 탭 → 마지막 탭 후 **600ms settle** 뒤 판정.
  - **7연속 탭 = 해당 팀 기본 적용 ON** (타일이 즉시 컬러 포함 스타일로 전환, 토스트 `기본 적용 ON · [품목]`)
  - **8연속 탭 = 기본 적용 OFF** (즉시 적색 흐림 스타일, 토스트 `기본 적용 OFF · [품목]`)
  - 그 외(1~6탭) = 상품 상세 모달.
  - 600ms settle 덕분에 8탭이 7탭 ON을 먼저 발동시키지 않습니다.
  - 4팀 `included` 배열 모두 `localStorage(lvupbc_locker_v23)`에 저장됩니다.
- **쇼룸 `전체` 탭**: 23종 아이콘 인디케이터 그리드를 표시(포함 = 컬러, 미포함 = 흐림/적색 배경).
  - A/B/C 비교팀: 미포함 아이콘 탭 → 상세 모달만 (예시 착용 불가).
  - **우리팀 LVUPBC**: 미포함 아이콘 탭 → 아바타에 **`예시 착용 ON/OFF`**. 가격 바 `기본 839,000원  +@ +125,000원 = 964,000원`.
  - 예시 착용 중인 품목이 락커 7탭으로 `기본 적용 ON`이 되면 `+@`에서 빠지고 기본 금액으로 자동 이동.
- 타자/수비 모드 사이드 쇼케이스는 모두 상세 모달을 엽니다(슬라이딩 카드의 착용 토글 예외 제거).

### 5. 100% 동적 재계산 (비교 · 투표 포함)
- 모든 팀 카드: `N종` · 합계 · `부상 예방체크 %`·등급 · 구성 설명 summary가 현재 `included`에서 실시간 계산됩니다.
- 우리팀 상단 카드: 합계, `현재 N종 ON`, `유니폼 6종 중간값 (N종)` / `선택 품목 (N종)` (UNIFORM6 = `hat, top, pants, undershirt, belt, socks`), `(※ 감·코치진의 개인 비용 지원으로 최상급품 제작)`, 동적 `구성` 목록.
- 투표 1안(`1안 · B팀 기준 풀옵션 구성`): **`B팀 included − 우리팀 included`** 집합 차이를 매번 실시간 계산 — 품목 목록·종 수·평균·low~high 범위 모두 하드코딩 0. (기본값: `야구가방(백팩)·스파이크·바람막이·풀오버·하계티·타자 헬멧·배팅장갑·정강이 보호대·팔꿈치 보호대·슬라이딩 장갑 10종` / 추가 예상 약 **789,500원** (503,000~1,072,000원))
- 투표 2안 = `pullover + backpack + jacket` → 약 453,000원 (339,000~569,000원) · 3안 = `pullover + backpack` (+ jack 선택) → 기본 약 253,000원 (189,000~319,000원), 잠바 선택 시 +약 200,000원 [150,000~250,000원] — data.js 가격표에서 실시간 계산.
- 4안 아래 문구·우리팀 사유 문구는 원문 그대로 유지.

## 파일 구성

```
index.html        인트로 · 스쿼드(99번 유망주) · 개인 쇼룸 · 전체 23종 그리드 · 부상 예방체크 상태창 · ?v=20261223-v23
css/style.css     팀 테마(--t-*) · 전체 23종 그리드(.allbar/.aitem) · 락커(.tile.inc/.tile.exc) · 모달 · 투표 · 얼굴 · ADMIN · helper bar
js/data.js        23품목·가격 · 4팀 기본 included(B 20종) · 부상 예방체크 가중치(BASE 290·WARN 42) · VOTE_TITLES · 문구
js/app.js         S.included(4팀) · 7/8탭 비밀 제스처 · 해시 히스토리 · 23종 그리드 · 동적 투표/비교 · 얼굴 · ADMIN · 카드 저장
assets/           avatar-front/back.png (1024×1536) · gear 19종 · icons 22종(512×512) · face-mask/guide · locker-room-blue/wood · favicon
```

## 검증

- 스크립트: `work/lvupbc-tests/run_checks_v23.py local` / `run_checks_v23.py live` (Playwright 360×800 + 1280×720)
- **로컬 180 / 180 PASS · 라이브 150 / 150 PASS** (기능 커밋 `3ddae58`, 복원점 `safe-20261223-v2-3` = `ad7291a`)
- 콘솔 에러 0 · 360/1280 가로 오버플로 0 · 금지어 저장소 전체 grep 0 · 구 문구('부상체크'·합산 helper·체험 착용·코랄) 코드/UI 0 · v2.2 잔재 0
- 핵심 증명:
  - 라이브 HTML의 CSS/JS 태그에 `?v=20261223-v23` 3곳 부착
  - 해시 히스토리: `#lv-locker` → `#lv-modal` (모달 뒤로가기 → 락커 유지) · 락커 뒤로가기 → 쇼룸 유지 · `#lv-vote` 뒤로가기 → 쇼룸 유지 · `#lv-pin` → `#lv-admin` 해시 교체 · `#lv-face` · ✕/배경 닫기 시 해시 제거
  - 우리팀 7연속 탭 → 야구가방(백팩) 기본 적용 ON: 토스트 `기본 적용 ON · 야구가방(백팩)`, 타일 컬러 전환, `기본 967,000원` · 11종 · 부상 예방체크 51% 경고, 1안 차이 9종 · 661,500원(414,000~903,000원), localStorage 저장
  - 8연속 탭 → 기본 적용 OFF: 토스트 `기본 적용 OFF · 야구가방(백팩)`, 적색 흐림 타일, `기본 839,000원` · 46.9% 경고 복귀 (7탭 ON 오발동 없음)
  - A/B/C 팀도 7/8탭 동작: A 풀오버 ON 519,000원 44.5% 경고 / B 헬멧 OFF 1,559,500원 92.8% 경고 / C 야구잠바 OFF 2,393,000원 109.7% VERY SAFE 후 복구
  - 예시 착용 중 품목을 7탭 ON → `+@`에서 빠지고 `기본 964,000원` · 11종으로 이동
  - A/B/C 미포함 아이콘 탭 → 상세 모달만(예시 착용 불가) · 우리팀 미포함 탭 → 예시 착용 ON/OFF (`+@ +125,000원 = 964,000원`, 360px 한 줄/줄바꿈 깨짐 없음)
  - 슬라이딩 쇼케이스 카드 → 상세 모달 (`data-toggle-slide` 제거)
  - 비교 카드 안내 문구 `… · 취미반 수준` / `… · 정식시합 참가팀 수준` / `… · 전국 상위팀 수준` · 락커 안내 `적색 배경은 미포함 아이템 표기입니다.`
- 라이브 스크린샷: `downloads/lvupbc-v2-3-our-360.png`, `lvupbc-v2-3-our-preview-360.png`, `lvupbc-v2-3-team-b-360.png`, `lvupbc-v2-3-locker-360.png`, `lvupbc-v2-3-vote-360.png`

로컬 보조 스크린샷: `work/lvupbc-tests/v23shots/local-*.png` (desktop 1280×720 포함)

## 한계

- 모든 데이터(팀별 `included`, 예시 착용, 얼굴·업로드 이미지·투표·의견·PIN)는 이 기기의 `localStorage(lvupbc_locker_v23)`에만 저장됩니다(실시간 공유는 다음 단계).
- 우리팀 `예시 착용`은 아바타와 `+@` 금액 미리보기에만 반영되며 `기본 금액`·`부상 예방체크`는 `기본 적용` 품목만으로 계산합니다.
- 7/8탭 비밀 제스처는 사용자 안내 문구 없이 동작하는 관리자용 기능입니다(PIN 잠금 없음).
