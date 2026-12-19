# Humble Bank — 아키텍처 및 기술 문서

**한국어** | [English](./ARCHITECTURE.en.md)

## 1. 시스템 아키텍처

```mermaid
flowchart LR
  subgraph Client["Client (Expo SDK 58 · iOS / Android / Web)"]
    UI["Expo Router Screens"]
    RQ["TanStack Query v5<br/>+ AsyncStorage Persist"]
    JT["Jotai Store<br/>(token, search)"]
    AX["Axios Client"]
  end

  subgraph Server["API Server (Node 20+ · Express 5)"]
    AUTH["Auth Middleware<br/>(JWT)"]
    ROUTES["Routes<br/>auth / me / transactions / ai / gmail / capture"]
    SVC["Services<br/>receiptSync / capture"]
    GMN["Gemini Client<br/>(Structured JSON)"]
  end

  subgraph External["Database & External Services"]
    DB[("MongoDB Atlas<br/>(Mongoose 9)")]
    GEMINI["Google Gemini API"]
    GMAIL["Gmail API / OAuth 2.0"]
    SHORTCUT["iOS Shortcuts<br/>(Apple Pay)"]
  end

  UI --> RQ
  UI --> JT
  RQ --> AX
  AX --> AUTH --> ROUTES
  ROUTES --> DB
  ROUTES --> SVC
  SVC --> GMN --> GEMINI
  ROUTES --> GMN
  SVC --> GMAIL
  SHORTCUT -->|"POST /capture"| ROUTES
```

---

## 2. 기술 스택

| 영역 | 기술 |
| --- | --- |
| **앱 / 웹 프레임워크** | Expo SDK 58 (React Native 0.88, React 19), Expo Router, TypeScript |
| **서버 상태 / 오프라인** | TanStack Query v5, `@tanstack/query-async-storage-persister`, NetInfo, axios |
| **클라이언트 상태** | Jotai (인증 토큰, 검색어) |
| **스타일링 / 모션** | `twrnc` (Tailwind tokens), Reanimated 4, `expo-linear-gradient`, `expo-haptics`, `react-native-svg` |
| **API 서버** | Node.js >= 20, Express 5.3, Mongoose 9.13, `bcryptjs`, `jsonwebtoken`, `cors` |
| **데이터베이스** | MongoDB / MongoDB Atlas |
| **AI & 외부 연동** | Google Gemini API (`gemini-3.8-flash` 기본, `responseSchema`), Gmail API + Google OAuth 2.0 |
| **보안** | JWT Bearer 인증, bcrypt 비밀번호 해싱, OAuth 토큰 `AES-256-GCM` 암호화 |
| **테스트** | Jest + React Native Testing Library (Client), `node:test` + Supertest + `mongodb-memory-server` (Server) |
| **CI/CD & 배포** | GitHub Actions, Render (API), MongoDB Atlas (DB), Vercel (Web), EAS Update (Mobile) |

---

## 3. 디렉터리 구조

```text
humble-bank/
├── .github/workflows/
│   ├── ci.yml                  # 서버/클라이언트 CI 테스트
│   └── vercel-discord.yml      # Vercel 배포 결과 Discord 알림
├── docs/
│   ├── APP_OVERVIEW.md         # 전체 앱 소개
│   ├── ARCHITECTURE.md         # 아키텍처 및 기술 문서
│   ├── AI_FEATURES.md          # Gemini AI 기능 명세
│   └── screenshots/            # 앱 및 AI 기능 스크린샷
├── client/
│   ├── tailwind.config.js      # 디자인 토큰 (Deep Plum & Champagne)
│   ├── src/
│   │   ├── app/                # Expo Router 화면
│   │   │   ├── _layout.tsx     # 폰트, Query Persist, Jotai, Stack/Modal 구성
│   │   │   ├── index.tsx       # 진입/리다이렉트
│   │   │   ├── login.tsx       # 로그인/회원가입/데모
│   │   │   ├── setup.tsx       # 초기 예산 설정
│   │   │   ├── home.tsx        # 메인 (BalanceCard, ButlerCard, 액션, 최근 내역)
│   │   │   ├── add-spend.tsx   # 지출 등록 모달
│   │   │   ├── add-money.tsx   # 수입 등록 모달
│   │   │   ├── should-buy.tsx  # AI 살까 말까 판정 모달
│   │   │   ├── details.tsx     # 전체 거래 검색
│   │   │   ├── stats.tsx       # 도넛/막대 차트, Persona, Wrapped
│   │   │   ├── settings.tsx    # 예산, 통화, Gmail, 자동 캡처, 로그아웃
│   │   │   └── transaction/[id].tsx  # 거래 수정/삭제 모달
│   │   ├── components/         # 재사용 UI, 차트, AI 카드 컴포넌트
│   │   ├── hooks/              # queries, useAuth, useCountUp, useGmail
│   │   └── lib/                # api, atoms, categories, queryClient, summary, tw, types
│   └── __tests__/              # 단위 및 컴포넌트 테스트
└── server/
    ├── src/
    │   ├── index.js            # DB 연결, 데모 계정 시드, 서버 시작
    │   ├── app.js              # Express 앱, 미들웨어, 라우터, 에러 핸들러
    │   ├── auth.js             # JWT 검증 미들웨어
    │   ├── demo.js             # 데모 계정 시드 로직
    │   ├── models/             # User, Transaction Mongoose 모델
    │   ├── routes/             # auth, me, transactions, ai, gmail, capture
    │   ├── services/           # receiptSync, capture 비즈니스 로직
    │   └── lib/                # gemini, gmail, crypto, categories
    └── test/                   # API 통합 테스트 및 Gmail 단위 테스트
```

---

## 4. 클라이언트 설계

### 오프라인 우선 & 낙관적 업데이트 (Optimistic UI)
- `client/src/lib/queryClient.ts`에서 `queryClient.setMutationDefaults`로 모든 뮤테이션(`create`, `update`, `delete`, `budget`, `currency`)의 실행 함수와 낙관적 업데이트 로직을 전역 등록합니다.
- `onMutate`에서 캐시를 즉시 반영하고 임시 ID(`temp-*`)를 부여해 UI에 `Syncing…` 상태를 표시합니다.
- `onError` 시 이전 스냅샷으로 롤백하며, `onSettled`에서 서버와 재동기화합니다.
- 오프라인에서 발생한 뮤테이션은 AsyncStorage에 영속화되어 앱 재실행 시 `resumePausedMutations()`로 자동 재전송됩니다.
- `onlineManager`가 NetInfo와 연결되어 있으며, `OfflineBanner`가 대기 중인 변경 수를 보여줍니다.

### 인증 & API 클라이언트
- `client/src/lib/api.ts`의 Axios 요청 인터셉터가 Jotai `tokenAtom`에서 JWT를 읽어 `Authorization: Bearer <token>` 헤더에 자동 주입합니다.
- 응답 인터셉터가 `401`을 받으면 저장된 토큰을 비우고 로그아웃 상태로 전환합니다.

---

## 5. 백엔드 API & 데이터 모델

### 주요 라우트

| Prefix | 인증 | 주요 엔드포인트 |
| --- | :---: | --- |
| `/health` | 없음 | `GET /health` |
| `/auth` | 없음 | `POST /auth/signup`, `POST /auth/login` |
| `/me` | JWT | `GET /me`, `PUT /me/budget`, `PUT /me/currency`, `GET/POST /me/capture-key` |
| `/transactions` | JWT | `GET /transactions`, `POST /transactions`, `PUT /transactions/:id`, `DELETE /transactions/:id` |
| `/ai` | JWT | `POST /ai/category`, `/ai/butler`, `/ai/parse`, `/ai/should-buy`, `/ai/persona`, `/ai/wrapped` |
| `/gmail` | 혼합 | `GET /gmail/connect`, `GET /gmail/callback`, `POST /gmail/sync`, `DELETE /gmail` |
| `/capture` | Capture Key | `POST /capture` (iOS Shortcuts 결제 자동 등록) |

### 데이터 모델
- **User (`server/src/models/User.js`):** 이메일, bcrypt 비밀번호 해시, 월 예산(`budget`), 통화(`currency`), Gmail OAuth 연동 정보(토큰 `AES-256-GCM` 암호화), 자동 캡처 키
- **Transaction (`server/src/models/Transaction.js`):** `userId`, `amount`(음수=지출, 양수=수입), `description`, `category`, `created`, `source`(`manual` | `gmail` | `capture`)

### 에러 처리
- Express 5가 비동기 라우트에서 발생한 rejected Promise를 자동으로 중앙 에러 핸들러(`server/src/app.js`)로 전달합니다.
- Mongoose `ValidationError` / `CastError`는 `400`으로, 미설정 AI 기능은 `503`으로 일관되게 응답합니다.

---

## 6. 환경 변수

### Server (`server/`)
| 변수 | 필수 | 설명 |
| --- | :---: | --- |
| `MONGO_URL` | 권장 | MongoDB 연결 문자열 (기본 `mongodb://localhost:27017/humble-bank`) |
| `JWT_SECRET` | 필수 | JWT 서명 시크릿 |
| `GEMINI_API_KEY` | AI 사용 시 | Google Gemini API 키 |
| `GEMINI_MODEL` | 선택 | 기본 `gemini-3.8-flash` |
| `GOOGLE_CLIENT_ID` / `GOOGLE_CLIENT_SECRET` | Gmail 연동 시 | Google OAuth 2.0 자격 증명 |
| `GOOGLE_REDIRECT_URI` / `APP_URL` | 선택 | OAuth 콜백 및 웹 리다이렉트 URL |

### Client (`client/`)
| 변수 | 설명 |
| --- | --- |
| `EXPO_PUBLIC_API_URL` | 백엔드 API URL (미설정 시 `https://humble-bank-api.onrender.com`) |

---

## 7. 테스트 & 배포

```bash
# 서버 통합/단위 테스트 (mongodb-memory-server 사용)
cd server && npm test

# 클라이언트 린트, 타입체크, 테스트
cd client && npm run lint && npm run typecheck && npm test
```

| 구성 요소 | 호스팅 | 비고 |
| --- | --- | --- |
| API Server | Render | `cd server && npm start` |
| Database | MongoDB Atlas | 최초 기동 시 데모 계정 자동 생성 |
| Web Client | Vercel | `client/vercel.json` |
| Mobile App | EAS Update | `preview` 채널 배포 |
