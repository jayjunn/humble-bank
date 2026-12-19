# Humble Bank — 앱 소개

**한국어** | [English](./APP_OVERVIEW.en.md)

**Humble Bank**는 *"이번 달에 아직 얼마나 더 쓸 수 있는지, 그리고 돈이 어디로 흘러갔는지"*를 가장 차분하고 명확하게 보여주는 개인 예산·지출 관리 앱입니다.

- **웹 데모:** [humble-bank.vercel.app](https://humble-bank.vercel.app) (로그인 화면의 **"Try the demo account"**)
- **모바일:** Expo Go에서 [@jayjunn/humble-bank](https://expo.dev/@jayjunn/humble-bank) `preview` 채널
- **플랫폼:** iOS · Android · Web (단일 코드베이스)
- **지원 통화:** `KRW` · `GBP` · `USD` · `EUR` · `JPY`

---

## 스크린샷

### 홈 & AI 기능 (Deep Plum & Champagne 리디자인)
| 홈 + Butler Note | 자연어 빠른 입력 | 살까 말까 판정기 | 소비 MBTI & Wrapped |
| :---: | :---: | :---: | :---: |
| ![Home with Butler Note](./screenshots/home-ai.png) | ![Quick Log](./screenshots/quick-log.png) | ![Should I buy this?](./screenshots/should-buy.png) | ![Spending Persona and Monthly Wrapped](./screenshots/stats-ai.png) |

---

## 디자인 톤앤매너

기존의 미니멀하고 가벼운 퍼플 포인트 감성을 유지하되, **고급스럽고 성숙한 프라이빗 뱅킹 톤**으로 정제했습니다.

| 토큰 | 색상 | 용도 |
| --- | --- | --- |
| `primary` | `#2B1945` | 메인 카드, CTA 버튼, 선택 상태 |
| `accent` | `#C5A46D` | 미세한 포인트, 진행 바, 강조 텍스트 |
| `canvas` | `#F7F6F3` | 따뜻한 알라바스터 배경 |
| `surface` | `#FFFFFF` | 카드, 입력 필드, 리스트 |
| `ink` | `#1A1722` | 주요 본문 및 숫자 |
| `positive` | `#3D6355` | 수입 / 긍정 판정 |
| `danger` | `#8C5258` | 지출 / 경고 판정 |

- 컴팩트한 컴포넌트 크기와 정제된 타이포그래피 계층
- 과한 원색 대신 차분한 뮤트 톤 카테고리 팔레트

---

## 핵심 기능

### 1. 월 예산 & 일일 권장 지출
- 남은 예산, 사용 금액, 목표 예산, 남은 일수, 하루 권장 지출(`PER DAY`)을 한눈에 확인
- 카운트업 숫자 애니메이션과 예산 소진 진행 바 제공

### 2. 지출 / 수입 기록 & 관리
- 카테고리별 지출/수입 등록, 수정, 삭제(모바일 스와이프 삭제 / 웹 길게 누르기)
- 전체 내역 검색(`Details`) 화면 제공
- 오프라인에서도 즉시 화면에 반영되고, 연결이 복구되면 자동 동기화

### 3. 통계 & 시각화 (`Statistics`)
- **이번 달 카테고리별 도넛 차트:** 항목 탭 시 금액 강조 표시
- **최근 6개월 막대 차트:** 월별 지출과 목표 예산 기준선 비교

### 4. 계정 & 다중 통화
- 이메일/비밀번호 회원가입 및 JWT 기반 로그인
- 사용자별 데이터 완전 격리
- 설정 화면에서 통화(`KRW`, `GBP`, `USD`, `EUR`, `JPY`) 및 월 예산 목표 변경

### 5. 영수증 / 결제 자동 수집
- **Gmail 영수증 연동:** 읽기 전용 Google OAuth 연결 후 영수증·결제 확인·카드 승인 메일을 자동 파싱하여 거래로 등록
- **iOS Shortcuts 자동 캡처:** Apple Pay 결제 또는 카드 앱 알림 텍스트를 개인 캡처 키로 `POST /capture`에 전송 (중복 거래 자동 무시)

### 6. Gemini AI 기능
자세한 명세는 [AI_FEATURES.md](./AI_FEATURES.md)에서 확인할 수 있습니다.

- **자동 카테고리 추천:** 설명 입력 시 카테고리 자동 선택
- **Butler Note (집사 한마디):** 이번 달 지출 패턴에 대한 위트 있는 한 줄 코멘트
- **자연어 빠른 입력:** `"어제 점심 김치찌개 11000원"` 한 줄로 금액·설명·카테고리·날짜 자동 채움
- **살까 말까 판정기 (`Should I buy this?`):** 구매 전 남은 예산 대비 `GO AHEAD / WAIT 48H / SKIP IT` 판정
- **소비 MBTI (`Spending Persona`):** 이번 달 소비 성향 코드, 타이틀, 하이라이트 3줄 카드
- **월간 Wrapped:** 최대 지출, 무지출 성과, 다음 달 챌린지 3슬라이드 리캡

> 통화가 `KRW`로 설정된 경우 AI 응답은 한국어로, 그 외 통화에서는 영어로 생성됩니다.

---

## 로컬 실행

요구 사항: Node 20+, MongoDB (로컬 또는 `MONGO_URL`)

```bash
# 1. API 서버 (http://localhost:3001)
cd server
npm install
JWT_SECRET=dev npm run dev
npm run seed          # 선택: 데모 계정 초기화 (demo@humblebank.app / demo1234)

# 2. 클라이언트 앱
cd client
npm install
cp .env.example .env.local
npx expo start        # w: 웹 실행, QR: Expo Go
```

---

## 관련 문서

- [프로젝트 아키텍처 및 기술 문서](./ARCHITECTURE.md)
- [Gemini AI 기능 상세 문서](./AI_FEATURES.md)
