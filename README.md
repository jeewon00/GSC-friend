# GSC-friend

Google Search Console의 검색 데이터를 수집하고, DeepSeek AI가 SEO 현황을 분석하여, 매일 Slack으로 리포트를 보내주는 자동화 도구.

```
[Google Search Console API] → OAuth 2.0 인증 → [GSC-friend] → DeepSeek AI 분석 → [Slack 리포트]
```

---

## 실행 세팅 순서

### 1. 의존성 설치

```bash
npm install
```

### 2. Google OAuth 클라이언트 발급

1. [Google Cloud Console](https://console.cloud.google.com/) 접속
2. 상단에서 프로젝트 선택 → **새 프로젝트** 생성 (또는 기존 프로젝트 사용)
3. 좌측 **API 및 서비스** → **라이브러리** → `Google Search Console API` 검색 → **사용** 클릭
4. 좌측 **API 및 서비스** → **사용자 인증 정보** → **사용자 인증 정보 만들기** → **OAuth 클라이언트 ID**
5. 애플리케이션 유형: **데스크톱 앱** 선택, 이름 입력 후 생성
6. 생성된 **클라이언트 ID**와 **클라이언트 보안 비밀번호**를 `.env`에 입력

> OAuth 동의 화면 설정을 요구하면: **외부** 선택 → 앱 이름만 입력 → 범위 추가 없이 저장 → 테스트 사용자에 본인 Google 이메일 추가

### 3. Slack Incoming Webhook 생성

1. [Slack API Apps](https://api.slack.com/apps) 접속
2. **Create New App** → **From scratch** → 앱 이름, 워크스페이스 선택
3. 좌측 **Incoming Webhooks** → 토글 **On**
4. **Add New Webhook to Workspace** → 채널 선택 → URL 복사

### 4. DeepSeek API 키 발급

1. [DeepSeek Platform](https://platform.deepseek.com/) 접속
2. 좌측 **API Keys** → **Create new API key** → 키 복사

### 5. 환경변수 설정

```bash
cp .env.example .env
```

`.env` 파일을 열어 값을 채운다:

| 변수 | 설명 |
|------|------|
| `GSC_SITE_URL` | Search Console에 등록된 사이트 URL |
| `GOOGLE_CLIENT_ID` | Google OAuth 클라이언트 ID |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 클라이언트 보안 비밀번호 |
| `DEEPSEEK_API_KEY` | DeepSeek API 키 |
| `SLACK_WEBHOOK_URL` | Slack Incoming Webhook URL |

### 6. Google 로그인 (최초 1회)

```bash
npm run auth
```

브라우저가 열리면 Google 로그인 → 권한 허용. `token.json`이 생성되며 이후 자동 갱신된다.

### 7. 실행

```bash
# 1회 실행 (테스트)
npm run run-once

# 스케줄러 실행 (매일 오전 9시 자동)
npm run dev
```

---

## 프로젝트 구조

```
src/
├── index.ts              # 진입점 (node-cron 스케줄러)
├── run-once.ts           # 1회 실행용 스크립트
├── config/index.ts       # 환경변수 로드 및 검증
├── types/index.ts        # 타입 정의
├── auth/
│   ├── google.ts         # Google OAuth 2.0 인증 및 토큰 관리
│   └── setup.ts          # 최초 인증 실행 스크립트
├── gsc/client.ts         # Google Search Console API 데이터 수집
├── analysis/deepseek.ts  # DeepSeek AI SEO 분석
└── slack/notify.ts       # Slack 리포트 전송
```

## 동작 방식

1. Google OAuth 2.0으로 인증하여 Search Console API에 접근한다
2. 최근 7일간 검색 쿼리 및 페이지별 성과 데이터를 수집한다
3. 수집된 데이터를 DeepSeek API에 전달하여 SEO 현황을 한국어로 분석받는다
4. 수치 요약과 AI 분석 결과를 Slack Block Kit 포맷으로 전송한다
5. node-cron 스케줄러가 매일 오전 9시에 위 과정을 자동 반복한다
