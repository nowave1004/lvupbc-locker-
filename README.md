# LVUPBC Game Locker Room v2.3.4

- 라이브: https://nowave1004.github.io/lvupbc-locker-/
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-3-4` (v2.3.4 작업 전 HEAD `1d082d3`)
- 기능 커밋: `6ec69c1` (v2.3.4)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_locker_v23` · 화면 유지(sessionStorage): `lvupbc_screen` · 관리자 PIN(탭 전용, sessionStorage): `lvupbc_admin_pin_session`
- 캐시 무효화: `index.html`의 CSS/JS 태그에 `?v=20261223-v234` (v2.3.4)

## v2.3.4 핵심 변경 6종 (+ 문구 수정)

### 1. 쇼룸 설명창 하단 버튼 규칙
- **쇼룸(`!readOnly`)에서 착용 가능 14종** — `바람막이 · 풀오버 · 야구잠바 · 츄리닝 상의/하의 · 야구가방(백팩) · 스파이크 · 타자 헬멧 · 배팅장갑 · 정강이 보호대 · 팔꿈치 보호대 · 슬라이딩 장갑 · 알벳 배트 · 글러브(시합용)`:
  - **`[착용]`(파랑 `#2563EB`) + `[해제]`(코랄 `#D06A5D`) 항상 나란히** 표시 (누르는 즉시 아바타 반영 + 설명창 바로 닫힘 · 별도 `[확인]` 불필요).
- **쇼룸에서도 직접 착용 불가 9종** — `모자 · 상의 · 하의 · 언더셔츠 · 벨트 · 양말 · 하계티 · 넥워머 · 동계 방한장갑`: **`[확인]` 버튼만**.
- **락커에서 열 때(`readOnly === true`)**: 23종 모두 **`[확인]` 버튼만**.
- `bat`/`glove`는 착용/해제가 플로팅 쇼케이스 아이콘 표시까지 함께 토글합니다.

### 2. 손 장착 배트·글러브 제거 → 플로팅 쇼케이스 아이콘
- 아바타 손 레이어 `gear-bat-front.png` · `gear-glove-front.png` **완전 제거** (`NO_AVATAR_LAYER = { glove: true, bat: true }`, 전체 모드 wear 목록에서 `bat` 제외).
- **`타자` 모드**: `assets/icons/icon-bat.png`(알벳 배트)를 **화면 오른쪽 끝 · `[🚪 락커]` 버튼 바로 위**에 살짝 기울인 반투명 플로팅 카드로 표시.
- **`수비` 모드**: `assets/glove-showcase.png`(네이비 글러브)를 **화면 왼쪽 · 캐릭터 오른손(보는 사람 왼손) 바로 아래**에 플로팅 카드로 표시 (`placeShowcase()`가 무대 좌표로 계산 · 팔/몸/다리/카메라 버튼과 겹침 0).
- **모드별 노출 규칙**: `전체` = 글러브+배트 둘 다(각자 착용 상태일 때) / `타자` = 배트만 / `수비` = 글러브만.
- 아이콘을 누르면 해당 아이템 상세 모달(`[착용]`+`[해제]`)이 열립니다.

### 3. 상단 팀 배너 `· ~수준` 꼬리표
- `1 / 4 · A팀 (LOW) · 취미반 수준`
- `2 / 4 · 우리팀 LVUPBC` *(그대로)*
- `3 / 4 · B팀 (MIDDLE) · 정식시합 참가팀 수준`
- `4 / 4 · C팀 (HIGH) · 전국 상위팀 수준`
- 둘째 줄 `현재 N종 · 채택도 N%` 유지.

### 4. 문구 다듬기 — `내 아이의 지표` → `내 아이의 야구용품 락커`
- `#lv-mykid` 화면 제목 · 투표 완료 배너 문구 · `[내 아이의 야구용품 락커 확인하기 ▶]` 버튼 · 시작 토스트 · 메타 설명 전체 교체.
- 안심 문구(정확히): `내 아이의 야구용품 락커는 학부모님 핸드폰에서만 구성되며, 타인에게 공유되지 않으니 걱정 마세요^^`

### 5. `색상 안내` TIP! 박스 — 우리팀 전용
- `.cg-tip`(실제 유니폼은 감독·코치님 사비 지원 덕분에 …)은 **`우리팀 LVUPBC` 창에서만** 표시. `A/B/C`팀은 4색 범례만.

### 6. 비교 3팀 히든 수정 모드 5연속 탭
- `A/B/C`팀 락커의 **빈 안내 문구**(`이 모드에 해당하는 아이템이 없어요.`) 또는 **노란 모드 자동 필터 배너**를 `500ms` 이내 간격으로 **5연속 탭** → 그 팀의 히든 수정 모드 **ON ↔ OFF** 즉시 토글.
- ON이면 락커 상단에 `🛠 히든 수정 모드 ON` 바(아이템 1탭 = 기본 적용 ON↔OFF · **`[☁️ 서버 저장]`** · **`[끄기]`**), OFF면 사라짐. 기존 **7연속 탭(타일 기본 적용 ON↔OFF)** 도 그대로 동작.

### 문구 폴리시
- 정강이 보호대 `prevent`: `한 번의 사고가 선수의 안전을 위협할 수 있어요.`
- 양말 `prevent`: `스파이크가 발목을 직접 문질러 …` / 알벳 배트 `prevent`: `… 타격 자세가 무너질 수 있어요.`

## Supabase 실시간 팀 구성 동기화 (`lvupbc_*` 전용)

- 프로젝트: `https://sluupjpyaacppgukrkpu.supabase.co` · 공개 키(`sb_publishable_…`) 그대로 사용.
- **읽기**: 앱 로드 시 `GET /rest/v1/lvupbc_team_configs?select=team_id,included,active` → 200 응답이면 기본값 위에 조용히 덮어쓰고 `localStorage`에 캐시.
  - 404(SQL 미실행) · 네트워크 오류 · 빈 응답이면 `data.js` 기본값 유지 — **사용자 알림 0 · 콘솔 오류 0** (요청을 Blob Worker 안에서 보내 브라우저의 404 네트워크 콘솔 로그도 남기지 않음).
- **쓰기**: 히든 수정 바/ADMIN의 **`[☁️ 서버 저장]`** → 관리자 PIN을 한 번 입력 → `sessionStorage`(탭 전용 · `localStorage` 절대 저장 안 함) → `POST /rest/v1/rpc/lvupbc_save_team`.
  - 성공 토스트: `서버에 저장됐어요! 전 학부모님께 반영됩니다.`
  - 오류 안내: PIN 불일치(`PIN이 맞지 않아요 (N회 남음)`) · 5회 실패 5분 잠금 · PIN 미설정(`lvupbc_admin_set_pin` 안내) · SQL 미실행(`lvupbc-setup.sql` 안내).
- **선수 얼굴 사진 · 내 아이의 야구용품 락커는 100% 클라이언트(localStorage) 전용 — 서버 업로드 0건.**
- **SQL 파일: `/workspace/documents/lvupbc-setup.sql`** (사용자가 Supabase SQL Editor에서 직접 `Run` · 아직 실행 안 함)
  - `public.lvupbc_settings` (RLS ON · 정책 없음 · `revoke all` from anon/authenticated)
  - `public.lvupbc_team_configs` (RLS ON · anon/authenticated SELECT 정책 + SELECT 권한만 · INSERT/UPDATE/DELETE 권한 없음)
  - `lvupbc_admin_set_pin(p_new_pin text)` — SECURITY DEFINER · SQL Editor 전용 (anon/authenticated 권한 회수) · bcrypt · 4자 이상
  - `lvupbc_save_team(p_pin text, p_team_id text, p_included jsonb, p_active jsonb default null)` — SECURITY DEFINER · bcrypt 검증 · 5회 실패 5분 잠금 · upsert · anon/authenticated 실행 허용
  - `notify pgrst, 'reload schema';` + 확인 SELECT(`lvupbc_tables=2`, `lvupbc_functions=2`, `save_probe_code=not_configured`)
  - `pglast` 구문 검증 통과 (28 statements)
  - 실행 후 1회: `select public.lvupbc_admin_set_pin('원하는PIN');`

## 검증 (v2.3.4 · 커밋 `6ec69c1`)

- 스크립트: `work/lvupbc-tests/check_v234.py local` / `check_v234.py live` (Playwright 360×800 · DPR 2)
- **로컬 127 / 127 PASS · 라이브 127 / 127 PASS**
- 콘솔 오류 0 · 페이지 오류 0 · 360px 가로 오버플로 0 (모든 화면·모드·모달)
- `내 아이의 지표` 표시 DOM 0건 · 익명 투표 영역에 코치님/실명 0건
- 모달 버튼: 쇼룸 착용 14종 `[착용]`(#2563EB)+`[해제]`(#D06A5D) 나란히 · 누르면 즉시 적용+닫힘 / 비착용 9종 `[확인]`만 / 락커 readOnly `[확인]`만
- 쇼케이스: `전체` 둘 다 · `타자` 배트만(우측 끝 락커 바로 위 · 팔/버튼 겹침 0) · `수비` 글러브만(좌측 오른손 아래 · 몸/카메라 버튼 겹침 0) · 손 장착 배트/글러브 레이어 0
- 배너 4팀 문구 일치 · `색상 안내` TIP! `우리팀`만 표시(`A/B/C` 숨김) · `A/B/C` 5연속 탭 ON↔OFF(6탭 오발동 없음 · ON에서 1탭 토글) · 기존 7탭 회귀 통과
- Supabase 목: GET 적용+캐시 / 무효 id 필터 / 저장 POST 본문(`p_pin`·`p_team_id`·`p_included`·`p_active`) · bad_pin·locked·not_configured·404 안내 · sessionStorage PIN 재사용 · localStorage에 PIN 0
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-3-4-batter-360.png`
  - `lvupbc-v2-3-4-defense-360.png`
  - `lvupbc-v2-3-4-banner-b-360.png`
  - `lvupbc-v2-3-4-modal-wear-360.png`
  - `lvupbc-v2-3-4-color-guide-b-360.png`

## 파일 구성

```
index.html        인트로 · 스쿼드([입장 ▶]) · 개인 쇼룸 · 전체 23종 그리드 · 3대 스탯바 · 액션바 · #scr-mykid · ?v=20261223-v234
css/style.css     팀 테마 · 3색 상태 · .statbars · .showcase.float(배트/글러브 플로팅) · .lk-editbar · 안내 모달 · .mykid · helper bar
js/data.js        23품목·가격 · 4팀 기본 included(B 20종) · 3대 지표 · STATUS/COPY · WEARABLE_IDS(14)/CONFIRM_ONLY_IDS(9) · NO_AVATAR_LAYER(bat·glove)
js/app.js         S.included/previews/offs/ons/mykid · [착용]/[해제] 즉시 적용 · 플로팅 쇼케이스 · 7탭/5탭 히든 수정 · Supabase Worker 동기화 · #lv-mykid · 얼굴 스튜디오 · ADMIN · 카드 저장
assets/           avatar-front/back.png · avatar-front-v3.png · glove-showcase.png · gear 19종 · icons 22종 · face-mask/guide · locker-room-blue/wood · favicon
```

## 한계

- `lvupbc-setup.sql` 실행 전에는 서버 동기화가 조용히 꺼진 채 `data.js` 기본값으로 동작합니다. SQL 실행 + `lvupbc_admin_set_pin` 1회 후 [☁️ 서버 저장]을 눌러야 첫 구성이 서버에 올라갑니다.
- 얼굴 사진 · 내 아이의 야구용품 락커 · 투표/의견/얼굴 업로드 이미지는 이 기기의 `localStorage`에만 저장됩니다(서버 전송 0건).
- 5/7연속 탭 히든 제스처는 사용자 안내 문구 없이 동작하는 관리자용 기능입니다.
