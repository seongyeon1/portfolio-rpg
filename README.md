# Seongyeon Kim — Interactive Portfolio (Kirby's Quest RPG)

> Top-down 픽셀 RPG로 커리어와 프로젝트를 탐험하는 단일 페이지 웹앱

[![Live Demo](https://img.shields.io/badge/Live_Demo-Play-FFA6C4?style=flat-square&logo=html5&logoColor=white)](https://seongyeon1.github.io/portfolio-rpg/)
[![Email](https://img.shields.io/badge/Email-ksy974498%40gmail.com-EA4335?style=flat-square&logo=gmail&logoColor=white)](mailto:ksy974498@gmail.com)
[![GitHub](https://img.shields.io/badge/GitHub-seongyeon1-181717?style=flat-square&logo=github&logoColor=white)](https://github.com/seongyeon1)

---

## 컨셉

별 모양 아이콘이 떠있는 표지판(=커리어), 그 옆에 책 받침대(=프로젝트 디테일)가 놓인 평화로운 마을. 커비를 닮은 캐릭터가 6개 회사·과정을 돌며 별을 모으면 하단 다이얼로그로 그 시기 이야기를, 책 받침대로 그 시기에 한 프로젝트의 KPI·아키텍처·스택을 풀스크린 모달로 볼 수 있습니다.

[Kaboom.js 3000](https://kaboomjs.com/) 위에 자체 모듈로 짜여진 No-Build 포트폴리오. **빌드 도구 0개**, 단일 HTML + ES Modules + CDN.

---

## 🔒 NDA Notice

이 저장소는 일반에 공개된 버전입니다. 일부 클라이언트 프로젝트의 **회사명 / 사내 시스템명 / 절대 KPI 수치 / 스크린샷**은 NDA 보호 차원에서 공개용 데이터에서 익명화됐습니다. 원본 데이터와 치환 사전은 배포 파일에 포함하지 않습니다.

| 보호 대상 | 처리 |
|----------|------|
| 클라이언트 회사명 | "금융사 A" · "Consumer 대기업" · "Enterprise B" 등 일반화 |
| 사내 시스템·서비스명 | "사내 AI 플랫폼" · "도메인 특화 AI" · "챗봇 서비스" 등 |
| 화폐 절대값 / 절대 점수 | "수억원/년 규모" · "내부 평가 우수" 등 |
| 클라이언트 UI 스크린샷 | `[ REDACTED ]` placeholder SVG |
| 일반 임팩트 비율 (`70%↓`, `92%`) | 그대로 유지 |
| 기술 스택 / 본인 역할 / 기간 | 그대로 유지 |

상세 자료가 필요하시면 이메일로 연락주세요 — 면접·평가 목적으로 마스킹 해제된 풀버전을 별도 공유드립니다.

공개 데이터는 `game/data/{projects,quests,profile}.js`에 직접 저장합니다. 비공개 원문이나 복원 스위치를 이 저장소에 추가하지 마세요.

**이력 주의:** 이 변경은 현재 파일만 정리합니다. 과거 커밋·포크·캐시의 원문까지 삭제하지는 않습니다. 기존 이력 정리는 별도 검토가 필요합니다.

---

## 데모

```bash
git clone https://github.com/seongyeon1/portfolio-rpg.git
cd portfolio-rpg
python3 -m http.server 8000
# 브라우저에서 http://localhost:8000/
```

> ES Modules는 `file://` 직접 열기를 지원하지 않으므로 로컬 HTTP 서버가 필요합니다. `npx serve`나 VS Code Live Server도 동일하게 동작합니다.

---

## 이번 UX 개선

- 첫 화면: 대표 프로젝트 3개, 전체 프로젝트, 이메일·GitHub·LinkedIn 바로가기
- 게임 없이 프로젝트 열람: `game/portfolio.js`는 Kaboom/WebGL과 독립적으로 동작
- 탐험: 미니맵·가장 가까운 미수집 별 안내·별 획득 피드백
- 마을: 중앙 분수 광장, 강과 두 다리, 경력별 건물 6개, 연결 산책로. 나무·꽃·물결 장식 복구 및 균일한 30×22 격자
- 지도 검사: 경계/너비/모든 표지판·책 도달성 + `tests/map-browser.mjs`의 실제 키보드 경로 이동·강 충돌 검사
- 모바일: 길게 누르는 방향 패드, 대화/다음/프로젝트 버튼, 세로·가로 화면 대응
- 저장: 완료한 별만 이 브라우저의 localStorage에 저장. 새로고침 후 시작 위치에서 이어서 탐험하며, 위치·읽던 페이지는 저장하지 않음. 저장 거부 시에도 탐험 가능
- 접근성: Tab은 기본 포커스 이동, I로 자기소개, 모달 포커스 순환·복귀, reduced-motion CSS

## 검증

```bash
node --test tests/data.test.mjs
# 테스트 전 별도 터미널에서 python3 -m http.server 8765 --bind 127.0.0.1
# Playwright 설치 환경에서:
PLAYWRIGHT_MODULE=/absolute/path/to/playwright-core/index.mjs CHROME_EXECUTABLE=/path/to/chrome node tests/browser.mjs
```

## 주요 기능

- **Top-down RPG 월드** — 30×22 타일맵, 풀·꽃·나무·물·구름이 살아 움직이는 픽셀 월드, 커비형 플레이어 (walk·eye-tracking·blink·점프 spin)
- **커리어 다이얼로그** — 표지판 옆에서 SPACE → 타이프라이터 다이얼로그. 별 6개 모으면 ENDING + 연락처 노출
- **프로젝트 모달** — 책 받침대 SPACE → 카드 그리드 → 상세 뷰 (Hero · KPI · Stack · Problem/Approach/Result/Insights · Mermaid 아키텍처 · 갤러리). 같은 시기 프로젝트는 탭 스트립으로 1클릭 점프
- **STATUS 패널 (캐릭터 시트)** — I 키로 풀스크린, 4탭 (STATUS · EDU · CERTS · AWARDS)

---

## 조작법

| 키 | 동작 |
|----|------|
| `←` `↑` `↓` `→` | 캐릭터 이동 |
| `SPACE` / `ENTER` | 별 받기 / 다이얼로그 다음 / 모달 열기 |
| `E` | 다이얼로그 중 프로젝트 상세 모달로 점프 |
| `I` | STATUS 패널 토글 |
| `ESC` | 모달·라이트박스·STATUS 닫기 |
| `1` `2` `3` `4` | STATUS 패널 탭 직접 점프 |
| 모달 내 `←` `→` | 이전/다음 프로젝트 |
| 모달 내 `Backspace` | 그리드 카드 뷰로 복귀 |

---

## 기술 스택

| 영역 | 사용 |
|------|------|
| 게임 엔진 | [Kaboom.js 3000](https://kaboomjs.com/) (CDN) |
| 다이어그램 | [Mermaid 10](https://mermaid.js.org/) (CDN) |
| 폰트 | Press Start 2P · Galmuri11 · Pretendard Variable · JetBrains Mono |
| 모듈 | Native ES Modules (No bundler) |
| 빌드 | None — 단일 HTML 진입, 정적 호스팅으로 충분 |

빌드 도구 없이 정적 호스팅만으로 동작합니다 (GitHub Pages · Vercel · Netlify · Cloudflare Pages 모두 가능).

---

## 프로젝트 구조

```
.
├── index.html                      # 진입점 (마크업 + <link>/<script type="module">)
├── styles/
│   ├── base.css · title.css · hud.css · modal.css · status.css
├── game/
│   ├── main.js · state.js · helpers.js · error-toast.js · palette.js · player.js
│   ├── data/
│   │   ├── map.js                  # 30×22 타일맵 + TILE 상수
│   │   ├── quests.js               # 6개 표지판 (시기·다이얼로그·projectIds)
│   │   ├── projects.js             # 프로젝트 12+ (KPI·stack·sections·mermaid·images)
│   │   ├── profile.js              # STATUS 데이터 (identity·skills·edu·certs·awards)
│   ├── world/                      # tiles · signs · stones · clouds
│   └── ui/                         # dialog · projectModal · statusPanel · overlays
└── assets/
    └── _redacted.svg               # 클라이언트 스크린샷 placeholder
```

---

## License & Credits

- 콘텐츠 (텍스트·프로젝트 데이터): © 2026 Seongyeon Kim. All rights reserved.
- 코드 구조: 학습·재사용 가능. 본인 이름·콘텐츠 교체 후 사용 시 출처 표기 부탁드립니다.
- 외부 의존: Kaboom.js (MIT) · Mermaid (MIT) · Press Start 2P (OFL) · Galmuri11 (OFL) · Pretendard (OFL)

---

## Contact

- **Email** — ksy974498@gmail.com
- **GitHub** — [seongyeon1](https://github.com/seongyeon1)
- **LinkedIn** — [seongyeon1](https://www.linkedin.com/in/seongyeon1/)

### 모바일 이동·화면 크기 회귀 검사

모바일에서는 화면을 누른 채 원하는 방향으로 드래그하거나 방향 버튼을 길게 눌러 이동합니다. 손을 떼거나 터치가 취소되면 멈춥니다. 화면 회전·주소창 높이 변화 시 캔버스와 WebGL 렌더 크기는 Kaboom의 ResizeObserver가 함께 갱신합니다.

`tests/mobile-runtime.mjs`는 Chromium과 WebKit에서 드래그/해제/취소, DPR 3의 세로↔가로·높이 변경, 모달 정지/복귀, 방향 버튼을 검사합니다. `PLAYWRIGHT_MODULE`, `CHROME_EXECUTABLE`, `TEST_URL` 환경 변수는 기존 브라우저 검사와 동일하며, 기본 테스트 주소는 `http://127.0.0.1:8766`입니다. WebKit 브라우저 설치가 필요합니다. Chromium은 네이티브 터치 주입, WebKit은 합성 PointerEvent와 마우스 입력을 사용하므로 실제 iPhone 검증을 대체하지 않습니다.
