# LVUPBC Game Locker Room v2.3.7

- 라이브: https://nowave1004.github.io/lvupbc-locker-/
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-3-7` (v2.3.7 작업 전 HEAD `93cf604` — v2.3.6 README 커밋)
- 기능 커밋: `860b9a4` (v2.3.7)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_locker_v23` · 화면 유지(sessionStorage): `lvupbc_screen` · 관리자 PIN(탭 전용, sessionStorage): `lvupbc_admin_pin_session`
- 캐시 무효화: `index.html`의 CSS/JS 태그에 `?v=20261223-v237` (v2.3.7)

## v2.3.7 핵심 변경 6+α

### 1. 4팀 Supabase 서버 저장 (`🔒 → 4. ☁️ 서버 저장`)
- ADMIN 4번 섹션에 두 버튼: **`☁️ 현재 팀(팀명) 서버 저장`** + **`☁️ 4팀 모두 서버 저장`**.
- 4팀 모두 = `a → b → c → our` 순차 `POST /rest/v1/rpc/lvupbc_save_team` (팀별 `p_included`, `our`만 `p_active` 23종 object).
- PIN 모달·세션 토큰(`lvupbc_admin_pin_session`) 하나를 재사용. 히든 수정 모드 배너의 인라인 **`☁️ 서버 저장`** 도 현재 열린 팀(`a`/`b`/`c`/`our`)의 `data-sb-save` 로 동작.
- 중간 팀 실패 시 그 팀에서 중단 + 인라인 오류, PIN 오류·잠금·404·미설정 메시지 기존 유지. **라이브 DB 쓰기 테스트 0건** (Playwright route mock만 사용 · 라이브는 GET 200 읽기만 확인).

### 2. 락커 `현재` 타일·배지 팀별 고유색
- `our` 로열 블루 `#2563EB` · `a` 슬레이트 `#475569`/`#334155` · `b` 에메랄드 민트 `#059669`/`#047857` · `c` 딥네이비 `#1E3A5F` 테두리 + 골드 `#D4A13E` 내부 강조·골드 글자.
- `개인 용품` 은 모든 팀 공통 틸 `#0891B2`/`#0E7490`/`#ECFEFF` 로 통일해 B팀 에메랄드 민트와 명확히 구분. `추후 필요(예상)` 는 공통 코랄 muted.
- `--cur-*`/`--own-*` CSS 변수가 `body.team-*` 따라 전환 → 잠금·전체 아이템 3탭·색상 안내 스와치까지 일관. 히든 수정 1탭으로 `예상 ↔ 현재` 토글 시 즉시 그 팀 고유색으로 교체.

### 3. A·B·C팀 읽기 전용 · `가상체험` 0
- `previewList`/`itemStatus`/`wornList`/`loadState` 에서 A/B/C 가상체험·착용해제·명시착용 값을 무시(기기에 남은 이전 미리보기 잔상도 로드 시 제거) → 아바타 = 그 팀 `현재` 포함 품목 100% 일치.
- A/B/C 락커 타일 `가상체험` 배지 0 · 쇼룸 상세창은 `[확인]`만(읽기 전용). `가상체험` 은 `우리팀 LVUPBC` 에서 미보유 아이템 임시 착용만.

### 4. 팀 라벨·종수 표기·CTA 통일
- 팀 라벨: `A팀 (LOW) · 취미반 수준` / `B팀 (MIDDLE) · 정식시합 참가팀 수준` / `C팀 (HIGH) · 전국 상위팀 수준` — 쇼룸 상단 배너, 락커 헤더(h3 + 팀 라인), 비교 카드, 델타 3칩 모두 동일.
- 상단 배너 sub-line **`총 N종 (현재 X · 개인 Y) · 채택도 Z%`** ↔ 하단 초슬림 배너 **`현재 X · 개인 Y · 추후 Z`** 카운트 일치.
- 비교 카드 우측 **`총 N종 · N원`** (hero 포함 4카드).
- 비교 Hero 델타 칩: 팀명(`A팀 (LOW)`) / 작은 수준 라벨(`취미반 수준`) / `±% ▲▼` 3줄 구성, 360·412 무줄바꿈·무넘침.
- 비교 CTA sub **`안건 시안 보기 ›`** (`익명 투표 창 열기 ›` 제거). v2.3.6 나·루터 조용한 푸터 링크 4곳 유지.

### 5. 빈 탭 자동 이동 (히든 수정 모드·모드 전환)
- `ensureLockerTabHasItems()`: 히든 수정 모드 진입 또는 `전체/타자/수비` 모드 전환 시 현재 Excel 탭에 보이는 아이템이 0개면 아이템이 있는 첫 탭으로 자동 이동(빈 화면 0). 모드 필터 힌트(`lk-hint`)는 `우리팀 LVUPBC` 에서도 표시되어 5연속 탭으로 히든 수정 모드 진입 가능.

### 6. 검증 (v2.3.7 · 커밋 `860b9a4`)
- 스크립트: `work/lvupbc-tests/check_v237.py local` / `check_v237.py live` (Playwright 360×800·DPR 2 + 412×915·DPR 2)
- **로컬 161 / 161 PASS · 라이브 141 / 141 PASS** (콘솔 오류 0 · pageerror 0 · 가로 오버플로 0)
- Supabase mock: 인라인 히든 수정 저장 `a·b·c·our` 4팀 각각 exact payload + PIN 1회 세션 재사용 / ADMIN 현재 팀·4팀 모두(`a→b→c→our` 4 POST) / 중간 실패 중단·오류 / 세션 PIN은 sessionStorage만.
- 라이브 읽기 전용 GET 200: `lvupbc_team_configs` rows `[('our', 11)]` (쓰기 0건).
- 라이브 스크린샷(`downloads/`): `lvupbc-v2-3-7-compare-360.png` · `lvupbc-v2-3-7-locker-a-360.png` · `lvupbc-v2-3-7-locker-b-360.png` · `lvupbc-v2-3-7-showroom-a-360.png`

## v2.3.6 핵심 변경 — 나·루터 조용한 푸터 링크 1개

- **링크 문구**: `우리 동네 알짜 정보 · 나·루터(나루TR) ↗`
- **주소**: `https://narouter.kr/portfolio/` · `target="_blank" rel="noopener"`
- **스타일**: 동부산 배치표(`dongbusan-roster`)의 `.naurutr-foot` 감성 계승 — `11px` muted slate(`#7c8ba6`), 1px hairline border, 999px 알약, 반투명 흰 배경. 기본 터치 높이 44px(인트로·스쿼드), 시트 34px, 쇼룸 28px. CTA·버튼과 경쟁하지 않음.
- **배치 4곳**
  1. **인트로** — `.intro-card` 바깥 바로 아래 (입장 CTA·카드와 겹침 0, `360×800`에서 카드 `top 435` · 링크 `730~774`)
  2. **스쿼드** — `#squadScroll` 끝, 버전 문구 아래
  3. **쇼룸** — `#actionBar`(비교 · 투표) 아래 초슬림 한 줄. 액션바 아래 여백 8→4px로 줄이고 안전영역 inset을 푸터로 이동. 스테이지 높이 428→399px(−29px), 아바타·쇼케이스·락커·버튼 겹침 0
  4. **비교분석표 · 투표 시트** — 시트 맨 마지막 요소(안내 문단 아래), 34px 초슬림 알약
- **team-c(다크)** 쇼룸 푸터는 딥네이비/골드 톤으로 자동 전환.
- **손대지 않은 것**: 배트 B안 배치, 3탭 전체 아이템 모달, 비교분석표 hero·델타 3칩, 카톡 무기명 투표 안내 배너·1~4안 카드, 락커·5연속 탭 히든 수정, Supabase 동기화.
- **버전 표기**: `index.html` meta·intro-foot·squad note, `data.js` `COPY.version`·`squadNote` → v2.3.6. 캐시 무효화 `?v=20261223-v236`(CSS·data·app ×3).

## v2.3.5 핵심 변경 9종 (이력)

### 1. `비교 · 투표` → 2단계 분리
- **1화면 `팀별 장비 비교분석표`** (`#btnCompare` → `openCompareSheet`, modal type `compare`): 4팀 비교 카드 + 3대 지표 막대그래프만. 하단 기본 CTA **`새 단체 장비 의견을 듣습니다.`**(서브라벨 `익명 투표 창 열기 ›`).
- **2화면 `새 단체 장비 의견을 듣습니다`** (CTA → `openVoteScreen`, modal type `vote`): `<`(`‹` `#btnVoteBack`) 뒤로 버튼으로 1화면 복귀 · 1안~4안 안내 카드 · 하단 초록 **`내 아이의 야구용품 락커 만들어 보기 ›`** 카드 + `학부모님 핸드폰에서만 구성되며, 타인에게 공유되지 않으니 걱정 마세요^^` · 한 줄 익명 의견 게시판(기존 기능 유지).
- **앱 내 표 집계 없음** — 실제 투표는 카톡방 무기명 투표로 진행. 1안~4안은 `0표/0%/막대/내 선택/집계 복사` 없이 제목·금액 범위·품목 목록만 보여 주는 정보 카드(`voteOptionsInfoHTML`, `buildVoteOptions` 동적 계산 유지: 1안 = B팀 − 우리팀 차집합).
- 상단 안내 배너(정확한 문구):
  - **`실제 투표는 카톡방에서 무기명(노출X)으로 진행됩니다.`**
  - `이 화면은 안건 시안 확인용이며, 실제 투표는 카톡방 이용 부탁드립니다.`
- 하단 안내 문단 `추후 공식 시합 참가 시 필요한 품목(…팀 컬러 스파이크 통일, 풀오버·가방·보호 장비 등)은 한 번에 모두 맞추지 않더라도 시기와 필요에 맞춰 순차적으로 구비가 필요한 품목입니다.` 유지.

### 2. `팀별 장비 비교분석표` Hero 카드
- 순서: **`우리팀 LVUPBC`(1번/맨 위) → `A팀 (LOW)` → `B팀 (MIDDLE)` → `C팀 (HIGH)`**.
- Hero: 골드 테두리 `#D4A13E`(2.5px) · 크림 배경 `#FFFBEB` · `MY TEAM` 골드 배지 · 굵은 제목 · `10종 · 839,000원` 오른쪽 정렬.
- 4팀 카드 모두 **가로 막대 3개**: `안전 지표`(위험/경고/안전 색) · `팀 프라이드`(파랑) · `장비 채택도`(그린).
- `A/B/C` 카드는 **2줄 헤더**(1줄 `팀명 · …수준` / 2줄 `N종 · N원`)로 360px에서 긴 제목과 금액이 겹치지 않음.

### 3. Hero 안의 실시간 델타 3칩 `A/B/C팀 대비 ±N% ▲/▼`
- `delta = Math.round(우리팀 채택도 − 비교팀 채택도)` — 어느 팀의 포함 품목이 바뀌어도 즉시 재계산(기본값: A `+5% ▲`, B `-50% ▼`, C `-65% ▼`).
- 색 규칙: `>0` 초록 `#16A34A`/`#F0FDF4` `+N% ▲` · `0` 회색 `#475569`/`#F1F5F9` `동일 (0%)` · `<0` 빨강 `#DC2626`/`#FEF2F2` `N% ▼`.
- 기준 캡션: `※ 대비 수치는 장비 채택도(보유 종수) 기준`.

### 4. `안전 지표` MAX 100% 캡
- `data.js` `safePct`에서 `Math.min(100, …)` — 쇼룸 스탯바 · 비교분석표 · 락커/안내 모달 · 내 아이 지표 모두 100%를 넘지 않음. `장비 채택도`는 그대로(백분율 115% 표시, 막대 100%).

### 5. 비교분석표 중복 빨간 문구 삭제
- `(※ 감·코치진의 개인 비용 지원으로 최상급품 제작)`(`COPY.ourReason`) 제거. `색상 안내` TIP!에만 남음.

### 6. `색상 안내` TIP! 문구
- **`레벨업BC 실제 사용 유니폼은 감독·코치님 사비 지원 덕분에 중간 가격으로 최상급 퀄리티를 맞췄습니다.`**
- `S.tab === 'our'`에서만 표시, A/B/C는 숨김 유지.

### 7. `알벳 배트` 쇼케이스 = `B안`
- 배트 카드를 뷰포트 오른쪽 끝이 아니라 **아바타 스테이지 기준**(`812/1024` 오른팔·손 바깥선 + 6px)으로 배치, **`[🚪 락커]` 버튼 바로 위**(6px 간격), 배경 9:16 프레임의 오른쪽 선반 헬멧 영역(가로 0.83~0.95 · 세로 0.45~0.52)과 겹치면 자동으로 비켜 앉힘.
- 360×800 · 412×915 모두 손/락커/헬멧/`앞·뒤`/📷/배너와 겹침 0.
- 모드 규칙 유지: `전체` = 글러브(좌)+배트(우) · `타자` = 배트만 · `수비` = 글러브만.

### 8. 쇼룸 하단 23종 벽 → 초슬림 1줄 배너 + 3탭 큰 아이콘 모달
- 3줄 아이콘 그리드(`.allbar/.allgrid/.aitem`) 삭제 → **1줄 알약 배너 `#allBanner`**(높이 40px): 왼쪽 `전체 아이템 23종` · 가운데 `현재 N · 개인 N · 추후 N` · 오른쪽 파랑 알약 `열기 ▾`. (전체 모드에서만 표시 — v2.3.4 동작 유지)
- 배너 탭 → 가운데 정렬 모달(`.sheet.alltabs`, type `alltabs`): 색 구분 3탭
  - 파랑 `#2563EB` **`현재 (N)`** — 팀 포함 품목 중 개인 용품 제외
  - 초록 `#16A34A` **`개인 용품 (N)`** — `data.js` personal 포함 품목
  - 코랄 `#D06A5D` **`추후 필요 (N)`** — 미포함(가상체험 중이면 `가상체험` 배지)
  - `현재 + 개인 용품 + 추후 필요 === 23` (4팀 모두 확인: our 8+2+13 · a 7+2+14 · b 13+7+3 · c 16+7+0)
- 각 탭: **2열 큰 아이콘 카드**(아이콘 84px · 굵은 이름 · `상태 · 평균 N만` 태그). 카드 탭 → 아이템 상세 모달(`readOnly:false`) → 착용 가능 14종 `[착용]`/`[해제]`, 비착용 9종 `[확인]`. 상세가 닫히면 3탭 모달이 최신 카운트/배지로 갱신.

### 9. 캐시 무효화
- `css/style.css?v=20261223-v235` · `js/data.js?v=20261223-v235` · `js/app.js?v=20261223-v235`.

## v2.3.4에서 그대로 유지되는 것
- 쇼룸 설명창 `[착용]`(#2563EB)+`[해제]`(#D06A5D) 14종 즉시 적용+닫힘 / 비착용 9종·락커(`readOnly`)는 `[확인]`만
- 손 장착 배트·글러브 레이어 제거(`NO_AVATAR_LAYER`) · 플로팅 쇼케이스 · 상단 배너 `… 수준` 꼬리표
- `내 아이의 야구용품 락커`(`#lv-mykid`) 문구·프라이버시 · `색상 안내` TIP! 우리팀 전용
- `A/B/C` 5연속 탭 히든 수정 모드(+ `☁️ 서버 저장`) · 락커 7연속 탭 기본 적용 ON↔OFF · 정강이 보호대 문구
- Supabase `lvupbc_team_configs` 실시간 동기화(읽기 공개 · 쓰기는 관리자 PIN RPC) — 아래 참고

## Supabase 실시간 팀 구성 동기화 (`lvupbc_*` 전용)

- 프로젝트: `https://sluupjpyaacppgukrkpu.supabase.co` · 공개 키(`sb_publishable_…`) 그대로 사용.
- **읽기**: 앱 로드 시 `GET /rest/v1/lvupbc_team_configs?select=team_id,included,active` → 200 응답이면 기본값 위에 조용히 덮어쓰고 `localStorage`에 캐시.
  - 404(SQL 미실행) · 네트워크 오류 · 빈 응답이면 `data.js` 기본값 유지 — **사용자 알림 0 · 콘솔 오류 0** (Blob Worker 안에서 요청).
- **쓰기**: 히든 수정 바/ADMIN의 **`[☁️ 서버 저장]`** → 관리자 PIN 한 번 입력 → `sessionStorage`(탭 전용 · `localStorage` 절대 저장 안 함) → `POST /rest/v1/rpc/lvupbc_save_team`.
  - 성공 토스트: `서버에 저장됐어요! 전 학부모님께 반영됩니다.`
  - 오류 안내: PIN 불일치(`PIN이 맞지 않아요 (N회 남음)`) · 5회 실패 5분 잠금 · PIN 미설정(`lvupbc_admin_set_pin` 안내) · SQL 미실행(`lvupbc-setup.sql` 안내).
- **선수 얼굴 사진 · 내 아이의 야구용품 락커는 100% 클라이언트(localStorage) 전용 — 서버 업로드 0건.**
- **SQL 파일: `/workspace/documents/lvupbc-setup.sql`** (사용자가 Supabase SQL Editor에서 직접 `Run` · 아직 실행 안 함 · `pglast` 28 statements 통과)
  - `public.lvupbc_settings` (RLS ON · 정책 없음 · `revoke all` from anon/authenticated)
  - `public.lvupbc_team_configs` (RLS ON · anon/authenticated SELECT 정책 + SELECT 권한만)
  - `lvupbc_admin_set_pin(p_new_pin text)` — SECURITY DEFINER · SQL Editor 전용 (anon/authenticated 권한 회수) · bcrypt · 4자 이상
  - `lvupbc_save_team(p_pin text, p_team_id text, p_included jsonb, p_active jsonb default null)` — SECURITY DEFINER · bcrypt 검증 · 5회 실패 5분 잠금 · upsert · anon/authenticated 실행 허용
  - 실행 후 1회: `select public.lvupbc_admin_set_pin('원하는PIN');`

## 검증 (v2.3.6 · 커밋 `b4a4083`)

- 스크립트: `work/lvupbc-tests/check_v236.py local` / `check_v236.py live` (Playwright **360×800 · DPR 2** + **412×915 · DPR 2** + **1280×800 데스크톱**)
- **로컬 63 / 63 PASS · 라이브 63 / 63 PASS**
- 콘솔 오류 0 · pageerror 0 · 360/412/1280 가로 스크롤 0
- 링크 속성 4곳 모두 `href="https://narouter.kr/portfolio/"` · `target="_blank"` · `rel="noopener"` · 문구 `우리 동네 알짜 정보 · 나·루터(나루TR) ↗` · `fs≤11px` · `radius 999px`
- 겹침 검증: 인트로(카드·입장 CTA 아래) · 스쿼드(카드·버전 문구 아래) · 쇼룸(액션바 아래, 버튼·스테이지·락커·📷·앞뒤·배너·스탯바·배트/글러브 쇼케이스와 겹침 0) · 비교분석표·투표 시트(앞 문단 아래·마지막 요소)
- 링크 중심 `elementFromPoint` = 링크 · 실제 클릭 → 새 탭에서 `https://narouter.kr/portfolio/` 요청 확인(360·412)
- 회귀: 비교분석표 hero `MY TEAM` 1 · 델타 칩 3 · CTA 문구 · 투표 시트 카톡 무기명 안내 · 1~4안 카드 4 · `0표` 0건 · 내 아이 락커 CTA · 뒤로 → 비교분석표 · 배너 → 3탭 모달(탭 3) · 모달 닫힘 후 쇼룸 유지
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-3-6-intro-360.png`
  - `lvupbc-v2-3-6-showroom-360.png`
  - `work/lvupbc-tests/v236shots/compare_top_360.png` · `compare_bottom_360.png` · `vote_bottom_360.png`

## 검증 (v2.3.5 · 커밋 `d89088e`) — 이력

- 스크립트: `work/lvupbc-tests/check_v235.py local` / `check_v235.py live` (Playwright **360×800 · DPR 2** + **412×915 Galaxy · DPR 2**)
- **로컬 197 / 197 PASS · 라이브 197 / 197 PASS**
- 콘솔 오류 0 · 페이지 오류 0 · 360px/412px 가로 오버플로 0 (쇼룸 3모드 · 3탭 모달 3탭 · 락커 · 비교분석표 · 의견 화면 전부)
- 비교분석표: 순서 `our→a→b→c` · hero 골드/크림/MY TEAM/우측 금액 · 4카드 3막대 · C팀 안전 `100%`(캡) · 델타 3칩(`+5% ▲` 초록 / `-50% ▼` · `-65% ▼` 빨강) · 기준 캡션 · 중복 빨간 문구 0 · 실시간 재계산(우리팀 품목 해제 시 A칩 `+5%▲ → 동일(0%) 회색 → -5%▼ 빨강`) · A/B/C 2줄 헤더
- 2화면: 정확한 안내 배너 문구 · `0표`/`0%`/막대/내 선택/집계 요소 0 · 카드 클릭 시 투표 상태 불변 · 1~4안 동적 제목/금액/품목(1안 B−우리 10종 `789,500원 (503,000~1,072,000원)`) · 하단 문단 · 초록 `내 아이의 야구용품 락커 만들어 보기 ›` 카드(테두리 `#16A34A`) · `<` 뒤로 → 비교분석표
- 3탭 모달: 배너(높이 40px, `현재 8 · 개인 2 · 추후 13`) → 3탭(파랑/초록/코랄 활성색) · 파티션 23(4팀 전부) · 2열 84px 아이콘 · hat `[확인]` / backpack `[착용]`→`가상체험` 배지→`[해제]` / glove `[해제]`→`[착용]` · 상세 닫힘 후 3탭 모달 유지
- 배트 B안: 360·412 모두 손 바깥 ≥ · 락커 위 6.1px · 락커 가로 범위 안 · 헬멧 겹침 0 · 앞/뒤·📷·배너 겹침 0 · 글러브 기존 위치 유지
- 회귀: 5연속 탭 히든 수정(3팀) · 7연속 탭 · Worker Supabase 무음 404 · Supabase 목 GET/POST/PIN/잠금/오류 흐름 · 락커 `[확인]`만 · `색상 안내` TIP! our만 · `0건 '내 아이의 지표'` · `내 아이의 야구용품 락커` 문구 정확
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-3-5-live-showroom-360.png`
  - `lvupbc-v2-3-5-live-3tab-modal-360.png`
  - `lvupbc-v2-3-5-live-compare-360.png`
  - `lvupbc-v2-3-5-live-vote-360.png`
  - `lvupbc-v2-3-5-live-galaxy-412.png`

## 파일 구성

```
index.html        인트로 · 스쿼드([입장 ▶]) · 개인 쇼룸 · 초슬림 배너(#allBanner) · 3대 스탯바 · 액션바 · .naurutr-foot 푸터 링크 · #scr-mykid · ?v=20261223-v236
css/style.css     팀 테마 · 3색 상태 · .statbars · .showcase.float · .allbanner · .at-tab/.at-card(3탭 모달) · .tcmp-*(비교분석표) · .vnotice/.vcard/.mykid-cta · .lk-editbar · .mykid
js/data.js        23품목·가격 · 4팀 기본 included(B 20종) · 3대 지표(safePct 100% 캡) · STATUS/COPY · WEARABLE_IDS(14)/CONFIRM_ONLY_IDS(9) · NO_AVATAR_LAYER(bat·glove)
js/app.js         S.included/previews/offs/ons/mykid · 비교분석표/의견 화면 · 3탭 모달 · [착용]/[해제] 즉시 적용 · 플로팅 쇼케이스(B안) · 7탭/5탭 히든 수정 · Supabase Worker 동기화 · #lv-mykid · 얼굴 스튜디오 · ADMIN · 카드 저장
assets/           avatar-front/back.png · avatar-front-v3.png · glove-showcase.png · gear 19종 · icons 22종 · face-mask/guide · locker-room-blue/wood · favicon
```

## 한계

- `lvupbc-setup.sql` 실행 전에는 서버 동기화가 조용히 꺼진 채 `data.js` 기본값으로 동작합니다. SQL 실행 + `lvupbc_admin_set_pin` 1회 후 [☁️ 서버 저장]을 눌러야 첫 구성이 서버에 올라갑니다.
- 이 앱에는 투표 집계 기능이 없습니다(2화면은 안건 안내 전용, 실제 투표는 카톡방 무기명 투표).
- 얼굴 사진 · 내 아이의 야구용품 락커 · 한 줄 의견은 이 기기의 `localStorage`에만 저장됩니다(서버 전송 0건).
- 5/7연속 탭 히든 제스처는 사용자 안내 문구 없이 동작하는 관리자용 기능입니다.
