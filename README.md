[README.md](https://github.com/user-attachments/files/36992559/README.md)
[README.md](https://github.com/user-attachments/files/36949776/README.md)
# Figma Event Studio

피그마(Figma)에 작성된 이벤트 기획서 링크를 붙여넣으면 기획서 내용과 컨셉에 맞춰 **실제 웹 퍼블리싱 가능한 HTML/CSS 이벤트 페이지**를 AI로 생성하고, 완성된 화면을 **피그마 캔버스에 편집 가능한 프레임으로 복사**할 수 있는 운영 디자인 툴입니다.
# Figma Event Studio

피그마(Figma)에 작성된 이벤트 기획서 링크를 붙여넣으면 기획서 내용과 컨셉에 맞춰 **실제 웹 퍼블리싱 가능한 HTML/CSS 이벤트 페이지**를 AI로 생성하고, 완성된 화면을 **피그마 캔버스에 편집 가능한 프레임으로 복사**할 수 있는 운영 디자인 툴입니다.

## 주요 기능

1. **피그마 기획서 자동 추출 (와이어프레임 / 문서형 / 자유형 모두 지원)**
   - Figma 공유 링크(`design`, `file`, `board`, `slides`, `?node-id=...`)를 입력하면 Figma REST API로 섹션 계층, 텍스트(제목/소제목/본문/캡션), 스티커 메모, 기획자 코멘트, 그리고 프레임 썸네일 이미지까지 추출합니다.
   - 추출된 기획서는 좌측 에디터에서 바로 수정·보완할 수 있습니다.
2. **컨셉 맞춤형 AI 이벤트 페이지 생성 (HTML/CSS)**
   - Google Gemini(멀티모달 이미지+텍스트 분석 지원), OpenAI, Anthropic Claude 중 선택해 연동할 수 있습니다.
   - API 키가 없어도 내장된 **로컬 데모 엔진**과 **3종의 한국어 샘플 기획서**로 전체 워크플로우를 즉시 체험할 수 있습니다.
   - 생성 후 자연어로 부분 수정 요청(예: "히어로를 딥그린 톤으로 바꾸고 쿠폰 강조해줘")하거나 `HTML / CSS 코드` 탭에서 코드를 직접 편집해 실시간 반영할 수 있습니다.
3. **완료된 화면을 피그마 캔버스에 프레임으로 생성 (2가지 방식 지원)**
   - **방법 1 (설치 없이 즉시)**: 상단 `Figma에 바로 복사 (Cmd+V)` 클릭 → 피그마 캔버스에서 바로 `Cmd + V` → 섹션별 그룹, 배경/그라데이션, 보더, 텍스트가 편집 가능한 레이어로 생성됩니다.
   - **방법 2 (100% 네이티브 프레임)**: 동봉된 `figma-plugin/` 플러그인을 Figma에 1회 등록 → 웹 툴에서 `플러그인 JSON 복사` → Figma 플러그인에 붙여넣기 → 네이티브 `FRAME`, `RECTANGLE`, `TEXT`, `DROP_SHADOW`, `GRADIENT_LINEAR`로 완벽하게 생성됩니다.

## 실행 방법

### 1) 로컬에서 바로 실행

외부 패키지 설치(`npm install`) 없이 Node.js 20+ 환경에서 바로 실행됩니다.

```bash
node server.mjs
```

브라우저에서 `http://localhost:3456` 을 열어 사용하세요.

### 2) GitHub Pages로 웹에 바로 배포

이 저장소에는 `.github/workflows/deploy-pages.yml`이 포함되어 있어 GitHub에 push하면 별도 백엔드 없이 브라우저에서 바로 동작하는 웹 툴로 배포됩니다.

1. GitHub에서 새 저장소(예: `figma-event-studio`) 생성
2. 아래 명령으로 푸시:
   ```bash
   git remote add origin https://github.com/<본인ID>/figma-event-studio.git
   git push -u origin main
   ```
3. GitHub 저장소 `Settings → Pages → Build and deployment → Source`를 **GitHub Actions**로 선택하면 자동으로 `https://<본인ID>.github.io/figma-event-studio/`에 배포됩니다.

## API 키 설정 방법

웹 앱 우측 상단 **[설정]** 버튼에서 입력하거나, `.env.example`을 `.env`로 복사해 아래 값을 채우면 됩니다.

- **Figma Personal Access Token**: Figma 좌측 상단 프로필 → `Settings` → `Security` → `Personal access tokens` (`file_content:read`, `file_comments:read` 권한 체크)
- **AI API Key**: Gemini / OpenAI / Anthropic 중 사용하는 서비스의 키 입력

## Companion Figma Plugin 등록 (선택, 10초)

1. Figma 데스크톱 앱 실행
2. 상단 메뉴 `Plugins` → `Development` → `Import plugin from manifest...`
3. 이 프로젝트 폴더 안의 `figma-plugin/manifest.json` 선택
4. 이후 피그마 캔버스에서 `Figma Event Studio Bridge` 플러그인 실행 후 웹 툴에서 복사한 JSON을 붙여넣으세요.

## 주요 기능

1. **피그마 기획서 자동 추출 (와이어프레임 / 문서형 / 자유형 모두 지원)**
   - Figma 공유 링크(`design`, `file`, `board`, `slides`, `?node-id=...`)를 입력하면 Figma REST API로 섹션 계층, 텍스트(제목/소제목/본문/캡션), 스티커 메모, 기획자 코멘트, 그리고 프레임 썸네일 이미지까지 추출합니다.
   - 추출된 기획서는 좌측 에디터에서 바로 수정·보완할 수 있습니다.
2. **컨셉 맞춤형 AI 이벤트 페이지 생성 (HTML/CSS)**
   - Google Gemini(멀티모달 이미지+텍스트 분석 지원), OpenAI, Anthropic Claude 중 선택해 연동할 수 있습니다.
   - API 키가 없어도 내장된 **로컬 데모 엔진**과 **3종의 한국어 샘플 기획서**로 전체 워크플로우를 즉시 체험할 수 있습니다.
   - 생성 후 자연어로 부분 수정 요청(예: "히어로를 딥그린 톤으로 바꾸고 쿠폰 강조해줘")하거나 `HTML / CSS 코드` 탭에서 코드를 직접 편집해 실시간 반영할 수 있습니다.
3. **완료된 화면을 피그마 캔버스에 프레임으로 생성 (2가지 방식 지원)**
   - **방법 1 (설치 없이 즉시)**: 상단 `Figma에 바로 복사 (Cmd+V)` 클릭 → 피그마 캔버스에서 바로 `Cmd + V` → 섹션별 그룹, 배경/그라데이션, 보더, 텍스트가 편집 가능한 레이어로 생성됩니다.
   - **방법 2 (100% 네이티브 프레임)**: 동봉된 `figma-plugin/` 플러그인을 Figma에 1회 등록 → 웹 툴에서 `플러그인 JSON 복사` → Figma 플러그인에 붙여넣기 → 네이티브 `FRAME`, `RECTANGLE`, `TEXT`, `DROP_SHADOW`, `GRADIENT_LINEAR`로 완벽하게 생성됩니다.

## 실행 방법

### 1) 로컬에서 바로 실행

외부 패키지 설치(`npm install`) 없이 Node.js 20+ 환경에서 바로 실행됩니다.

```bash
node server.mjs
```

브라우저에서 `http://localhost:3456` 을 열어 사용하세요.

### 2) GitHub Pages로 웹에 바로 배포

이 저장소에는 `.github/workflows/deploy-pages.yml`이 포함되어 있어 GitHub에 push하면 별도 백엔드 없이 브라우저에서 바로 동작하는 웹 툴로 배포됩니다.

1. GitHub에서 새 저장소(예: `figma-event-studio`) 생성
2. 아래 명령으로 푸시:
   ```bash
   git remote add origin https://github.com/<본인ID>/figma-event-studio.git
   git push -u origin main
   ```
3. GitHub 저장소 `Settings → Pages → Build and deployment → Source`를 **GitHub Actions**로 선택하면 자동으로 `https://<본인ID>.github.io/figma-event-studio/`에 배포됩니다.

## API 키 설정 방법

웹 앱 우측 상단 **[설정]** 버튼에서 입력하거나, `.env.example`을 `.env`로 복사해 아래 값을 채우면 됩니다.

- **Figma Personal Access Token**: Figma 좌측 상단 프로필 → `Settings` → `Security` → `Personal access tokens` (`file_content:read`, `file_comments:read` 권한 체크)
- **AI API Key**: Gemini / OpenAI / Anthropic 중 사용하는 서비스의 키 입력

## Companion Figma Plugin 등록 (선택, 10초)

1. Figma 데스크톱 앱 실행
2. 상단 메뉴 `Plugins` → `Development` → `Import plugin from manifest...`
3. 이 프로젝트 폴더 안의 `figma-plugin/manifest.json` 선택
4. 이후 피그마 캔버스에서 `Figma Event Studio Bridge` 플러그인 실행 후 웹 툴에서 복사한 JSON을 붙여넣으세요.
