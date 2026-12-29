# LVUPBC Game Locker Room v2.6.1 — 카톡 인앱 브라우저 → 외부 기본 브라우저 자동 연결 + 폴백 배너 (v2.6 기능 100% 유지)

- 라이브: https://nowave1004.github.io/lvupbc-locker-/?v=20261230-v26b#intro · 캐시 무효화 **`?v=20261230-v26b`**
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: **`safe-20261230-pre-extbrowser`** (작업 전 HEAD `8e14169` v2.6, origin에 태그 푸시 완료)
- 기능 커밋: **`1395b01`** (v2.6.1)
- 배포: `main`과 `gh-pages` 같은 커밋. 기존 저장 키(`lvupbc_v24` 등) 변화 없음. 카톡 1회 자동 호출 방지 세션 키 **`lvupbc_kkt_tried`** 추가(sessionStorage).

## v2.6.1 변경 사항 (카톡 외부 브라우저 연결 · 최소 변경)
- **`index.html` `<head>` 인라인 스크립트 1개** — `/KAKAOTALK/i.test(navigator.userAgent)`가 아니면 즉시 `return` → Chrome·Safari·삼성 인터넷은 DOM·화면·동작 변화 0건(요소를 만들지 않음).
  - 카톡 UA: `sessionStorage.lvupbc_kkt_tried` 확인 후 **1회만** `location.href = 'kakaotalk://web/openExternal?url=' + encodeURIComponent(url)` 자동 호출. 호출은 문서 `load` 뒤(최대 2.5초 대기)에 실행 — `<head>`에서 동기로 바꾸면 스킴이 막힌 기기에서 문서 로딩까지 끊겨 폴백 배너가 뜨지 못하는 문제를 피함.
  - `450ms` 뒤 `document.visibilityState === 'visible'`이면 하단 시트형 폴백 배너 `#kktGate` 생성(외부 브라우저로 넘어가 페이지가 hidden 되면 450ms 타이머가 취소되어 표시 안 함).
    - 문구 `카카오톡 안에서 열려 있어요` · `카카오톡 안에서는 영상·소리가 끊길 수 있습니다. 기본 브라우저로 열면 더 매끄럽게 보실 수 있어요.`
    - 메인 **`[기본 브라우저로 열기]`** — 실제 `<a id="kktOpen" href="kakaotalk://web/openExternal?url=...">` (사용자 클릭)
    - Android 보조 안내 `안 열리면 오른쪽 아래 메뉴(⋮) → ‘다른 브라우저로 열기’를 눌러 주세요.`
    - **`[주소 복사]`** — `navigator.clipboard.writeText` + `execCommand('copy')` 폴백, 상태 문구·버튼 `복사됨 ✓`(1.8초)
    - **`[이대로 계속 보기]`** — 즉시 배너 제거(+ 상단 기존 카톡 helperbar도 함께 닫아 깔끔하게 진행)
- **`css/style.css`**: `.kkt-gate`(fixed inset 0 · z-index 9999 · 반투명 딤+blur · safe-area 하단 패딩) · `.kkt-card`(360에서 340px · max 440px · 내부 스크롤) · `.kkt-main`(52px) · `.kkt-subbtn`(44px 두 버튼 나란히) · `.kkt-status` · 130% 글꼴 대응.
- 캐시 쿼리 `?v=20261230-v26` → **`?v=20261230-v26b`** (index.html 4곳: 포스터 preload·css·data.js·app.js + app.js 인트로 mp4/poster 2곳) · `COPY.version` `v2.6.1` · meta description v2.6.1.
- 그 밖의 앱 로직(`js/app.js` 동작·`js/data.js` 데이터) 변경 없음.

## v2.6.1 검증 결과 (기능 커밋 `1395b01`)
- 스크립트: `work/lvupbc-tests/check_v261.py local` / `live` (기존 v2.6 전체 회귀 + 신규 카톡 검증 · Playwright DPR 2 · 360×800 / 412×915 · 130% 글꼴 · 콘솔/페이지 오류 0 · 실패 요청 0 · 라이브 DB 쓰기 0)
- **로컬 128 / 128 PASS · 라이브 136 / 136 PASS**
- 신규 검증 핵심(로컬/라이브 동일):
  - 일반 모바일 UA(Chrome 360×800): 배너 미표시 · `.kkt-*` DOM 0개 · `lvupbc_kkt_tried` 없음 · 카톡 스킴 요청 0회 · body 자식 목록 v2.6 그대로 · 인트로 영상 재생(ct 1.13s · volume 0.65) · STEP 1~4 이동 정상 · 가로 오버플로 0.
  - 카톡 UA(`KAKAOTALK 10.5.0`): CDP `Page.frameRequestedNavigation`으로 자동 1회 호출 URL `kakaotalk://web/openExternal?url=<encodeURIComponent(현재 주소)>` 확인 · `lvupbc_kkt_tried='1'` · 배너 실측 노출 로컬 466ms / 라이브 508ms · 카드 340×303이 360×800 안에 다 들어옴(가로 넘침 0 · 문서 오버플로 0 · z 9999) · `[기본 브라우저로 열기]` 클릭 시 스킴 요청 +1회(페이지 유지) · `[주소 복사]` 클립보드 값 = 현재 주소(로컬 `…/index.html#intro`, 라이브 `https://nowave1004.github.io/lvupbc-locker-/?v=20261230-v26b#intro`) · `[이대로 계속 보기]` 즉시 닫힘·helperbar 정리 → 인트로 영상 재생·STEP 1→2→3→공지→4 정상 · 같은 세션 재로드 시 자동 재호출 0회(배너는 폴백으로 다시 노출, 닫기 가능) · `visibilityState hidden`이면 배너 미표시 · 130% 글꼴에서도 카드·버튼 잘림/넘침 0.
  - 라이브 HTTP: index.html 200(6425B)·css 64630B·app.js 118267B·data.js 36937B·mp4/poster/head 모두 로컬과 바이트 일치.
- 라이브 캡처: **`downloads/lvupbc-v26b-kakao-banner-360.png`** (카톡 UA 폴백 배너, 직접 시각 검수) · `downloads/lvupbc-v26b-live-{intro,video,step1-quest,step3-notice,step4-banner}-360.png` · 로그 `work/lvupbc-tests/v261_local.log` · `v261_live.log`.
- ⚠️ **실기기 카톡 최종 확인 권장**: 실제 카카오톡 앱(Android/iOS) 안에서 `kakaotalk://web/openExternal` 스킴이 자동/버튼 클릭으로 외부 브라우저를 여는지는 가상 브라우저로 100% 보장할 수 없음(OS·카톡 버전에 따라 차단 가능). 막히면 배너의 `[주소 복사]`·`[이대로 계속 보기]`·`⋮ → 다른 브라우저로 열기` 안내로 이어지므로 갇히지 않음.

---

# (이전) # LVUPBC Game Locker Room v2.6 — 인트로 v2.4(S1 보정·하늘 공 반짝 복원·함성 재배치) · STEP 1 1탭 미니 퀘스트 · STEP 3-B 12/30 간담회 확정 공지 → 피팅룸 · STEP 4 사이버 코치 ⓘ 안내 배너 · 타자 헬멧 90%

- 라이브: https://nowave1004.github.io/lvupbc-locker-/?v=20261230-v26#intro · 캐시 무효화 **`?v=20261230-v26`**
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: **`safe-20261230-pre-v26`** (작업 전 HEAD `c9a57ab` v2.5.3, origin에 태그 푸시 완료)
- 기능 커밋: **`7c140f8`** (v2.6)
- 배포: `main`과 `gh-pages` 같은 커밋. 저장 키 `lvupbc_v24`에 `safetyQuestDone`(STEP 1 1탭 완료) · `fitCoachBannerOff`(피팅룸 코치 배너 닫기) 추가. 인트로 세션 키 `lvupbc_intro_seen_v252` 유지.

## v2.6 변경 사항 (정석 님 `ㄲㄲㄲㄲ` 최종 승인 · 시안 3종 + S1 보정본 반영)

### 1. 인트로 영상 v2.4 — `downloads/lvupbc-intro-v2.4.mp4`(원본 1080p) · `assets/lvupbc-intro-v24-web.mp4`(웹 경량본)
- **S1 첫 화이팅 씬 교체**: 승인본 `downloads/lvupbc-v26-s1-tall.png`(1344×756, 주인공 헬멧 키 보정) → 1920×1080 lanczos 업스케일 · 기존과 동일한 슬로우 줌(1.000→1.042)·타이밍(0~4.30s, S1→S2 교차 0.4s) 그대로.
- **하늘 공 '반짝' 컷 복원(비용 0원 합성)**: S3는 v2.3의 474f(15.8s) 컷 그대로 유지(배트 2개 0건). `clip_s3_v21.mp4` 1280×720 프레임에서 발광구 중심을 HoughCircles로 추적 → 30fps 출력 프레임 `n=0.8·k` 보간 → 1920×1080 환산한 공 궤적 위에 **7갈래 주 광선 + 보조 광선 + 백금색 코어·골드 헤일로 + 가로 렌즈 스트릭** 가산 합성 스프라이트(`work/lvupbc-intro-v24/gen_flare.py`, v2.0 반짝 참고). 알파 433→441f 인 / 452→465f 아웃(15.07→15.50s), 스케일 0.52→1.06 — 14.5~15.4s 구간 공 위에서 반짝.
- **함성 사운드 재배치 + 하울링·소음 정리**(`work/lvupbc-intro-v24/audio_build_v24.py`, 새로 합성 · splice 없음):
  - `0.00~4.30s` S1: 함성 로어 + 박수 챈트에 **2~5kHz 벨 노치(−0.80 @3.1kHz, 폭 0.50) + 5.2kHz 하이 셸프 롤오프 EQ + 소프트 리미터(천장 −2.0dB)** → 깔끔한 4.30s 페이드아웃(4.30s 이후 완전 0). 실측 S1 2~5kHz 대역 v2.5.3 대비 **−4.9 dB**(대역/저역비 −6.1→−11.3 dB).
  - `4.30~12.00s` S2·S2.5: **함성 베드·챈트·먹먹 처리 완전 0** — BGM · 배트 스위시(5.42·5.98s) · 투구 휘쉬 · 다운 스위프 · 일렉트릭 집 · 심장박동 4회만.
  - `12.00s~`: 배트 크랙 + 서브붐 + 화이트 플래시 → **12.02s부터 함성 재등장**(노치 EQ로 정리) → 15.40s S4 함성 스웰 + 코드 셰이머 + 로우 붐 → 19.50s S5 로우 히트 → 마지막 ~1.07s 페이드아웃.
  - 전체 **AAC LC 48kHz 스테레오 192kbps** · 웹본 오디오 −6dB(플레이어 `volume 0.65`와 함께 v2.5.3 수준).
- 웹 경량본: **1280×720 · 30fps · H.264 High L4.1 · yuv420p · CRF 28 preset slow · faststart(moov 36 < mdat) · 764프레임 · 25.4667s · 4,793,869바이트(4.57MiB) · AAC 193.6kbps**. 첫 프레임 스틸 **`assets/lvupbc-intro-v24-poster.jpg`**(1280×720). v2.3 원본·경량본은 덮어쓰지 않음.

### 2. 인트로 로딩 깜빡임 제거 (`js/app.js` ensureIntroDom · `css/style.css`)
- 페이지 초기 로드 시 오버레이 **DOM 1회 생성 후 재사용** — `<video preload="auto" poster="assets/lvupbc-intro-v24-poster.jpg?v=20261230-v26" playsinline>`이 미리 버퍼링됨(로컬 실측: 대문에서 이미 `readyState 4`). `<link rel="preload" as="image" ...poster>` 추가.
- `.iv-loading` 기본 `display:none` · 로딩 문구(`<p>`) 삭제 → **400ms 넘게 실제로 지연될 때만 `.show` 스피너만** 표시. 재생 시작(`playing`·`play()` resolve) 시 즉시 숨김.
- 오류(`error`·`play()` 거부) → 음소거 1회 재시도 후 실패 시 `#step1` 폴백(기록 안 함).

### 3. STEP 1 — 손가락 1탭 미니 퀘스트
- 코치 안내가 닫히면 안전 지표 점수 카드에 **노란 스포트라이트 링 + 말풍선("미니 퀘스트 · 0 / 1 · 손가락 1탭 · 여기를 눌러 보세요 👉 · 안전 지표를 누르면 점수와 보유·미보유 품목이 열려요!") + 👆 손가락 + 리플 2개**.
- 완료 전 `[🔒 안전 지표를 먼저 눌러 보세요]` 잠금(disabled · 회색 · data-go 없음) → 안전 지표 카드 탭 → 모달 → 닫기 → **즉시 해제** `[다음 · 타팀 구경하기 ›]`(data-go=step2), `localStorage` 저장(재방문 시 반복 잠금 없음).

### 4. STEP 3-B — 12/30 간담회 확정 공지 5줄 요약 → 피팅룸 입장
- 기존 1·2·3안 카드·무기명 투표 안내 배너·`"실제 투표는 무기명..."` 문구 완전 제거(소스 0건). STEP 3 지표 화면 CTA는 `확정 공지 · 피팅룸 ›`.
- 노란 배너 `12/30 간담회 확정 공지 · 동계훈련 · 팀 운영 안내` + 카드 5장: ① 동계훈련 `1월 4일 ~ 1월 30일`(월~토 주 6일 · 수·토 오전훈련 · 오전·오후 2~3시간) ② `기존 월회비 + 50만 원`(4주간 식대·간식비·보조코치님 코칭비 포함) ③ `풀오버 · 팀 가방 (20만 원 이하)`(선수반 필수 · 취미반 선택, 추후 밴드 신청) ④ 실내연습장 `1월 중순 완공 예정`(완공 전 기존 훈련장 이용 · 대청소 날짜 추후 조율) ⑤ 선수반 `전용 락커 설치 · 추가 개방`(실내야구장 추가 연습) + `※ 세부 일정·문의는 총무님 공지 원문을 확인해 주세요.` + 하단 **`피팅룸 입장하기 ›`(STEP 4 직행)**.
- 360×800에서 한 화면에 쏙(scrollH 689 = clientH 689). 🔒 관리자 [남기는 글] 탭·전달 말씀 팝업 유지, 기본 문구도 확정 공지로 갱신.

### 5. STEP 4 — 사이버 코치 ⓘ 안내 배너 · 6. 타자 헬멧 90%
- 피팅룸 첫 진입 시 무대 아래·fit-tools 위에 배너: 사이버 코치 얼굴 아이콘(`assets/cybercoach-head.png` 240×240) + `사이버 코치` 태그 + `장비 설명 · 바로 착용` + **"아이콘의 인포(ⓘ) 아이콘을 누르면 장비 설명이 나오고, 바로 착용해 볼 수 있어요!"** — ✕ 닫기 가능, 닫으면 기기에 저장되어 다시 안 뜸.
- `.stage .stage-layer.layer-helmet { transform: scale(.90); transform-origin: 50% 13.4%; }` — STEP 4·STEP 2 B/C팀 헬멧 레이어 자동 적용. 실측 100% → 90% (bbox 중심 512,206 = 50%/13.4%).
- 공개 화면에 실명·기술 문구(`준성`·`홍성무`·`휴대폰에서만 저장`) 없음.

## v2.6 검증 결과 (기능 커밋 `7c140f8`)
- 스크립트: `work/lvupbc-tests/check_v26.py local` / `live` (Playwright DPR 2 · 360×800 / 412×915 · 130% 글꼴 · 콘솔/페이지 오류 0 · 실패 요청 0 · 라이브 DB 쓰기 0)
- **로컬 93 / 93 PASS · 라이브 100 / 100 PASS**
- 인트로 오디오 `volumedetect`(웹본): 전체 **mean −23.6 dB / max −7.0 dB** · S1 0~4.30 −22.9/−8.8 · S2 4.30~7.60 −28.0/−9.7 · S2.5 7.60~12.00 −25.6/−9.6 · S3 12.00~15.40 −20.3/−7.3 · S4 15.40~19.50 −23.1/−8.5 · S5 19.50~25.47 −24.6/−9.5. S1 4.30s 경계 −38.3dB→4.30~4.35s −39.9dB(2~5kHz −45.1dB)로 깔끔히 끊김.
- 검수 시트 `downloads/lvupbc-v26-intro-qa.png` · 원본 `downloads/lvupbc-intro-v2.4.mp4` · 라이브 캡처 5장 `downloads/lvupbc-v26-live-{intro,video,step1-quest,step3-notice,step4-banner}-360.png` · 로그 `work/lvupbc-tests/v26_local.log` · `v26_live.log`.

---

# (이전) # LVUPBC Game Locker Room v2.5.3 — 인트로 사운드 다듬기(원본 v2.3 오디오 · 0.8초 페이드인 · -6dB · AAC 192k) · 초기 볼륨 0.65 · 🔊/🔇 음소거 토글(건너뛰기 왼쪽)

- 라이브: https://nowave1004.github.io/lvupbc-locker-/?v=20261228-v253#intro · 캐시 무효화 **`?v=20261228-v253`**
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: **`safe-20261228-lvupbc-audio`** (v2.5.3 작업 전 HEAD `c51d3e0`)
- 기능 커밋: **`d2adc38`** (v2.5.3)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지 `lvupbc_v24_screen` · STEP 2 열람 `lvupbc_v241_seen` · 사이버 코치 `lvupbc_v251_coach` · **인트로 영상 시청/건너뛰기(sessionStorage): `lvupbc_intro_seen_v252`**(v2.5.3에서도 키 유지) · 관리자 PIN `lvupbc_admin_pin_session` · 남기는 글 `lvupbc_note_v244`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#step4` (+ `?skipIntro=1`)

## v2.5.3 변경 사항 (정석 님 `ㄱㄱㄱㄱ` 승인 · 오디오·플레이어 UX만 · 나머지 100% 보존)

### 1. 인트로 오디오 재처리 (`assets/lvupbc-intro-v23-web.mp4`)
- 비디오 트랙은 기존 720p 경량본에서 **`-c:v copy` 무손실 복사**(패킷 MD5 `40ea8558…` 동일 · 1280×720 30fps H.264 High · 764프레임 · 화질 변경 0).
- 오디오는 뭉개진 112k 재인코딩 대신 **원본 `downloads/lvupbc-intro-v2.3.mp4`의 깨끗한 오디오**(AAC LC 48kHz 스테레오 193.6k)에서 새로 뽑음 → `afade=t=in:st=0:d=0.8` + `volume=-6dB` → **`AAC LC 48kHz 스테레오 192kbps`**(실측 193,344bps) · `-movflags +faststart`(moov 36 < mdat 29,169) · `-map_metadata -1`.
- 결과: 4,306,354 → **4,562,873바이트(4.35MiB)** · **25.4667초(25.47초) 동일**.
- 음량 실측(`volumedetect`): 전(=v2.5.2) mean **-17.6dB** / max **-0.9dB** → 후 mean **-23.8dB** / max **-7.5dB**(전체) · 0~5초 mean **-23.0dB** / max **-7.9dB**. 페이드인: 0.0~0.1s -42.8dB → 0.3~0.4s -30.3dB → 0.7~0.8s -22.0dB → 1.2~1.3s -23.9dB.

### 2. 플레이어 UX (`js/app.js` · `css/style.css`)
- 초기 재생: **`video.volume = 0.65`**(`INTRO_VOLUME`) · `muted = false` · `playsinline` 유지.
- 우상단 `건너뛰기 ›` **왼쪽 옆**에 **`🔊` / `🔇` 음소거 토글**(`#introVideoMute` · `.iv-mute` 실측 44×44px · `.iv-skip` 92.1×44px · 간격 8px · `.iv-actions` 우측 12px 고정 flex).
- 탭 시 `video.muted` 토글 → 아이콘 `🔊↔🔇` · `aria-label` `소리 끄기↔소리 켜기` · `aria-pressed` `false↔true` · 하단 안내 `소리와 함께 재생됩니다` ↔ `음소거됨 · 다시 누르면 소리가 켜집니다` 즉시 반영.
- 130% 글꼴 확대에서도 두 버튼 줄바꿈·겹침·넘침 0(음소거 44×44 · SKIP 109.3×44 · 간격 8px · 우측 여백 12px).
- `index.html` `?v=20261228-v253` ×3 · meta description `v2.5.3` · MP4 요청 `?v=20261228-v253` · `COPY.version 'v2.5.3'`.

### 3. 그대로 보존 (12/29~30 간담회 전 보호 구역)
- 영상 스트림 화질(비디오 패킷 MD5 일치) · 대문 배너(`a.nr-card` 79.8px) · 아바타 무대(452px) · STEP 1~4 로직 · 안건 1·2·3안·금액·품목 수 · Supabase 설정/RPC · SVG 원본(`sha256 63eec104…`) 무변경.

## v2.5.3 검증 결과 (기능 커밋 `d2adc38`)
- 스크립트: `work/lvupbc-tests/check_v253.py local` / `check_v253.py live` (Playwright DPR 2 · 360×800 / 412×915 · 130% 글꼴 확대 · 콘솔/페이지 오류 0 · 실패 요청 0 · 라이브 DB 쓰기 0)
- **로컬 184 / 184 PASS · 라이브 192 / 192 PASS**
- 영상 UX: `volume` 0.65 · `muted` false · `src …?v=20261228-v253` · 음소거 클릭 → muted true · 아이콘 🔇 · aria-label `소리 켜기` · aria-pressed true · 하단 안내 변경 · 재클릭 → 원복 · 130% 글꼴 겹침 0 · SKIP → `#step1` · `ended` 자동 입장 · `?skipIntro=1` · 오류 폴백 0.06초 모두 PASS.
- 라이브: `index.html`·`css`·`data`·`js` `?v=20261228-v253` HTTP 200 · **`assets/lvupbc-intro-v23-web.mp4?v=20261228-v253` HTTP 200 · `Content-Type: video/mp4` · `Content-Length: 4562873`**(로컬 파일과 일치) · 라이브 DB 읽기 전용 200.
- 라이브 스크린샷(`downloads/lvupbc-v253-live-video-360.png`) · 로컬 보조 캡처 `work/lvupbc-tests/v253shots/`(video · muted · 130%) · 로그 `work/lvupbc-tests/v253_local.log` · `v253_live.log`.
- 참고(정직 고지): 라이브 DB 실제 쓰기 0건(RPC는 route mock). 실기기(삼성 인터넷/카톡 인앱)에서의 실제 음량·소리 토글 육안·청취 확인은 별도다(iOS Safari는 `volume` 속성을 무시하고 시스템 볼륨을 따름).

## v2.5.2 변경 사항 (정석 님 `ㄱㄱㄱㄱ` 승인 · 기존 핵심 기능 100% 보존)

### 1. 대문(`#intro`) 슬림화
- 위 카드 `.intro-card`: 하단 `.intro-foot`(`v2.5.1 · 얼굴 사진은 이 기기에서만 처리돼요`) **대문에서만 제거** (STEP 4 `#lv-face` 모달의 `🔒 아이 얼굴 사진은 이 기기에서만 처리되며 서버로 전송·저장되지 않아요.` 안내는 그대로). `.intro-badge` `font-size 11px · padding 4px 10px`(높이 29.4→23.9px), 카드 패딩 `13px 16px 10px`→`10px 14px 10px`, h1/부제 여백 축소 → intro-card 223.5→184.1px.
- 아래 카드 `a.nr-card` — **A안 78px 슬림 산세**: 원본 `assets/narutr-card-horizon-boat.svg` 바이트 무변경(sha256 `63eec104…`), `.nr-art`를 `height: 38px; width: 100%; object-fit: cover; object-position: center 82%;` + 상단 22% 페이드 마스크로 크롭 → 산 능선·나룻배·부두·물결이 문구 바로 아래에 붙고 빈 베이지 여백 제거. `.nr-top` 여백/글자 크기 축소 → **a.nr-card 실측 176.7→79.8px** (360×800 · 412×915 동일).
- 결과: 360×800 대문에서 3D 아바타 무대가 308→452px(412×915는 567px)로 커져 머리~발까지 여유 있게 표시. 나·루터 문구·`target=_blank rel=noopener`·`https://narouter.kr/portfolio/` 이동 그대로.

### 2. v2.3 인트로 영상 경량본 · 재생 UX
- 원본 `downloads/lvupbc-intro-v2.3.mp4`(25.47초 · 19,282,589바이트 · 1920×1080) → **`assets/lvupbc-intro-v23-web.mp4`** (4,306,354바이트 = **4.11MiB** · 1280×720 · 30fps · H.264 High L4.1 · yuv420p · AAC LC 48kHz 스테레오 112.8kbps · 25.467초 · faststart moov 36 < mdat 29,169 · CRF 27 · preset slow · `-vf scale=1280:720:flags=lanczos,fps=30`).
- `[라커룸 들어가기]`(`data-intro-start`) 탭(사용자 제스처) → `#introVideoRoot` 전체화면 블랙/네이비(`#050b1a` + radial navy) 오버레이에서 `<video id="introVideoEl" playsinline preload="auto">` 재생. **소리 ON**(`muted=false, volume=1`) · 로드 중 스피너+`인트로 영상 준비 중…` · 하단 `소리와 함께 재생됩니다`.
- 우상단 **`건너뛰기 ›`**(`#introVideoSkip` · 실측 92.1×44px · fixed top 12px right 12px) 항상 표시 → 탭 시 정지·`removeAttribute('src')+load()` 초기화 후 `#step1`.
- 영상 `ended` → 자동으로 오버레이 닫고 `#step1`. 로드/재생 오류(`error`/`play()` reject) → 즉시 `#step1` 폴백(세션 기록 안 함).
- 같은 세션에서 이미 봤거나(`sessionStorage lvupbc_intro_seen_v252 = '1'`) `?skipIntro=1`이면 재생 없이 바로 `#step1`. 뒤로가기/`Esc` 시 오버레이 정리.
- `index.html` `?v=20261228-v252` ×3 · meta description `v2.5.2` · `COPY.version 'v2.5.2'`.

### 3. 그대로 보존 (12/29~30 간담회 전 보호 구역)
- 안건 1·2·3안 문구·금액·품목 수·투표 안내·`AGENDA_MEMO_DEFAULT` 무변경(`js/data.js` diff는 헤더 주석과 `COPY.version` 한 줄뿐).
- STEP 1~4 로직 · 사이버 코치 멘트 · Supabase 설정/RPC · `#lv-face` 개인정보 안내 · 3D 아바타·얼굴 합성 · 23종·4팀 데이터 무변경.
- `assets/narutr-card-horizon-boat.svg` 원본 바이트 무변경.

## v2.5.2 검증 결과 (기능 커밋 `d2ac4b2`)
- 스크립트: `work/lvupbc-tests/check_v252.py local` / `check_v252.py live` (Playwright DPR 2 · 360×800 / 412×915 · 130% 글꼴 확대 · 콘솔/페이지 오류 0 · 실패 요청 0 · 라이브 DB 쓰기 0)
- **로컬 173 / 173 PASS · 라이브 181 / 181 PASS**
- 실측: `.intro-foot` 0(대문 DOM) · `.intro-badge` 23.9px/11px/4px 10px · `.intro-card` 184.1px · **`a.nr-card` 176.7→79.8px** · `.nr-art` 38px cover `50% 82%` · stage 308→452px(360×800)/567px(412×915) · 머리~발 잘림 0 · 가로 오버플로 0 · 130% 글꼴 13화면(대문·STEP 1~4·안건·모달 포함) 오버플로/잘림/겹침 0.
- 영상 UX: 오버레이 360×800 전체 덮음 · readyState 4 · 1280×720 · 25.47초 · muted false/volume 1 · currentTime > 0 · SKIP 92.1×44 · `ended` 자동 입장 · 세션 재진입 시 즉시 `#step1` · `?skipIntro=1` 즉시 `#step1` · 로드 오류 폴백 0.06초 · 스피너 표시→재생 후 숨김 모두 PASS.
- 라이브: `index.html`·`css`·`data`·`js` `?v=20261228-v252` HTTP 200 · 자산 6종 HTTP 200 · **`assets/lvupbc-intro-v23-web.mp4` HTTP 200 · `Content-Type: video/mp4` · `Content-Length: 4306354`**(로컬 파일과 일치) · 라이브 DB 읽기 전용 `our` 11종·`b` 20종 200 · 전 흐름 PASS · 콘솔/페이지 에러 0 · 실패 요청 0.
- 라이브 스크린샷(`downloads/`, 3장): `lvupbc-v252-live-intro-360.png` · `lvupbc-v252-live-video-360.png` · `lvupbc-v252-live-step1-360.png`
- 로그: `work/lvupbc-tests/v252_local.log` · `v252_live.log` · 로컬 보조 캡처 `work/lvupbc-tests/v252shots/`
- 참고(정직 고지): 라이브 DB 실제 쓰기는 하지 않았고 RPC는 route mock으로 검증했다. 실기기(삼성 인터넷/카톡 인앱)에서의 소리 있는 자동재생·전체화면 영상 육안 확인은 별도다(코드상 사용자 제스처 직후 `play()` 호출 + `playsinline` + `muted=false`로 모바일 정책을 따른다). `인트로 다시 보기` 링크는 대문 아바타 공간 보호를 위해 넣지 않았다.

---

# (이전) # LVUPBC Game Locker Room v2.5.1 — 대문 2카드(라커룸 + 공식 나·루터 벡터 배너) · 공통 1줄 헤더 · 사이버 코치 3포즈 1회성 가이드 · STEP 2 해당 팀 배너 1개+3단 락커 배경 · STEP 3 LVUPBC 고유색+형광 -30% 지표/대비 3카드 · 안건 3카드→상세 팝업 + 무기명 투표 안내 배너→남기는 글 팝업

- 라이브: https://nowave1004.github.io/lvupbc-locker-/ · 캐시 무효화 **`?v=20261226-v251`**
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: **`safe-20261226-v2-5-1`** (v2.5.1 작업 전 HEAD `45ec3e8` — v2.5 README 커밋, origin에 태그 푸시 완료)
- 기능 커밋: **`7864dd7`** (v2.5.1)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지(sessionStorage): `lvupbc_v24_screen` · STEP 2 열람 상태(sessionStorage): `lvupbc_v241_seen` · **사이버 코치 완료 스텝(sessionStorage): `lvupbc_v251_coach`** · 관리자 PIN(sessionStorage): `lvupbc_admin_pin_session` · 남기는 글 캐시/폴백(localStorage): `lvupbc_note_v244`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#step4` (구 `#entry`는 `#step4` 별칭 · 모달 `#lv-item` `#lv-info` `#lv-face` `#lv-pin` `#lv-admin`)

## v2.5.1 변경 사항 (정석 님 최종 확정 · 기존 핵심 기능 100% 보존)

### 1. 공통 UI — 초깔끔 1줄 상단 헤더
- 기존 상단 큰 흰 진행 바(진행 막대 + `1 우리팀 / 2 타팀 / 3 비교·안건 / 4 입혀보기` 4탭)·`#quest` **통째로 삭제**, 전 스텝 하단 `우리 동네 알짜 정보 · 나·루터(나루TR) ↗` 알약 배너 **삭제**.
- 좌측 **`STEP N / 4` 컬러 알약 배지** + 중앙 **현재 화면/팀명** + 우측 **🔒** 만 남긴 1줄 헤더(`#topbar`, `rgba(244,247,252,.97)` + blur).
  - `STEP 1` / `STEP 3`·안건: `#1E40AF` · `STEP 2`: 현재 팀 톤 `A #475569` / `B #059669` / `C #B45309` · `STEP 4`: `#0F2656`.
  - 문구: `우리팀 라커룸` / `B팀 (MIDDLE) · 추천 균형`(팀별 `label · tabSub`) / `4팀 비교 · 안건` / `학부모 안건 시안 3종` / `자유 피팅 쇼룸`.

### 2. 대문 (`#intro`) — 2카드 분리 · 상단 `#faf9f5` 통일
- **위 카드 `.intro-card`**: `#faf9f5` · `LVUPBC · 웅상 레벨업 BC` · `우리 팀 라커룸` · `라커룸 들어가기` · `v2.5.1 · 얼굴 사진은 이 기기에서만 처리돼요`.
- **아래 카드 `a.nr-card`**: `#faf9f5` + **공식 벡터 `assets/narutr-card-horizon-boat.svg`**(원본 `work/naruteo/assets/card-horizon-boat.svg` 바이트 동일 사본, `viewBox 0 0 1200 430`) — 산세·나룻배·부두·안개 블루 하단 일러스트, `나·루터 NA+ROUTER` / `내 길과 사람을 잇는 고요한 공간` / `둘러보기 ›`. 탭 → `https://narouter.kr/portfolio/` 새 탭(`target=_blank rel=noopener`). 기존 무테 스탬프(`narutr-stamp-art.svg`)는 제거.

### 3. 사이버 코치 1회성 퀘스트 가이드 (3포즈 · 배경 흐림 · 노란 스포트라이트)
- 자산: `assets/cybercoach-pose1.png`(공손한 인사) · `pose2.png`(라커룸 안내) · `pose3.png`(손인사) — `downloads/lvupbc-cybercoach-pose*-cutout.png`를 800px 높이로 다운스케일, 가장자리 흰 바닥 잔영만 제거. `preloadAssets`에서 미리 로드.
- **`다시 안 보기` 없음 · 우상단 `건너뛰기`만**. 세션(`sessionStorage lvupbc_v251_coach`) 내 스텝당 1회, 해당 스텝에 들어올 때 자동 표시. `Esc`로도 닫힘.
- **STEP 1 (3화면)**: ① `pose1` 한 창에서 문장 3개 순차 전환(`안녕하세요, 학부모님. 레벨업 BC의 사이버 코치 인사드립니다.` → `새로운 도약을 준비하는 레벨업 BC에 맞추어 신규 시스템을 도입했습니다.` → `현재 우리 팀 상황을 한눈에 보실 수 있도록 라커룸을 준비했습니다.`) ② `pose2` + **`총 11종 보기 ⌄` 노란 스포트라이트**(실제 DOM 크리스프 클론 + 노란 링) ③ `pose3` + **점수 카드 3개 노란 스포트라이트**(`시작하기!`).
- **STEP 2 (1장)**: `pose2` · `1 / 1` · `좌우 화살표로 A·B·C팀을 비교해 보실 수 있습니다.` · `확인 ›`.
- **STEP 3 (2단계)**: `1 / 2` `이제 A·B·C팀과 우리 팀을 한눈에 비교해 드리겠습니다. 우리 팀 기준부터 보실 수 있습니다.` → `2 / 2` **지표 3개 스포트라이트 + 캐릭터/대화창을 지표 3개 아래로 배치 → 3번째 지표 글자 가림 0건** · `각 지표나 'A·B·C팀 대비'를 누르시면 차이점과 부족한 장비가 큰 팝업 창으로 열립니다.` · `비교 보기 ›`.
- **STEP 4 (1장)**: `pose3` · `1 / 1` · `이제 원하시는 장비를 자유롭게 입혀 보고 비교해 보실 수 있습니다. 아이 얼굴 사진도 기기 안에서만 합성됩니다.` · `입혀보기 ›`.
- 배치 규칙(`layoutCoach`): 스포트라이트 대상이 화면 아래쪽(STEP 1 `.cnt-open`/`.mini-stats`)이면 대화창을 그 **위에**, 위쪽(STEP 3 `.mcard` 3개)이면 대화창을 그 **아래에** 두고 캐릭터 높이를 가용 공간에 맞춰 자동 축소한다. 캐릭터 하단은 `margin-bottom:-74px`로 대화창 뒤에 숨겨 하반신·바닥 잔영이 보이지 않는다.

### 4. `STEP 1` (우리팀 라커룸) — 글씨 확대 + 블루 락커 좌우 풀 폭
- 배경 그대로 `locker-room-blue.png` 풀 폭 · `현재 우리팀 기본 구성` 필 · `앞/뒤` · 글러브/알벳 배트 플로팅 카드 · `우리팀 LVUPBC` · `총 11종 보기 ⌄` · 3대 지표(42·67·55점) · `다음 · 타팀 구경하기 ›`.
- 하단 카드 보조 라벨 확대: **`현재 N · 개인 N` 12px** · **지표 라벨 12px** · **점수 22px(단위 12px)** · **`품목 보기 ›` 11px** · **`총 N종 보기 ⌄` 14px** · 지표 카드 최소 높이 70px.

### 5. `STEP 2` (타팀 구경) — 해당 팀 배너 1개 + 좌우 `‹` `›` + 3단 락커 배경
- 상단 `A·B·C팀` 3탭(`.tswitch`/`.ttab`)·`안 봄/✓` 배지·`구경 완료 N/3` **삭제** → 아바타 위 **해당 팀 배너 1개**(`A팀 (LOW) · 1 / 3` 슬레이트 / `B팀 (MIDDLE) · 2 / 3` 그린 / `C팀 (HIGH) · 3 / 3` 앰버 #B45309).
- 좌우 `‹` `›`(`38px` 원형)로 전환 시 **헤더 배지 색·헤더 팀명 + 배너 + 배경 + 하단 카드(팀명·`현재/개인`·`총 N종`·3지표·다음 버튼)가 한꺼번에 전환**.
- **3단 배경**(`#bgBlue`/`#bgWood` 전환, 좌우 풀 폭): **A팀 = 락커 없음**(소프트 그라데이션 `#f8fafc→#e2e8f0` + 아바타 그림자 `drop-shadow 18px`), **우리팀·B팀 = 블루 락커**, **C팀 = 우드 락커**(`locker-room-wood.png`, 어둡게 톤 + 골드 앰비언스).
- 하단 카드 라벨 확대(팀명 13px·줄바꿈 허용, `현재 13 · 개인 7` **11.5px**).

### 6. `STEP 3` (4팀 비교 · 안건) — LVUPBC 고유색 유지 + 형광 -30% 스페셜 컬러
- **고유색 유지**: `STEP 3 / 4` 배지 `#1E40AF`, **우리팀 노란 배너**(`#FEF9C3` · `#FACC15` 테두리 · `우리팀 기준` `#1E40AF` 필 · `LVUPBC · 현재 11종` · `기본 유니폼 중심 · 개인 장비 비중 높음`), 하단 **`안건 시안 3종 보기 ›` `#1E40AF`**. 기존 `동의 안내(.agree-note)` 삭제.
- **지표 3카드** = 좌측 컬러 액센트 + 지표명·점수 + 우상단 **`비교 ›`** + **우리팀 막대** + **1줄 분석글**만. 누르면 4팀 비교 막대(우리팀 막대도 지표 스페셜 그라데이션)+우리팀 보유/미보유 품목 큰 모달.
  - `안전 지표` `linear-gradient(90deg, #00A584, #00AEDB, #2793C4)` · 숫자 `#006F68` (42점)
  - `팀 프라이드` `linear-gradient(90deg, #1B45A5, #4547A8, #763BAD)` · 숫자 `#3730A3` (67점)
  - `장비 채택도` `linear-gradient(90deg, #5C8F0F, #85A946, #B19C31)` · 숫자 `#487509` (55점)
- **타팀 대비 3카드**(`타팀 대비 차이 눌러서 보기`): `A팀 대비` `#015C8B` 테두리/글자 · `#E5F1F8` 바탕 `취미반 (9종)` `+10점` `차이 ›` / `B팀 대비` `#03694A` · `#DEF3EA` `추천 균형 (20종)` `-45점` / `C팀 대비` `#5628A6` `#EEE7F7` `풀세팅 (23종)` `-60점`. 누르면 대비 모달(우리팀 vs 해당 팀 · 차이 배지 · 더 가진 품목/상대만 가진 품목, 상대 컬럼도 같은 고유색).
- 360×800 한 화면 스크롤 0 (`.view-scroll.s3` 689/689).

### 7. `안건 시안 3종` (`#agenda`, 헤더 `STEP 3 / 4 · 학부모 안건 시안 3종`)
- `카톡 투표 문구 복사하기`·노란 배너 **없음**(코드·문구 0). 부제 `카드를 누르면 상세 품목·예상 비용이 크게 열려요`.
- **1·2·3안 카드**(`data-agenda`, 최종 시안 그대로 · 부족 종수·금액은 라이브 DB 실시간 계산):
  - `추천 ★` **1안 · 최소 보강 (안정)** — `A팀→기본 안전 확보 · +1종` · `헬멧·가드 등 필수 안전 장비 우선 추가`
  - `BEST` **2안 · 균형 표준 (권장)** — `B팀 기준 맞춤 · +9종` · `정식 시합 참가팀 수준 · 단체 룩과 안전 균형`
  - `HIGH` **3안 · 풀세팅 (전국 상위)** — `C팀 기준 맞춤 · +12종` · `원정·개인 장비 포함 · 팀 프라이드 극대화`
  - 각 카드 `상세 ›` → **큰 팝업**: `+N종` · 부족 품목/예상 합계(평균)/범위 · 추가 품목 타일(평균가) · 기준 안내. (1안 117,500원 50,000~185,000 · 2안 720,500원 464,000~983,000 · 3안 966,500원 645,000~1,298,000)
- 하단 **`학부모 의견 · 무기명 투표 안내` / `눌러서 전달 말씀 · 남기는 글 확인하기` / `보기 ›`**(#1E40AF 테두리) 1줄 배너 → 탭 시 **큰 팝업 `학부모님께 드리는 안내`**에 `전달 말씀 · 남기는 글`(`AGENDA_MEMO_DEFAULT` 또는 `🔒 관리자 [남기는 글]` 실시간 값) 표시. 600자 넘으면 팝업 내부 스크롤.
- 하단 CTA **`STEP 4 · 자유 피팅 쇼룸 ›`**(#0F2656) → `#step4` 직접. (구 `#entry` 입장 화면 제거, 해시는 `step4` 별칭 호환.)

### 8. `STEP 4` (자유 피팅 쇼룸) — 100% 보존 + `‹ 이전` 추가
- `STEP 4 / 4`(`#0F2656`) · `자유 피팅 쇼룸` · 블루 락커 풀 폭 · `앞/뒤` · `[‹ 이전][내 아이 얼굴 끼우기][초기화]` · 도크 4탭 `전체/의류/보호대/가방·소품`(11/4/5/2타일, 빈 탭 0) · 타일 1탭 착용/해제 · `ⓘ`/길게 누르기 상세 · **얼굴 사진 합성(기기 내 Canvas + `localStorage`만, 서버 전송 0)** 모두 그대로.

### 9. 그대로 보존한 핵심
- 진짜 3D 아바타·얼굴 합성, `🔒` 단일 관리자(PIN → 5탭 `우리팀/A팀/B팀/C팀/남기는 글` · 23종 체크 · `lvupbc_save_team`/`lvupbc_save_agenda_note`), `Supabase lvupbc_team_configs` 실시간 반영, `lvupbc_notes` 남기는 글, 뒤로가기 체인.

### 10. 버전·캐시
- `index.html` `?v=20261226-v251` ×3 · meta description `v2.5.1` · `COPY.version 'v2.5.1'` · 인트로 footer `v2.5.1` · css/js/data 헤더 v2.5.1.

## v2.5.1 검증 결과 (기능 커밋 `7864dd7`)
- 스크립트: `work/lvupbc-tests/check_v251.py local` / `check_v251.py live` (Playwright DPR 2 · 360×800 / 412×915 · 130% 글꼴 확대 · 콘솔/페이지 오류 0 · 실패 요청 0 · 라이브 DB 쓰기 0(쓰기 RPC는 route mock으로 가로채기))
- **로컬 153 / 153 PASS · 라이브 159 / 159 PASS**
- 로컬 확인 범위: 정적 검사(버전·자산 바이트 일치·삭제 항목 0·문구·색상·코치 멘트·코어 보존) / 대문 2카드·`#faf9f5`·공식 벡터 로드·새 탭 이동 / STEP 1 코치 3화면(문장 3개→`.cnt-open` 스포트라이트→`.mini-stats` 스포트라이트) + 스포트라이트 위 대화창 배치 + 세션 1회 / STEP 1 클린(라벨 확대 px 실측·모달 11/12·지표 모달) / STEP 2 코치 1장 + 배너 1개·3탭 0 + `›` C(우드 락커)·`‹` B·`‹` A(락커 없음·그림자) 동시 전환 + 하단 카드/헤더색 실측 / STEP 3 코치 1/2→2/2(지표 3개 스포트라이트·3번째 지표 가림 0 실측) + 3카드 색·그라데이션·점수 실측 + 대비 3카드 색 실측 + 모달 4종 + 1화면 스크롤 0 / 안건 3카드·상세 모달 3종(금액·품목 수) + 투표 안내 배너→남기는 글 팝업(기본문구→관리자 저장 실시간 값→비우면 기본문구) / 🔒 관리자(PIN·5탭·23종·`lvupbc_save_team` payload 11종·p_active 23키·토스트) / STEP 4 코치 + 4탭(4/5/2)·11타일·착용/해제·`ⓘ`·앞/뒤·초기화·얼굴 파일 주입→적용→새로고침 유지→빼기 / 뒤로가기 체인(step4→agenda→step3→step2→step1→intro) / 412×915 전 화면 / 130% 글꼴 확대 13화면(가로 오버플로·잘림·세로 스크롤·코치 겹침 0).
- 라이브 확인: `index.html`·`css`·`js` `?v=20261226-v251` HTTP 200 · 자산 6종 HTTP 200 · 라이브 DB 읽기 전용 `our` 11종·`b` 20종 200 · 라이브 실화면 전 흐름 PASS · 콘솔/페이지 에러 0 · 실패 요청 0.
- 라이브 스크린샷(`downloads/`, 15장): `lvupbc-v251-live-intro-360.png` · `-step1-coach-360.png` · `-step1-360.png` · `-step2-b-360.png` · `-step2-c-360.png` · `-step2-a-360.png` · `-step3-coach-360.png` · `-step3-360.png` · `-metric-modal-360.png` · `-compare-modal-360.png` · `-agenda-360.png` · `-agenda-modal-360.png` · `-note-modal-360.png` · `-step4-coach-360.png` · `-step4-360.png`
- 로그: `work/lvupbc-tests/v251_local.log` · `v251_live.log` · 로컬 보조 캡처 `work/lvupbc-tests/v251shots/`
- 참고(정직 고지): 라이브 DB 실제 쓰기(팀 저장·남기는 글 저장)는 라이브 데이터 보호를 위해 실행하지 않았고, 해당 RPC는 모두 route mock으로 검증했다. 실기기(삼성 인터넷/카톡 인앱) 육안 확인과 코치님/학부모 반응 확인은 별도다. `AGENDA` 3카드 문구·부제는 최종 확정 시안(`downloads/lvupbc-v251-agenda-step4-final.png`)을 따랐고, `+N종`은 라이브 DB 기준 실시간 계산값(1안 +1종·2안 +9종·3안 +12종)이다.

---

# (이전) LVUPBC Game Locker Room v2.5 — 대문 나·루터 무테 스탬프 + STEP 1·2 `총 N종 보기 ⌄`·3대 지표 카드(100점 만점 정수) + STEP 3 MY TEAM 배너 확대·44px+ 대비 칩·지표 카드(우리팀 막대+점수+1줄 분석+`타팀 비교 ›`)

- 라이브: https://nowave1004.github.io/lvupbc-locker-/ · 캐시 무효화 `?v=20261226-v25`
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261226-v2-5` (v2.5 작업 전 HEAD `0b8848b` — v2.4.5 README 커밋, origin에 태그 푸시 완료)
- 기능 커밋: `cc094e1` (v2.5)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지(sessionStorage): `lvupbc_v24_screen` · STEP 2 열람 상태(sessionStorage): `lvupbc_v241_seen` · 관리자 PIN(sessionStorage): `lvupbc_admin_pin_session` · 남기는 글 캐시/폴백(localStorage): `lvupbc_note_v244`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#entry` `#step4` (모달 `#lv-item` `#lv-info` `#lv-face` `#lv-pin` `#lv-admin`)

## v2.5 변경 사항 (정석 님 확정 사항만 · 기존 핵심 기능 100% 유지)

### 1. 대문(입구) — `나·루터 (NA+ROUTER)` 무테 스탬프
- v2.4.5 대문 구성 유지: 아바타 무대 · `LVUPBC · 웅상 레벨업 BC` 배지 · `우리 팀 라커룸` · `라커룸 들어가기` CTA · `v2.5 · 얼굴 사진은 이 기기에서만 처리돼요`.
- 하단에 **무테 스탬프** 추가 — 테두리·박스·배경 카드 없이(`border: 0` · `background: transparent` · `box-shadow: none`) 대문 배경에 은은하게 스며드는 워터마크.
  - 아트: `assets/narutr-stamp-art.svg` — 배경 사각형·그라데이션 없는 **흰색(#ffffff) 수묵 워터마크**(나룻배·삿갓 쓴 사공·부두·물결·옅은 산 능선, `viewBox 290 252 900 200` 크롭), CSS `opacity .92` + `radial-gradient` 페이드 마스크로 가장자리가 배경에 자연스럽게 번짐.
  - 문구: `나·루터` `NA+ROUTER` / `내 길과 사람을 잇는 고요한 공간` (배경 위 가독성용 부드러운 text-shadow).
  - 링크: `<a class="nr-stamp" href="https://narouter.kr/portfolio/" target="_blank" rel="noopener">` — **탭 시 새 탭으로 `https://narouter.kr/portfolio/` 연결**. 터치 영역 `min-height: 46px` · 가로 꽉 찬 무테 링크.
  - 대문에서는 기존 pill 푸터(`.app-naurutr`)를 `body.is-intro` 로 숨겨 스탬프 하나만 보이게 정리(다른 화면의 pill 푸터는 그대로).

### 2. `STEP 1` (우리팀) · `STEP 2` (타팀 구경) — 칩 숨김 + `총 N종 보기 ⌄` + 3대 지표 카드
- 평소에는 보유 품목 칩 목록(`.chips`)을 렌더하지 않고, **`총 N종 보기 ⌄` 버튼(`.cnt-open` · 높이 46px)** 과 **3대 지표 카드(`.ms` 버튼 3개 · 안전 지표 / 팀 프라이드 / 장비 채택도)** 만 표시.
- 지표는 **100점 만점 정수 통일** — 우리팀 `42점 · 67점 · 55점`(A `25 · 50 · 45`, B `100 · 92 · 100`, C `100 · 100 · 115`), `%`·소수점 없음.
- `총 N종 보기 ⌄` 또는 지표 카드를 누르면 **중앙 큰 인포창(`openModal('info', …, {center:true, sheetClass:'item-sheet info-sheet'})`)**:
  - `총 N종 보기` → 그 팀의 **보유 품목 / 미보유 품목** 타일 그리드(아이콘·이름·`보유`/`미보유` 배지) + 요약 `[총 N / 현재 / 개인 / 미보유]`. (우리팀: 보유 11 · 미보유 12 / A 9·14 / B 20·3 / C 23·0)
  - 지표 카드 → 그 팀의 점수 + 지표 설명 + **기준 품목의 보유/미보유 목록**(안전 7종 · 팀 프라이드 12종 · 장비 채택도 B팀 기준 20종) + 기준 안내 문구. STEP 2에서는 보고 있는 팀 기준으로 열림.
- 유지: STEP 2의 3팀 탭(`기본 시작` / `추천 균형` / `풀세팅`) · `구경 완료 N / 3` · `안 봄`→`✓` 배지 · 좌·우 `‹` / `›` 원형 화살표 · 하단 자동 다음 버튼 · STEP 1과 동일한 아바타 무대 크기/위치(오차 ≤ 0.1px, bcard 높이 231.9/231.8px).
- 헤더 pill은 `현재 8 · 개인 3`(총계는 버튼이 표시) · STEP 2 무대 pill 단위도 `우리팀 대비 +45점`처럼 **점**으로 통일.

### 3. `STEP 3` (`4팀 비교 분석`) — 배너 확대 · 44px+ 대비 칩 · 지표 카드 다이어트
- **노란 `MY TEAM · 우리팀 LVUPBC` 배너 확대**: `.hero-card` padding `10px 12px` · `MY TEAM` 11px · `우리팀 LVUPBC` 21px · `현재 8 · 개인 3` 11px.
- **`A팀 대비` · `B팀 대비` · `C팀 대비` 3칩 = `<button>` · 실측 48px 높이**(`min-height: 48px`, 44px+ 엄지 터치) — 2줄 구성(`A팀 대비` / `+10점 ▲` · `-45점 ▼` · `-60점 ▼`). 기본 상태엔 **점수 차이만** 표시.
  - 칩을 누르면 **중앙 비교 모달**: `우리팀 vs A팀 (LOW)` 등 · 양 팀 점수/종수 · 차이 배지(`+10점 ▲` / `-45점 ▼` / `-60점 ▼`) · **우리팀이 더 가진 품목** vs **상대팀만 가진 품목** 타일 그리드 + `함께 가진 품목 N종`.
  - 값: A `55점 vs 45점 · +10점` — 우리팀만 3종(츄리닝 상·하의·타자 헬멧) / A만 1종(스파이크) · B `55 vs 100 · -45점` — 우리팀만 0종 / B만 9종 · C `55 vs 115 · -60점` — 우리팀만 0종 / C만 12종.
- **3대 지표 카드(`.mcard`)** — 평소엔 **우리팀 막대 + 점수 + 1줄 분석글 + 우상단 `타팀 비교 ›` 버튼**만 표시(4팀 막대·가중치 숫자·소수점·% 0):
  - `🛡️ 안전 지표` **42점** — `타격·주루 시 부상을 막아 주는 보호대류가 아직 비어 있어요.`
  - `👑 팀 프라이드` **67점** — `유니폼·츄리닝이 탄탄해요. 동계 단체복까지 더하면 팀 이미지가 확 살아요.`
  - `📊 장비 채택도` **55점** — `정식 시합 참가팀(B팀) 기준 절반을 넘었어요. 필요한 것부터 채우면 좋아요.`
  - 분석글은 실제 `S.included.our` 기준 **조건부 문구**(보호대 100점/헬멧 없음/1~2종 남음, 유니폼 빈 상태/단체복 1종 남음, 채택도 50% 미만·100점·100점 초과 등).
  - 카드 또는 `타팀 비교 ›` 를 누르면 **중앙 모달**: **4팀 비교 막대**(우리팀 ★ 연파랑 강조 · 14px 막대 · 19px 점수 / 타팀 6px · 10.5px) + 지표 설명 + **우리팀 보유/미보유 품목** + 기준 안내.
  - 4팀 막대 값: 안전 `42 / 25 / 100 / 100점`(폭 41.7% · 25.2% · 100% · 100%) · 프라이드 `67 / 50 / 92 / 100점`(66.7% · 50% · 91.7% · 100%) · 채택도 `55 / 45 / 100 / 115점`(47.8% · 39.1% · 87% · 100%).
- `새 단체 장비 의견을 듣습니다 · 실제 투표는 카톡방 무기명(노출X)으로 진행됩니다.` 카드 · `[‹ 이전] [안건 시안 확인하기 ›]` · 나·루터 푸터 유지, **360×800 1화면 스크롤 0**(view-scroll 572/572).

### 4. 그대로 유지 (핵심 기능)
- 진짜 3D 아바타·얼굴 합성(기기 내 Canvas/localStorage만 · 서버 전송 0) · `STEP 4 무기한 자유 피팅 쇼룸`(4탭·11타일 전체·ⓘ 인포창·착용/해제·앞/뒤) · `안건 시안`(3안 카드 · 기본 남기는 글 · 600자 내부 스크롤) · `🔒` 단일 관리자(서버 PIN · 5탭 · 23종 체크 · `lvupbc_save_team`/`lvupbc_save_agenda_note`) · `Supabase lvupbc_team_configs` 단일 원본 실시간 반영.

### 5. 버전·캐시
- `index.html` `?v=20261226-v25` ×3(meta description `v2.5`) · `COPY.version 'v2.5'` · 인트로 footer `v2.5 · 얼굴 사진은 이 기기에서만 처리돼요` · `js/app.js`·`js/data.js`·`css/style.css` 헤더 버전 v2.5.
- `css/style.css` 헤더 주석 첫 `*/` 1곳 · 주석 균형 OK · `:root` 색상 변수 정상(`--blue #2563eb`).
- 130% 글꼴 확대 방어: STEP 2 B팀 제목(`.view-step2 .bc-head.compact h2`) 줄바꿈 허용으로 말줄임 잘림 제거.

### 실측 (Playwright DPR 2 · 360×800 / 412×915 · 로컬·라이브 동일)
| 항목 | 360×800 | 412×915 |
|---|---|---|
| 대문 무테 스탬프 | `a.nr-stamp` 332×46 · y 750–796 · border 0 · bg transparent · shadow none · 터치 후 새 탭 `https://narouter.kr/portfolio/` | 동일 |
| 대문 pill 푸터 | `display: none` (스탬프로 대체) | 동일 |
| STEP 1 무대 `.stage` | 236×354 (t 170.1) | — |
| STEP 1·2 하단 카드 `.bcard` | 231.9 / 231.8px (차이 0.1px) | — |
| STEP 1 `총 11종 보기 ⌄` 버튼 | `.cnt-open` 314×46 · 13.5px | 동일 |
| STEP 1 지표 카드 `.ms` | 100.7×60px ×3 · 42점/67점/55점 | 동일 |
| STEP 1 모달 `.list-sum` | 총 11 · 현재 8 · 개인 3 · 미보유 12 | 동일 |
| STEP 3 hero-card | 134.4px(h) · padding 10px 12px · h2 21px · mytag 11px | 동일 |
| STEP 3 대비 칩 `.dchip` | 48px ×3 · `+10점 ▲` / `-45점 ▼` / `-60점 ▼` | 48px ×3 |
| STEP 3 `.view-scroll.s3` scrollHeight / clientHeight | 572 / 572 (스크롤 0) | 687 / 687 (스크롤 0) |
| STEP 3 지표 카드 `.mcard` | 우리팀 막대 1줄(42%/67%/55%) · 19px 점수 · 14px 제목 · `타팀 비교 ›` 28px | 동일 |
| 4팀 막대(모달) | 안전 42/25/100/100 · 프라이드 67/50/92/100 · 채택도 55/45/100/115점 (14px/6px 막대) | 동일 |
| 130% 글꼴 확대(14개 화면·모달) | 가로 스크롤 0 · 화면/카드 밖 잘림 0 · 말줄임 잘림 0 (STEP 3 는 내부 세로 스크롤 642/563 허용) | — |

### 검증 결과 (v2.5 · 기능 커밋 `cc094e1`)
- 스크립트: `work/lvupbc-tests/check_v25.py local` / `check_v25.py live`
- **로컬 154 / 154 PASS · 라이브 161 / 161 PASS** (콘솔 오류 0 · 페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0 · DB 쓰기 RPC 0건)
- 대문: 무테 스탬프 무테 실측(border 0 · transparent · shadow none) · 문구 · 아트 로드 · 46px 터치 · 새 탭 `https://narouter.kr/portfolio/` 실측 · pill 푸터 숨김.
- STEP 1·2: 칩 0개 · `총 11종 보기 ⌄` 버튼 · 지표 42/67/55점(정수) · 모달 보유 11 / 미보유 12 · 지표 모달 3종(안전 보유 3/미보유 4 · 프라이드 8/4 · 채택도 11/9) · STEP 2 A/B/C 탭 `총 9 / 20 / 23종` · `구경 완료 N/3` · `‹›` 순환 · 다음 버튼 자동 전환 · STEP 1과 무대 크기·위치 동일.
- STEP 3: 배너 확대 실측 · 대비 칩 3개 48px(44px+) · 점수 차이만 표시 · 지표 카드 우리팀 막대+점수+1줄 분석 정확 · `타팀 비교 ›` 3개 · 1화면 스크롤 0 · 클리핑/겹침 0 · A/B/C 비교 모달(3/1 · 0/9 · 0/12종) · 4팀 막대 모달 3종 · 뒤로가기로 모달 닫힘.
- 회귀: 안건 시안(3안·무기명 안내·기본 남기는 글·1화면) · 입장 · STEP 4(4탭·11타일·착용/해제 토글·ⓘ 인포창·얼굴 스튜디오) · 🔒 관리자(PIN→5탭·23종 체크박스).
- 130% 글꼴 확대: intro·step1·step2(a/b/c)·step3·items/metric/compare 모달·step4·agenda 14개 화면 — 가로 스크롤 0 · 잘림 0.
- 라이브 서빙: `index.html` · `css/style.css?v=20261226-v25` · `js/data.js?v=20261226-v25` · `js/app.js?v=20261226-v25` · `assets/narutr-stamp-art.svg` HTTP 200 · `?v=20261226-v25` ×3 · 라이브 DB `GET lvupbc_team_configs` 200(`our` 11 · `b` 20, 읽기만).
- 라이브 스크린샷(`downloads/`, 360×800 @2x):
  - `lvupbc-v25-live-intro-360.png`
  - `lvupbc-v25-live-step1-360.png`
  - `lvupbc-v25-live-step2-360.png`
  - `lvupbc-v25-live-step3-360.png`
  - `lvupbc-v25-live-items-modal-360.png`
  - `lvupbc-v25-live-metric-modal-360.png`
  - `lvupbc-v25-live-compare-modal-360.png`
  - `lvupbc-v25-live-step4-360.png`
- 로그: `work/lvupbc-tests/v25shots/v25_local.log` · `v25_live.log` · 보조 스크린샷 `work/lvupbc-tests/v25shots/`

---

# (이전) LVUPBC Game Locker Room v2.4.5 — STEP 3 3개 지표 카드(`.mcard`) 분리 + `우리팀 ★` 강조(v3 시안) + 안건 시안 기본 `남기는 글` 교체 & 600자 오버플로 방어 + no-cache 메타

- 라이브: https://nowave1004.github.io/lvupbc-locker-/ · 캐시 무효화 `?v=20261223-v245`
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-4-5` (v2.4.5 작업 전 HEAD `f154efa` — v2.4.4 README 커밋, origin에 태그 푸시 완료)
- 기능 커밋: `1a1ff6b` (v2.4.5)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지(sessionStorage): `lvupbc_v24_screen` · STEP 2 열람 상태(sessionStorage): `lvupbc_v241_seen` · 관리자 PIN(sessionStorage): `lvupbc_admin_pin_session` · 남기는 글 캐시/폴백(localStorage): `lvupbc_note_v244`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#entry` `#step4` (모달 `#lv-item` `#lv-face` `#lv-pin` `#lv-admin`)

## v2.4.5 변경 사항

### 1. `STEP 3` (`4팀 비교 분석`) — 3개 지표 카드 분리 + `우리팀 ★` 강조 (v3 시안 `downloads/lvupbc-v2-4-5-step3-mockup-v3.png` 기준)
- 기존 통합 박스(`4팀 3대 지표 비교` `.cmp-card` · `.cgroup` · `.brow`/`.bl`/`.btrack`/`.bv`) 제거 → **3개의 독립된 흰 카드(`.mcard`)**로 분리:
  1. `🛡️ 안전 지표` — 우상단 배지 `부상 예방 · 상한 100%`
  2. `👑 팀 프라이드` — 우상단 배지 `유니폼 · 단체복`
  3. `📊 장비 채택도` — 우상단 배지 `B팀 기준 100%`
- 각 카드 4줄 중 **`우리팀 ★` 줄** 강조: 연파랑 배경 `#eff6ff` · `2px solid #93c5fd` 테두리 · `border-radius: 10px` · 그림자 · 라벨 **13px bold `#1d4ed8`** · 막대 **14px** (`linear-gradient(90deg, #2563eb, #1d4ed8)`) · 숫자 **17px bold `#1d4ed8`**.
- 타팀 3줄(`A팀 (취미반)` / `B팀 (시합팀)` / `C팀 (전국상위)`)은 차분하게: 라벨 `9px` `#64748b` · 막대 `6px` · 숫자 `9.5px` (`B팀` `#059669`, `C팀` `#334155`).
- 채택도 막대는 최대값(115% C팀) 기준 비례 폭: 우리 47.8% · A 39.1% · B 87% · C 100% (안전·프라이드는 100% 기준 그대로).
- `MY TEAM` 골드 히어로(델타 3칩 `A팀(취미) 대비 +10% ▲` / `B팀(시합) 대비 -45% ▼` / `C팀(상위) 대비 -60% ▼`)를 v3 시안처럼 압축(패딩 7/10/8 · h2 17px · dchip 9px)하고 `hero-sub` 문구를 제거해, `새 단체 장비 의견을 듣습니다` 카드 · `[‹ 이전] [안건 시안 확인하기 ›]` · `나·루터(나루TR) ↗` 푸터까지 **360×800 1화면(스크롤 0 · 겹침 0 · 잘림 0)**.

### 2. `안건 시안 확인` (`STEP 3-B`) — 기본 `남기는 글` 교체 + 600자 오버플로 방어
- 기본 안내문(`AGENDA_MEMO_DEFAULT` · DB 행 없음/빈 값 + 관리자 미작성 시 표시)을 아래 문구로 교체(문단 2개 · 4문장, 248자):
  ```
  내년부터 우리 팀이 전국대회 등 정식 대회에 참가하는 팀으로 도약을 앞두고 있습니다.
  동계 훈련과 시설 확장이 함께 진행되는 만큼, 무리하지 않고 순차적으로 준비하려 합니다.

  이번 논의는 그 첫걸음으로, 동계에 운동하는 아이들에게 필요한 부분부터 시합팀 기준에 맞춰 함께 고민해 보려 합니다.
  제 개인적인 생각으로는 3안 정도의 준비는 함께 해보면 어떨까 싶지만, 편하게 둘러보신 뒤 단톡방 무기명(노출X) 투표로 소중한 의견 남겨 주세요^^
  ```
- 기존 동작 그대로 유지: 🔒 관리자 `[남기는 글]`에서 새 문구를 입력해 `lvupbc_save_agenda_note` 서버 저장(또는 localStorage 폴백)하면 그 글이 기본값보다 최우선으로 표시.
- **오버플로 방어**: `.acard-note { flex: 1 1 auto; min-height: 0; display: flex; flex-direction: column; }` · `.note-body { flex: 1 1 auto; min-height: 0; max-height: 100%; overflow-y: auto; white-space: pre-line; word-break: keep-all; overflow-wrap: anywhere; font-size: 11px; line-height: 1.45; }` · 가는 스크롤바(4px) · `overscroll-behavior: contain`.
- 상단 카드 여백 미세 조정(agenda gap 5px · `.acard` padding 7px 11px · `.acard-note` 8px 11px · `.note-body` 7px 10px · `.note-head` margin-bottom 4px · h2 16px · ac-title 14px)으로 **기본 문구는 360·412 모두 내부 스크롤 0으로 완전히 읽힘**, 600자 장문은 `.note-body` 내부 스크롤로만 흐르고 `팀 여건에 맞춰 일괄 또는 순차 구비로 협의 진행합니다.` 와 겹침 0px.

### 3. no-cache 메타 (사용자 직접 동의 추가)
- `index.html` `<head>`에 `Cache-Control: no-cache, no-store, must-revalidate` · `Pragma: no-cache` · `Expires: 0` 메타 3줄 추가(기존 `?v=20261223-v245` 쿼리는 그대로 유지).

### 4. 버전·캐시
- `index.html` `?v=20261223-v245` ×3(meta description `v2.4.5`) · `COPY.version 'v2.4.5'` · 인트로 footer `v2.4.5 · 얼굴 사진은 이 기기에서만 처리돼요` · `js/app.js`·`js/data.js`·`css/style.css` 헤더 버전.
- `css/style.css` 헤더 주석 첫 `*/`는 헤더 끝 1곳 · 주석 균형 OK · `:root` 색상 변수 정상(`--blue #2563eb`).

### 실측 (Playwright DPR 2 · 로컬·라이브 동일)
| 항목 | 360×800 | 412×915 |
|---|---|---|
| STEP 3 `.view-scroll.s3` scrollHeight / clientHeight | 572 / 572 (스크롤 0) | 687 / 687 (스크롤 0) |
| STEP 3 `.mcard` 3개 높이 | 129.78 / 129.78 / 129.78 px | 동일 |
| STEP 3 우리팀 ★ 행 (배경·테두리·라벨·막대·숫자) | `rgb(239,246,255)` · 2px `rgb(147,197,253)` · 13px/900 · 14px · 17px/900 | 동일 |
| STEP 3 타팀 3줄 (라벨·막대·숫자) | 9px · 6px · 9.5px (B `#059669` · C `#334155`) | 동일 |
| 안건 `.acard` 3개 높이 (1안 / 2안 / 3안) | 116.44 / 74.58 / 74.58 px | 101.27 / 74.58 / 74.58 px |
| 안건 `.acard-note` 높이 | 221.09 px | 351.27 px |
| 기본 문구 `.note-body` scrollHeight / clientHeight | 177 / 177 (내부 스크롤 0) | 307 / 307 (내부 스크롤 0) |
| 600자(공백 포함·연속 한글) `.note-body` scrollHeight / clientHeight | 349 / 177 (내부 스크롤만) | 307 / 307 (한 화면) |
| `.acard-note` ↔ `.ag-note` 간격 / 겹침 | 5.0px / 0px | 5.0px / 0px |
| 안건 `.view-scroll` scrollHeight / clientHeight (기본·600자) | 572 / 572 | 687 / 687 |

### 검증 결과 (v2.4.5 · 기능 커밋 `1a1ff6b`)
- 스크립트: `work/lvupbc-tests/check_v245.py local` / `check_v245.py live`
- **로컬 331 / 331 PASS · 라이브 336 / 336 PASS** (콘솔 오류 0 · 페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0)
- STEP 3: `.mcard` 3개 · `.cmp-card`/`.hero-sub` 0 · 제목/배지/4줄 값 · 우리팀 ★ 강조 실측(배경 `#eff6ff`·2px `#93c5fd`·radius 10·그림자·13px 900 `#1d4ed8`·14px 그라데이션 막대·17px 900 `#1d4ed8` 숫자) · 타팀 9px/6px/9.5px · B/C 색 · 채택도 비례 막대 · 1화면 스크롤 0 · 클리핑/겹침 0 · 버튼 2개·푸터 화면 안.
- 안건 시안: 기본 문구 4문장 정확히 노출(문단 2개) · `.note-body` 11px/1.45/pre-line/keep-all/anywhere/overflow-y auto/max-height 100% · 기본 문구 내부 스크롤 0 · 600자(공백 포함 저장값 + 공백 없는 연속 한글 localStorage 주입) 모두 `.note-body` 내부 스크롤로 흡수 · `.acard-note` ↔ `.ag-note` 겹침 0px · `팀 여건에 맞춰…` 유지 · 관리자 `[남기는 글]` 저장 mock RPC `lvupbc_save_agenda_note` payload 일치 · 저장 직후·새로고침 후 반영 · 폴백·local_only 보존 유지.
- 회귀: `--blue === #2563eb` · STEP 1/A/B/C 스테이지·하단 카드 크기 오차 ≤ 2px · STEP 4 색 · 스모크(인트로→1→2→3→안건→입장→4 · 풀오버 토글 · 뒤로가기 체인 · 관리자 창 5탭 23종 체크박스) 통과.
- no-cache: `index.html` `<head>`에 메타 3줄 존재(로컬·라이브 서빙 모두 확인).
- 라이브 DB: `GET lvupbc_team_configs` 200 읽기만(`our` 11 · `b` 20) · `GET lvupbc_notes`는 404(PGRST205 = SQL 미실행) → 기본 문구 표시 · RPC는 전부 route mock = **라이브 DB 쓰기 0건**(메모 저장 mock 3회: admin 1 + fallback 2).
- 라이브 서빙: `index.html` · `css/style.css?v=20261223-v245` · `js/data.js?v=20261223-v245` · `js/app.js?v=20261223-v245` HTTP 200 · `?v=20261223-v245` ×3 · 라이브 data/app/css에 v2.4.5 반영.
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-4-5-live-step3-360.png`
  - `lvupbc-v2-4-5-live-agenda-360.png`
- 로그: `work/lvupbc-tests/v245_local.log` · `v245_live.log` · 보조 스크린샷 `work/lvupbc-tests/v245shots/`

---

# (이전) LVUPBC Game Locker Room v2.4.4 — 안건 시안 중립화(1안) + `4안`→`전달 말씀 · 남기는 글` 큰 카드 + 🔒 관리자 [남기는 글] 입력·Supabase 서버 저장

- 라이브: https://nowave1004.github.io/lvupbc-locker-/ · 캐시 무효화 `?v=20261223-v244`
- 저장소: https://github.com/nowave1004/lvupbc-locker-
- 복원점 태그: `safe-20261223-v2-4-4` (v2.4.4 작업 전 HEAD `2c11ce8` — v2.4.3 README 커밋, origin에 태그 푸시 완료)
- 기능 커밋: `decd89a` (v2.4.4)
- 배포: `main`과 `gh-pages` 브랜치가 같은 커밋을 가리킵니다(GitHub Pages는 `gh-pages`에서 자동 배포). 수정 시 `git push origin main && git push origin main:gh-pages`.
- 저장 키: `lvupbc_v24` · 화면 유지(sessionStorage): `lvupbc_v24_screen` · STEP 2 열람 상태(탭 전용, sessionStorage): `lvupbc_v241_seen` · 관리자 PIN(탭 전용, sessionStorage): `lvupbc_admin_pin_session` · 남기는 글 캐시/폴백(localStorage): `lvupbc_note_v244`
- 라이브 주소 해시: `#intro` `#step1` `#step2` `#step3` `#agenda` `#entry` `#step4` (모달 `#lv-item` `#lv-face` `#lv-pin` `#lv-admin`)
- Supabase SQL(새 메모 테이블·RPC 1회 실행): `documents/lvupbc-note-setup.sql` — 기존 `lvupbc_settings`·`lvupbc_team_configs`·`lvupbc_save_team`·`lvupbc_admin_set_pin`은 건드리지 않음 · idempotent · pglast 파싱 OK(20 statements)

## v2.4.4 변경 사항

### 1. `안건 시안 확인` (STEP 3-B) — 1안 중립화 + 4안 제거
- **1안 · 일괄 구비**: `.acard.primary` · `.ac-badge.on` 강조 클래스 제거 → 2안·3안과 **완벽히 동일한 기본 흰 카드**(테두리·배경·그림자·배지 색 실측 동일). `B팀 대비 차액 9종` · `부족 9종 · 예상 합계 720,500원 (464,000~983,000원)` 실시간 계산은 그대로.
- **2안 · 동계 풀세트 / 3안 · 보온+이동**: 기존 내용·금액(`약 34만~57만원` / `약 19만~32만원`) 그대로.
- **4안 · 부담 최소(`야구가방(백팩) 단독 우선 진행`) 완전 제거** — data.js `AGENDA` 3안만 유지(코드·화면 `4안`/`부담 최소`/`단독 우선 진행` 0건).
- 그 자리에 **`전달 말씀 · 남기는 글` 큰 카드(`.acard-note`)** · `flex: 1 1 auto; min-height: 150px` · 좌상단 배지 `전달 말씀 · 남기는 글` · 우상단 `학부모회 안내`(관리 문구 없음) · 본문 `.note-body`(`white-space: pre-line; word-break: keep-all;`).
- 저장 글이 없을 때 기본 안내문:
  ```
  학부모님들께서 편하게 보시고 단톡방 무기명 투표에 자유롭게 의견 남겨 주세요.
  궁금한 점이나 의견 있으시면 언제든 말씀 부탁드립니다.
  ```
- 하단 고정 문구 **`팀 여건에 맞춰 일괄 또는 순차 구비로 협의 진행합니다.`** 그대로 유지.
- 일정(fit): 360×800 · 412×915에서 한 화면에 다 들어감(스크롤 0 · 가로 오버플로 0 · 겹침 0).

### 2. 🔒 단일 관리자 창 — `[남기는 글]` 탭 추가 (탭 5개)
- 관리자 창 상단 탭: `우리팀 / A팀 / B팀 / C팀 / 남기는 글` — 5열 1줄(360px에서 각 62px · 글자 잘림 0 · 시트 가로 넘침 0). 팀 탭 4개의 23종 체크박스·`[서버 저장]`은 그대로.
- `[남기는 글]` 탭: `<textarea id="adNote" maxlength="600">`(높이 176px · 6~8줄) · 글자 수 표시 `0 / 600` · **`[☁️ 메모 서버 저장]`** 버튼.
- 저장 성공 시 `lvupbc_notes`(id=`agenda`) 반영 + 상태 즉시 갱신 + `안건 시안` 카드 바로 갱신 + `localStorage(lvupbc_note_v244)` 캐시 · 성공 안내 `저장 완료! 학부모님 화면에 바로 반영됐어요.`
- **미설치 폴백**: RPC/테이블이 아직 없을 때(404 · PGRST202 · PGRST205 · 42P01 · 42883)는 조용히 `localStorage`에 저장하고 `서버 메모 설정 SQL 실행 후 전원 공유돼요. (지금은 이 기기에만 저장됐어요)` 안내. 폴백 글(`local_only`)은 서버 행이 빈 값이어도 새로고침 후 보존.
- 서버 읽기: `GET /rest/v1/lvupbc_notes?id=eq.agenda&select=id,body,updated_at` → 있으면 즉시 표시(다른 기기·학부모님 폰에도 반영).
- PIN 검증·실패 5회/5분 잠금은 기존 `lvupbc_settings`(bcrypt) 로직을 `lvupbc_save_agenda_note` RPC가 그대로 재사용. 문구는 앞뒤 공백 제거 후 600자 절단.

### 3. Supabase SQL — `documents/lvupbc-note-setup.sql`
- `public.lvupbc_notes (id text primary key, body text not null default '', updated_at timestamptz not null default now())` · 기본 행 `id='agenda'`.
- RLS 켜기 · `anon, authenticated`는 `SELECT`만 (`lvupbc_notes_public_read`) · INSERT/UPDATE/DELETE 권한 회수.
- `public.lvupbc_save_agenda_note(p_pin text, p_note text)` (`security definer`, `search_path = public, extensions`, `grant execute ... to anon, authenticated`).
- 여러 번 실행해도 안전(idempotent). 실행 후 `notify pgrst, 'reload schema'` + 확인용 SELECT 1행(`note_table=1 · note_function=1 · note_row=1 · note_pin_state`).

### 4. 버전·캐시
- `index.html` `?v=20261223-v244` ×3(meta description `v2.4.4`) · `COPY.version 'v2.4.4'` · 인트로 footer `v2.4.4 · 얼굴 사진은 이 기기에서만 처리돼요` · `js/app.js`·`js/data.js`·`css/style.css` 헤더 버전.
- `css/style.css` 헤더 주석 첫 `*/`는 6번째 줄 1곳 · 주석 균형 OK · `:root` 색상 변수 정상.

### 실측 (Playwright DPR 2 · 360×800 / 412×915 · 로컬·라이브 동일)
| 항목 | 360×800 | 412×915 |
|---|---|---|
| 안건 카드 3개 높이 (1안 / 2안 / 3안) | 121.5 / 79.4 / 79.4 | 106.1 / 79.4 / 79.4 |
| `.acard-note` 높이 (min-height 150) | **199.6px** | **330.0px** |
| `.view-scroll` scrollHeight / clientHeight | 572 / 572 (스크롤 0) | 687 / 687 (스크롤 0) |
| 하단 문구 → 버튼 → 나·루터 푸터 | ag-note 687–702 · foot 706–766 · footer 766–800 | ag-note 802–817 · foot 821–881 · footer 881–915 |
| 1안 vs 2·3안 스타일 | 테두리·배경·그림자·배지 색 **전부 동일** | 동일 |
| 관리자 5탭 (360) | 각 62px · 1줄(y 동일) · 줄바꿈/잘림/넘침 0 | — |
| textarea 높이 · 카운터 | 176px · `0 / 600` → `67 / 600` | — |

### 검증 결과 (v2.4.4 · 기능 커밋 `decd89a`)
- 스크립트: `work/lvupbc-tests/check_v244.py local` / `check_v244.py live`
- **로컬 172 / 172 PASS · 라이브 177 / 177 PASS** (콘솔 오류 0 · 페이지 오류 0 · 실패 요청 0 · 가로 오버플로 0)
- 안건 시안: `.acard` 3개 · `.acard.primary` 0 · `.ac-badge.on` 0 · 1·3안 스타일 = 2안 동일 · 4안/단독 가방 문구 0 · 기본 안내문 2줄 · `.acard-note` 199.6/330.0px(≥150) · `팀 여건에 맞춰 일괄 또는 순차 구비로 협의 진행합니다.` 유지 · 클리핑/겹침 0 · 360·412 한 화면.
- 관리자 [남기는 글]: PIN 1234 → 5탭 1줄 → textarea maxlength 600 · height 176 · `0 / 600` → `67 / 600` → `[☁️ 메모 서버 저장]` → mock RPC `lvupbc_save_agenda_note` payload `{p_pin:'1234', p_note}` 일치 → `저장 완료!` → 모달 뒤 안건 시안 `.note-body` 즉시 갱신 → 닫힘 → 새로고침 후 로컬 캐시로 유지 → 재열람 시 textarea 미리 채움.
- 폴백: mock 404/PGRST202 → `localStorage` 저장 · `서버 메모 설정 SQL 실행 후 전원 공유돼요` 안내 · 600자 본문도 가로 넘침 0 · 서버 빈 행에서도 local_only 글 보존.
- 회귀: `--blue === #2563eb` · STEP 1/A/B/C 크기·위치 오차 ≤ 2px · STEP 4 색 · 스모크(인트로→1→2→3→안건→입장→4·풀오버 토글·뒤로가기 체인·관리자 창 23종) 유지.
- 라이브 서빙: `index.html` · `css/style.css?v=20261223-v244` · `js/data.js?v=20261223-v244` · `js/app.js?v=20261223-v244` HTTP 200 · `?v=20261223-v244` ×3 · 라이브 JS에 v2.4.4 기능 반영.
- 라이브 DB: `GET lvupbc_team_configs` 200 읽기만(`our` 11종 · `b` 20종 · 1안 차액 9종 720,500원) · `GET lvupbc_notes`는 아직 404(PGRST205 = SQL 미실행) → 기본 안내문 표시·저장 시 폴백. RPC는 전부 route mock = **라이브 DB 쓰기 0건**.
- 라이브 스크린샷(`downloads/`):
  - `lvupbc-v2-4-4-live-agenda-360.png`
  - `lvupbc-v2-4-4-live-admin-note-360.png`
- 로그: `work/lvupbc-tests/v244_local.log` · `v244_live.log` · 보조 스크린샷 `work/lvupbc-tests/v244shots/`

---

# (이전) LVUPBC Game Locker Room v2.4.3 — [P0 핫픽스] `style.css` 헤더 주석 조기 종료 토큰 제거 → `:root` 색상 변수 복구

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
