# LVUPBC Game Locker Room v2.4.3 — [P0 핫픽스] `style.css` 헤더 주석 조기 종료 토큰 제거 → `:root` 색상 변수 복구

- 라이브: https://nowave1004.github.io/lvupbc-locker-/ · 캐시 무효화 `?v=20261223-v243`
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-4-3` (v2.4.3 작업 전 HEAD `fa4f196` — v2.4.2 README 커밋, origin에 태그 푸시 완료)
- 기능 커밋: `ded6a79` (v2.4.3)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지(sessionStorage): `lvupbc_v24_screen` · STEP 2 열람 상태(탭 전용, sessionStorage): `lvupbc_v241_seen` · 관리자 PIN(탭 전용, sessionStorage): `lvupbc_admin_pin_session`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#entry` `#step4` (모달 `#lv-item` `#lv-face` `#lv-pin` `#lv-admin`)

## v2.4.3 변경 사항 (P0 핫픽스 · 단일 주제: 색상 변수 `:root` 복구)

### 원인
- `css/style.css` 2번째 줄 끝에 `*/`가 잘못 닫혀 있어, 3~5번째 줄과 바로 뒤 `:root { --blue: #2563eb; ... }` 블록 전체가 CSS 파싱 오류로 무시되었습니다.
- 그 결과 `var(--blue)` / `var(--blue-d)` / `var(--navy)`를 쓰는 요소(인트로 `.intro-badge`·`.intro-cta`, STEP 4 `.dtab.on`·`.ftile.on` 등)의 색상이 사라졌습니다(사용자 실기기 캡처 `1000027807`, `1000027809`).

### 수정 (1글자 수준 최소 변경)
1. **`css/style.css` 2번째 줄 끝의 조기 종료 `*/` 제거** — 헤더 주석 블록이 5번째 줄 끝에서만 1번 닫히도록 수정(주석 텍스트도 `*/` 토큰이 다시 들어가지 않게 "조기 종료 토큰 제거"로 표기).
2. **버전·캐시**: `index.html` `?v=20261223-v243` ×3(meta description `v2.4.3` 포함) · `COPY.version 'v2.4.3'` · 인트로 footer `v2.4.3 · 얼굴 사진은 이 기기에서만 처리돼요` · `js/app.js`·`js/data.js`·`css/style.css` 헤더 버전.
3. 그 외 CSS/JS 동작 변경 0 — v2.4.2 기능·레이아웃 그대로.

### 실측 (Playwright DPR 2 · 360×800 / 412×915 · 로컬·라이브 동일)
| 항목 | 값 (360 / 412 공통) |
|---|---|
| `getComputedStyle(html).getPropertyValue('--blue')` | `#2563eb` |
| `--blue-d` · `--navy` | `#1d4ed8` · `#12306e` |
| `.intro-badge` backgroundColor | `rgb(37, 99, 235)` · 글자 `rgb(255, 255, 255)` |
| `.intro-cta` backgroundImage | `linear-gradient(rgb(37, 99, 235) 0%, rgb(29, 78, 216) 100%)` |
| STEP 4 `.dtab.on` backgroundColor (4탭 중 1 활성) | `rgb(37, 99, 235)` |
| STEP 4 `.ftile.on` borderColor (11타일 중 1 착용) | `rgb(37, 99, 235)` · `.ftile.on .fname` color `rgb(29, 78, 216)` |

- STEP 1 / STEP 2 A·B·C 크기·위치 고정 유지(≤ 2px):
  - 360: stage `209×313`, top `170.14`(STEP 1) / `170.22`(A·B·C) · left `75.5` · .stagebox top `134.22` · .bcard `272.95` / `272.78` · chips `97.5`
  - 412: stage `285×428`, top `170.14` / `170.22` · left `63.5` · .stagebox top `134.22` · .bcard `272.95` / `272.78` · chips `97.5`
- CSS 주석 균형 스캔: 중첩·잔여 토큰 0 · 첫 `*/`는 5번째 줄 1곳.

### 검증 결과 (v2.4.3 · 기능 커밋 `ded6a79`)
- 스크립트: `work/lvupbc-tests/check_v243.py local` / `check_v243.py live`
- **로컬 83 / 83 PASS · 라이브 86 / 86 PASS** (콘솔 오류 0 · 페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0)
- 스모크 회귀: 인트로 → STEP 1 → 2 → 3 → 안건 → 입장 → STEP 4 · 풀오버 토글 · 뒤로가기 체인 · 🔒 관리자(PIN 1234 → 4탭·23종 체크박스 → 닫기, 저장 호출 0) 유지 확인.
- 라이브 서빙: `index.html` · `css/style.css?v=20261223-v243` · `js/data.js?v=20261223-v243` · `js/app.js?v=20261223-v243` HTTP 200 · `?v=20261223-v243` ×3 · 라이브 CSS 첫 `*/` = 5번째 줄.
- 라이브 DB: `GET lvupbc_team_configs` 200 읽기만(`our` 11종 · `b` 20종) · RPC 저장 호출 0건 = **라이브 DB 쓰기 0건**.
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-4-3-live-intro-360.png`
  - `lvupbc-v2-4-3-live-step4-360.png`
- 로그: `work/lvupbc-tests/v243_local.log` · `v243_live.log` · 보조 스크린샷 `work/lvupbc-tests/v243shots/`

---


---

# (이전) LVUPBC Game Locker Room v2.4.1 — 인트로 복원 + STEP 2 열람 유도/착장 구분 + STEP 3 팀 수준 라벨

- 복원점 태그: `safe-20261223-v2-4-1` (v2.4.1 작업 전 HEAD `021f8c0` — v2.4 README 커밋) · 기능 커밋: `1d786a5` · 캐시 무효화 `?v=20261223-v241`

## v2.4.1 변경 사항 (v2.4 위에 5건)

### 1. 첫 대문(인트로) 복원 — `#intro` → `[라커룸 들어가기]` → STEP 1
- 첫 접속(`/` 또는 `#intro`)은 **인트로 화면**: 깔끔한 전신 LVUPBC 3D 아바타(`avatar-front.png`) + 파란 라커룸 배경 위 하단 글래스 카드
  (`LVUPBC · 웅상 레벨업 BC` 배지 · `우리 팀 라커룸` · `유니폼 입혀 보고 · 장비 비교하고 / 학부모 의견까지 한 곳에서` · **`[라커룸 들어가기]`** · `v2.4.1 · 얼굴 사진은 이 기기에서만 처리돼요`).
- 우상단 `🔒` 단일 관리자 버튼과 조용한 푸터 `우리 동네 알짜 정보 · 나·루터(나루TR) ↗`는 인트로에도 유지(퀘스트 바는 숨김 · 배경 선택/중복 문구 없음).
- `[라커룸 들어가기]` 탭 → `STEP 1 / 4 · 우리팀 확인하기`. 해시 `#intro → #step1 → #step2 → #step3 → #agenda → #entry → #step4`와 뒤로/앞으로 가기(`popstate`)가 인트로까지 이어집니다.
- v2.4.1부터 페이지를 새로 열면 인트로부터 시작합니다(단, `#step2` 등 해시로 새로고침하면 그 단계 유지).

### 2. STEP 2 `타팀 구경하기` 3팀 다 보기 유도
- 상단 3탭 부제를 긍정·중립 라벨로 통일: `A팀 (LOW)` **기본 시작** / `B팀 (MIDDLE)` **추천 균형** / `C팀 (HIGH)` **풀세팅** (하단 카드 제목의 수준 표기 `취미반 수준` · `정식시합 참가팀` · `전국 상위팀`은 그대로).
- 열람 상태 `seenTeams`(메모리 `Set` + `sessionStorage 'lvupbc_v241_seen'` — 새로 열면 초기화): STEP 2 진입 시 현재 보이는 팀을 자동 열람 처리.
  - 퀘스트 바 우측 **`구경 완료 N / 3`** 배지(초록 pill) · 탭 우상단 미열람 **`안 봄`**(빨강) / 열람 **`✓`**(흰 바탕+초록).
  - 하단 메인 버튼 자동 전환: 미열람 팀이 남으면 **`다음 · {팀} ({라벨}) 보기 ›`**(예: `다음 · C팀 (풀세팅) 보기 ›`) → 탭 시 그 팀으로 이동, 3팀 모두 보면 **`다음 · 비교 분석 ›`** → STEP 3.
  - 강제 잠금 아님 — 상단 `3 비교·안건` 셀이나 `바로 보기 ›`로 언제든 자유 이동.

### 3. STEP 2 아바타 좌·우 `‹` / `›` 원형 화살표
- STEP 2 무대 좌·우 가장자리·수직 가운데에 반투명 원형 버튼(38×38px · `‹`/`›`) — `A ↔ B ↔ C` 순환(탭 시 팀 색·아바타·패치·칩·배지·CTA 즉시 갱신). `🔒` 관리자 창에는 없음.
- 360×800 · 412×915에서 아바타 무대(팔 포함)·`글러브`/`알벳 배트` 플로팅 카드·`앞 / 뒤`·`우리팀 대비 ±%` 알약과 겹침 0.

### 4. STEP 2 타팀 아바타 착장 구분 (포함 품목·가격·지표 수치는 불변, 표시 레이어만 팀별 우선순위)
- **A팀 (LOW · 기본 시작)**: 기본 유니폼만 + `TEAM A` 패치.
- **B팀 (MIDDLE · 추천 균형)**: **풀오버** + **야구가방(백팩)** + **헬멧** + **팔꿈치 보호대** + **정강이 보호대** + `TEAM B` 패치 (바람막이 X).
- **C팀 (HIGH · 풀세팅)**: **야구잠바** + **야구가방(백팩)** + **헬멧** + **팔꿈치·정강이 보호대** + `TEAM C` 패치.
- 앞면 z순서 기존 정합 유지(겉옷 30/34 < 패치 38 < 야구가방 40 < 팔꿈치·정강이 45 < 헬멧 55). 뒷면 전환 시에는 뒷면 지원 레이어만(겉옷 back + 야구가방 back · 헬멧/보호대/패치 없음).
- `data.js` 각 팀 `stageOuter`/`stageExtra` + `app.js teamStageWear(tid)` — 관리자 창에서 해당 품목을 끄면 그 레이어는 빠집니다.

### 5. STEP 3 비교 분석 — 팀 수준 라벨 추가
- 골드 `MY TEAM · 우리팀 LVUPBC` 카드 델타 3칩: **`A팀(취미) 대비 +10% ▲`** / **`B팀(시합) 대비 -45% ▼`** / **`C팀(상위) 대비 -60% ▼`** (360px 1줄 · 칩 넘침 0).
- `4팀 3대 지표 비교` 막대 좌측 라벨: `우리팀` / **`A팀 (취미반)`** / **`B팀 (시합팀)`** / **`C팀 (전국상위)`** — 좌측 라벨 열 `82px`(기존 40px)로 확장, 12줄 모두 1줄 유지·막대 너비 176px(360px) 확보.

## v2.4 확정 흐름 — 4단계 퀘스트 (단일 흐름)

기존의 중복 하단 3탭(`전체/타자/수비`) + `[🚪 락커]` 4탭, `0개` 빈 탭, 숨겨진 7탭/5탭 관리자 입구, `내 아이의 야구용품 락커`(MY KID) 화면은 모두 제거하고 아래 하나의 흐름으로 재구성했습니다.
브라우저 뒤로 가기(`#hash` + `popstate`)가 모든 단계와 모달에서 자연스럽게 이전 상태로 이동합니다(새로고침 시 `#step4` 등 현재 hash 유지 — 카메라 복귀 후에도 같은 화면).

### 공통 상단 바 · 퀘스트 진행 바
- 좌측 팀 컬러 점 + 현재 단계 pill (`LVUPBC · 우리팀 라커룸` 등) / 우측 `[바로 보기 ›]`(피팅룸 빠른 점프, STEP 4는 `[‹ 비교]`) + **`🔒` 단일 관리자 버튼**(34px 원형 · 딥네이비 + 골드 테두리).
- 4칸 진행 바: `1 우리팀` · `2 타팀` · `3 비교·안건` · `4 입혀보기` — 완료 단계 `✓`, 현재 단계 강조, 진행 바 셀 탭으로 이동 가능(STEP 4는 `★ 입장` → `★ 입혀보기`).
- 조용한 하단 푸터 `우리 동네 알짜 정보 · 나·루터(나루TR) ↗` → `https://narouter.kr/portfolio/` (모든 단계 유지).

### STEP 1 / 4 · 우리팀 확인하기 (보기 전용)
- 배경 `assets/locker-room-blue.png` · 전신 아바타 `assets/avatar-front.png` / `avatar-back.png` (머리~발끝 잘림 0%).
- 알약 `현재 우리팀 기본 구성` · 우측 위 `앞 / 뒤` 회전 토글 · 좌/우 하단 플로팅 카드 `글러브`(glove-showcase.png) · `알벳 배트`(icon-bat.png) → 탭 시 상세 모달.
- 하단 카드: `우리팀 LVUPBC` + `총 11종 (현재 8 · 개인 3)` pill(라이브 DB 실시간) · 보유 품목 칩(현재 8 파랑 + 개인 3 틸) · 3대 지표 미니 카드(`안전 지표 41.7%` · `팀 프라이드 66.7%` · `장비 채택도 55%`) · 메인 CTA `다음 · 타팀 구경하기 ›`.

### STEP 2 / 4 · 타팀 구경하기 (보기 전용 · A/B/C 탭)
- 3탭 스위처: `A팀 (LOW)` 취미반 수준(슬레이트) / `B팀 (MIDDLE)` 정식시합 참가팀(에메랄드 민트) / `C팀 (HIGH)` 전국 상위팀(딥네이비+골드). 탭 전환 시 배경 틴트·테두리·칩·버튼·플로팅 카드가 즉시 팀 고유색으로 전환.
- 아바타 위 좌측 알약 `우리팀 대비 ±N%` (장비 채택도 실시간 상대 비교: A −10% · B +45% · C +60%).
- 아바타: 해당 팀 활성 겉옷(우선순위 `pullover` → `windbreaker` → `jacket`) 레이어 + 가슴 `TEAM A` / `TEAM B` / `TEAM C` 패치(기존 좌표 정합 그대로).
- 하단 카드: 제목·`총 N종 (현재 N · 개인 N)` **각 1줄 유지(줄바꿈·말줄임 0건 — 360/412 확인)** + 실시간 칩 목록 + 3대 지표 + `[‹ 이전]` + `[다음 · 비교 분석 ›]`.

### STEP 3 / 4 · 4팀 비교 분석
- 골드 hero(`MY TEAM`): `우리팀 LVUPBC` + `현재 8 · 개인 3` + `장비 채택도 기준 상대 비교 (실시간)` + 델타 3칩 (`A팀 대비 +10% ▲` 초록 / `B팀 대비 -45% ▼` 코랄 / `C팀 대비 -60% ▼`, 동일은 회색).
- `4팀 3대 지표 비교`(`안전 지표 상한 100%`): `안전 지표`(부상 예방 가중치) · `팀 프라이드`(유니폼·단체복) · `장비 채택도`(B팀 기준) — 우리팀 로열블루 / A 슬레이트 / B 에메랄드 / C 딥네이비 막대그래프.
- 조용한 안내 박스: `새 단체 장비 의견을 듣습니다` / `실제 투표는 카톡방 무기명(노출X)으로 진행됩니다.` (중복 버튼 없음) + CTA `[‹ 이전]` `[안건 시안 확인하기 ›]`.

### STEP 3-B · 안건 시안 확인 (큰 금액 → 작은 금액 순서 고정)
- 제목 `새 단체 장비 안건 (시안 미리보기)` / `실제 투표는 카톡방 무기명(노출X)으로 진행됩니다.`
- **1안 · 일괄 구비** `B팀 기준 부족 장비 일괄 구비` — 라이브 DB 차집합(B팀 − 우리팀) 실시간: 현재 **9종 · 예상 합계 720,500원 (464,000~983,000원)** (B팀 대비 차액 9종).
- **2안 · 동계 풀세트** `풀오버 + 야구가방(백팩) + 야구잠바` — 약 34만~57만원.
- **3안 · 보온+이동** `동계 풀오버 + 야구가방(백팩)` — 약 19만~32만원.
- **4안 · 부담 최소** `야구가방(백팩) 단독 우선 진행` — 약 9만~17만원.
- 하단 안내 `팀 여건에 맞춰 일괄 또는 순차 구비로 협의 진행합니다.` + CTA `[‹ 이전]` `[다음 · 자유 피팅 쇼룸 ›]`.
- 명칭은 앱 전체에서 **`야구가방(백팩)`**으로 일괄 통일(단독 `백팩` 혼용 0건).

### STEP 4 입장 전 화면 (초심플)
- 공통 상단 바(`STEP 4 / 4 자유 피팅 쇼룸` · `★ 입장`) + 전신 LVUPBC 3D 아바타 + 하단 흰 카드 `우리 아이에게 야구 장비를 직접 입혀 보세요!` + `[‹ 이전]` + `[피팅룸 입장하기 ›]` + 조용한 푸터. (안심 박스·3칩·배지·MY KID·긴 개인정보 문구 0건)

### STEP 4 / 4 · 자유 피팅 쇼룸 (무기한 자유 체험)
- 상단 바 `LVUPBC · 자유 피팅 쇼룸` + `[‹ 비교]` + `🔒` · 무대 우상단 `앞 / 뒤`.
- 무대: 전신 아바타 + 장착 3D 레이어(기존 좌표 정합 그대로: pullover-hoodie / windbreaker / jacket / tracksuit / helmet / elbow-guard / leg-guard / sliding-mitt / backpack / shoes / batting-gloves) — 겉옷 4종(풀오버·바람막이·야구잠바·트레이닝)은 1종 배타, 헬멧은 모자 위 z55.
- 무대 하단: `[내 아이 얼굴 끼우기]`(기존 얼굴 스튜디오 · 로컬 localStorage 전용 · 서버 업로드 없음 · `min="0.25"` 축소 · 카메라 복귀 시 hash 유지) + `[초기화]`.
- 도크: 4탭 `전체`(11종) / `의류`(4종) / `보호대`(5종) / `가방·소품`(2종) — **빈 탭 0** · 4열 × 2줄 큰 아이콘 그리드(3번째 줄은 도크 안 스크롤) ·
  타일 1탭 = 착용/해제 토글(파랑 테두리 ON) · 길게 누르기(550ms) 또는 우상단 `ⓘ` = 가격·추천 계절·특성·용도·부상 예방 상세 모달(`확인` 버튼).

## 단일 `🔒` 관리자 창 + 단일 원본 실시간 재계산
- 우상단 `🔒` 1개(기존 히든 7탭/5탭·중복 입구 전부 제거) → PIN 입력(4자리 이상 · `sessionStorage`에만 보관) → 관리자 창:
  - 팀 탭 `[우리팀]` `[A팀]` `[B팀]` `[C팀]` · 23종 전체 체크박스(분류 표시 · `야구가방(백팩)` 통일) · 하단 `[서버 저장]`.
  - `[서버 저장]` → `POST /rest/v1/rpc/lvupbc_save_team` → 성공 시 로컬 상태 즉시 갱신 + 토스트 **`저장 완료! 모든 화면에 반영됐어요.`** → STEP 1/2 칩·아바타, STEP 3 델타·막대, 안건 1안 부족 종수·합계가 같은 함수들로 즉시 재계산.
  - 오류 처리: `bad_pin`(남은 횟수) · `locked`(5분) · `not_configured` · 404 · 네트워크.
- **RPC 이름 참고(중요)**: 브리프에 적힌 `lvupbc_save_team_config(p_pin, p_team_id, p_active_ids)` 는 라이브 DB·`documents/lvupbc-setup.sql`에 없는 함수입니다(실제 설치된 함수는 `lvupbc_save_team(p_pin, p_team_id, p_included jsonb, p_active jsonb)` — v2.3.4부터 사용). DB 스키마 변경 없이 기존 `lvupbc_save_team`을 호출하도록 연결했고, 브리프의 `p_active_ids` 역할은 `p_included`(팀별 ON 품목 id 배열)로 매핑했습니다. `our` 저장 시에만 `p_active`(23종 모두 true object)를 함께 보냅니다.
- **단일 원본**: 앱 로드 시 `GET /rest/v1/lvupbc_team_configs?select=team_id,included,active`(읽기 공개) → 응답 200이면 `S.included`에 반영(localStorage 캐시), 404/오프라인은 `data.js` 기본값 폴백(콘솔 소음 0 — Blob Worker 요청). 우리팀 기본값은 라이브 DB `('our', 11종)` = `hat, top, pants, undershirt, belt, socks, tracksuit_top, tracksuit_bottom, helmet, bat, glove` 와 일치.

## 검증 (v2.4 · 기능 커밋 `8e616e0`)
- 스크립트: `work/lvupbc-tests/check_v24.py local` / `check_v24.py live` (Playwright 360×800·DPR 2 + 412×915·DPR 2 · 콘솔/페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0)
- **로컬 155 / 155 PASS · 라이브 154 / 154 PASS**
- 로컬 확인 항목: 정적 검사(?v 태그·금지어 0 `준성/홍성무/코치님/을(를)`·`백팩` 단독 0·keep-all·구 흐름/히든 입구 제거·단일 🔒·RPC 상수) / STEP 1·2(A·B·C)·3·안건·입장·STEP 4(도크 4탭 11/4/5/2 · 토글 · z순서 · ⓘ 모달 · 초기화 · 얼굴 스튜디오 파일 주입→적용→새로고침 유지) / 뒤로가기 체인(step4→entry→agenda→step3→step2→step1) · 진행 바 셀 이동 · 바로 보기 › 점프 / 관리자 흐름(PIN 거부·4팀 탭·23종·B 하계티 OFF 저장 payload·우리팀 backpack ON 저장 payload p_active 23종·토스트·실시간 재계산) / 412×915 전 화면.
- Supabase mock: GET(로컬) · POST `rpc/lvupbc_save_team`(로컬/라이브 모두 route mock)만 사용 — **라이브 DB 쓰기 0건**. `lvupbc_save_team_config` 호출 0건.
- 라이브 DB 읽기 전용 확인: `GET lvupbc_team_configs` → **200 · rows `[('our', 11)]`** (a/b/c 행은 없어 `data.js` 기본값 사용: A 9종 · B 20종 · C 23종).
- 라이브 서빙 확인: `index.html` `?v=20261223-v24` HTTP 200 · `css/style.css?v=20261223-v24` 200 · `js/app.js?v=20261223-v24` 200.
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-4-live-step1-360.png`
  - `lvupbc-v2-4-live-step2b-360.png`
  - `lvupbc-v2-4-live-step3-360.png`
  - `lvupbc-v2-4-live-agenda-360.png`
  - `lvupbc-v2-4-live-entry-360.png`
  - `lvupbc-v2-4-live-step4-360.png`
- 로그: `work/lvupbc-tests/v24_local.log` · `v24_live.log` · 로컬 보조 스크린샷 `work/lvupbc-tests/v24shots/`

## 파일 구성

```
index.html        공통 셸(#topbar · #quest · #view · .naurutr-foot) · #modalRoot · ?v=20261223-v24
css/style.css     tone-our/a/b/c 팀 테마 · 상단바·퀘스트 · 스테이지/레이어 · STEP1~4 카드·비교표·안건·도크 · 모달(상세·얼굴·PIN·관리자) · keep-all
js/data.js        23품목·가격·chip 이름 · 4팀 기본 included · 3대 지표(safePct 100% 캡) · AGENDA 4안 · FIT_GROUPS/FIT_ITEMS(도크 4탭) · COPY/DEFAULTS
js/app.js         4단계 해시 라우팅(popstate) · 단일 원본 계산(includedOf/subRange/agendaData) · stageHTML·chestPatchSVG · STEP1~4 렌더 · 자유 피팅 토글 · ⓘ 상세 · 얼굴 스튜디오 · 단일 🔒 관리자(PIN→팀탭→체크→lvupbc_save_team) · Supabase Worker 동기화
assets/           avatar-front/back.png · avatar-front-v3.png · glove-showcase.png · gear 19종 · icons 22종 · face-mask/soft/guide · locker-room-blue · favicon
```

## 검증 (v2.4.1 · 기능 커밋 `1d786a5`)
- 스크립트: `work/lvupbc-tests/check_v241.py local` / `check_v241.py live` (Playwright 360×800·DPR 2 + 412×915·DPR 2 · 콘솔/페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0)
- 결과: **로컬 222 / 222 PASS · 라이브 221/221 PASS**
- 로컬 확인 항목: 정적 검사(`?v=20261223-v241` ×3 · 금지어 0 `준성/홍성무/코치님/을(를)/아쉬워요` · `야구가방(백팩)` 통일 · keep-all · 단일 🔒 · Supabase 상수 · 인트로/탭부제/열람상태/화살표/팀수준 라벨 코드) / 인트로(문구·CTA·🔒·푸터 비겹침·아바타 잘림 0·overflow 0) → `[라커룸 들어가기]` → STEP 1 → STEP 2(진입 자동 열람 1/3 · 탭 `안 봄`/`✓` · 퀘스트 `구경 완료 N / 3` · CTA 자동 `다음 · C팀 (풀세팅) 보기 ›` → `다음 · A팀 (기본 시작) 보기 ›` → `다음 · 비교 분석 ›` · `‹/›` 순환 및 겹침 0 · A/B/C 착장/z순서/뒤집기) → STEP 3(델타 3칩 팀 수준 · 막대 라벨 팀 수준 · 1줄·막대 너비) → 안건 시안 → 초심플 입장 → STEP 4(도크·토글·ⓘ·얼굴) → 새로고침 유지 → 뒤로가기 step4→entry→agenda→step3→step2→step1→intro → 앞으로 가기 → 진행바 셀 이동 / 관리자 흐름(PIN·4팀 탭·23종·B 하계티 OFF 저장·우리팀 backpack ON 저장·실시간 재계산) / 412×915 전 화면 / 새 세션 열람 상태 초기화(1/3).
- Supabase mock: GET(로컬) · POST `rpc/lvupbc_save_team`(로컬/라이브 route mock)만 사용 — **라이브 DB 쓰기 0건**.
- 라이브 DB 읽기 전용 확인: `GET lvupbc_team_configs` → 200 · `our` 11종.
- 라이브 서빙 확인: `index.html` · `css/style.css?v=20261223-v241` · `js/data.js?v=20261223-v241` · `js/app.js?v=20261223-v241` HTTP 200.
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-4-1-live-intro-360.png` (첫 대문)
  - `lvupbc-v2-4-1-live-step2-nudge-360.png` (B팀 착장 + 2/3 열람 유도)
  - `lvupbc-v2-4-1-live-step2c-360.png` (C팀 풀세팅 착장)
  - `lvupbc-v2-4-1-live-step3-360.png` (STEP 3 팀 수준 라벨)
- 로그: `work/lvupbc-tests/v241_local.log` · `v241_live.log` · 로컬 보조 스크린샷 `work/lvupbc-tests/v241shots/`
