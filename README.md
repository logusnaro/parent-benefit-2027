# 2027 부모, 다자녀 지원금 허브 (정적 사이트 패키지)

2027년 출산, 양육 지원금(아이맞이지원금, 아동기본수당 등)과 육아휴직, 다자녀 감면, 연말정산 세액공제를 **정부 공식 발표 기준**으로 정리한 0원 정적 사이트입니다. 서버, 데이터베이스, 외부 유료 서비스가 필요 없습니다.

- **기준일**: 2026년 12월 30일
- **구성**: 메인 랜딩 + 대화형 `2027 우리집 예상 지원금 계산기` + 핵심 가이드 글 15편 + 애드센스 심사 필수 페이지 3종(소개, 개인정보처리방침, 문의)
- **검증**: HTML/JSON-LD/XML/내부 링크/중간점 0개 검증 완료 (아래 "검증 결과" 참고)
- **미리보기 이미지**: `/workspace/downloads/parent-benefit-2027-preview.png`

> 배포 주소는 아직 정해지지 않았습니다. 이 패키지의 모든 절대 주소는 `https://logusnaro.github.io/parent-benefit-2027/`를 임시 기준 주소로 사용했습니다. 배포 후 아래 "배포 후 주소 바꾸기"를 반드시 실행하세요.

---

## 1. 파일 구조

```
parent-benefit-2027/
├── index.html                              메인 랜딩 + 예상 지원금 계산기 + FAQ + 출처
├── about.html                              사이트 소개와 제작 원칙
├── privacy.html                            개인정보처리방침 (쿠키, 제3자 광고 안내)
├── contact.html                            문의 및 정정 요청 (운영 이메일: karui123@naver.com)
├── posts/                                  가이드 15편
│   ├── 2027-parent-benefits-overview.html  2027년 출산, 양육 지원금 총정리
│   ├── twins-support-checklist.html         쌍둥이(다태아) 지원금 & 체크리스트
│   ├── parental-leave-pay-2027.html         육아휴직 급여 계산법 & 6+6 핵심 정리
│   ├── multi-child-benefits-2027.html       다자녀(2자녀, 3자녀) 혜택 총정리
│   ├── tax-deduction-baby-2027.html         연말정산 출산, 보육 세액공제 & 산후조리원 공제
│   ├── yearend-tax-dual-income-2027.html    2026년 귀속 연말정산 일정 & 맞벌이 자녀공제, 의료비
│   ├── national-happiness-card-2027.html    국민행복카드 임신, 출산 진료비 바우처
│   ├── newborn-special-loan-2027.html       2027 신생아 특례대출 조건, 금리, 순자산 기준
│   ├── child-gift-tax-free-2027.html        아이 명의 적금과 미성년 증여세 2,000만원 한도
│   ├── daycare-waiting-application-2027.html 2027 어린이집 입소 대기와 보육료 타임라인
│   ├── postpartum-helper-2027.html          산모, 신생아 건강관리 2027 소득 기준과 신청법
│   ├── first-meeting-voucher-guide-2027.html 첫만남이용권 사용처, 제외 업종, 잔액 관리
│   ├── spouse-paternity-leave-2027.html     배우자 출산전후휴가 20일과 2027 급여 상한
│   ├── child-savings-account-2027.html      아기 첫 통장, 주택청약, 디딤씨앗통장 비교
│   └── health-insurance-dependent-baby-2027.html 출생신고, 피부양자 등록, 보험 전환 체크리스트
├── assets/
│   ├── style.css                            공용 스타일 (모바일 대응, 큰 글씨)
│   ├── calculator.js                        계산기 로직 (순수 바닐라 JS, 서버 전송 없음)
│   └── favicon.svg
├── sitemap.xml                              홈 + 필수 3 + 가이드 15 = 19개 URL
├── feed.xml                                 RSS 2.0 (15개 글)
├── robots.txt                               전체 허용 + sitemap 주소
├── .nojekyll                                GitHub Pages Jekyll 처리 건너뛰기
└── README.md
```

각 글에는 `BreadcrumbList` + `FAQPage` JSON-LD, 공식 출처 링크, 다른 글 내부 링크, 상단과 하단의 기준일 안내 고지가 들어 있습니다. 메인에는 `WebSite`, `WebApplication`, `FAQPage` JSON-LD가 있고, 소개, 개인정보처리방침, 문의 페이지에는 각각 `AboutPage`, `WebPage`, `ContactPage`와 `BreadcrumbList` JSON-LD가 있습니다. 모든 19개 페이지 푸터에 `사이트 소개 / 개인정보처리방침 / 문의 및 정정 요청` 링크가 있습니다.

---

## 2. 로컬 미리보기

```bash
cd /workspace/downloads/parent-benefit-2027
python3 -m http.server 8765
# 브라우저에서 http://localhost:8765/ 열기
```

파일을 직접 열어도(`index.html` 더블 클릭) 계산기와 링크는 모두 동작합니다.

---

## 3. 무료 배포 방법

### 방법 1: GitHub Pages (권장, 무료)

1. GitHub에서 새 저장소 `parent-benefit-2027`을 만듭니다. (Public, README나 .gitignore 추가 옵션은 끄고 빈 저장소로)
2. 이 폴더에서 저장소로 올립니다.

```bash
cd /workspace/downloads/parent-benefit-2027
git init -b main
git config user.name "logusnaro"
git config user.email "logusnaro@users.noreply.github.com"
git add -A
git commit -m "init: 2027 부모, 다자녀 지원금 허브"
git remote add origin https://github.com/logusnaro/parent-benefit-2027.git
git push -u origin main
```

3. 저장소 **Settings → Pages → Build and deployment → Source**에서 `Deploy from a branch`, Branch는 `main`, 폴더는 `/ (root)`를 선택하고 저장합니다.
4. 1~2분 뒤 `https://logusnaro.github.io/parent-benefit-2027/`에서 확인합니다.
5. `.nojekyll` 파일이 포함되어 있어 Jekyll 처리 없이 그대로 게시됩니다.

계정이나 저장소 이름이 다르면 `origin` URL과 아래 주소 치환의 실제 주소를 바꾸세요.

### 방법 2: Cloudflare Pages (무료, 무제한 대역폭)

1. `dash.cloudflare.com`에 로그인하고 **Workers & Pages → Create → Pages**로 이동합니다.
2. 아래 둘 중 하나를 선택합니다.
   - **Git 연결**: Connect to Git → 저장소 선택 → Framework preset `None`, Build command 비움, Build output directory `/` → Save and Deploy. 이후 `main`에 push할 때마다 자동 배포됩니다.
   - **직접 업로드(Direct Upload)**: 이 폴더를 zip으로 압축해 드래그 앤 드롭으로 올립니다. 수정이 생기면 zip을 다시 올리면 됩니다.
3. 배포가 끝나면 `https://parent-benefit-2027.pages.dev` 같은 주소가 나옵니다(프로젝트 이름에 따라 다름).
4. Cloudflare 대시보드의 **Custom domains**에서 보유 도메인을 연결할 수 있습니다(도메인이 없으면 pages.dev 주소를 그대로 사용).

참고: Blogger는 정적 HTML 파일 업로드용이 아니라 글 편집기이므로, 이 패키지는 GitHub Pages나 Cloudflare Pages에 그대로 올리는 방식을 권장합니다.

### 배포 후 주소 바꾸기 (필수)

패키지 안의 모든 절대 주소는 임시 기준 주소 `https://logusnaro.github.io/parent-benefit-2027`를 씁니다(canonical, og:url, JSON-LD, sitemap.xml, feed.xml, robots.txt). 실제 주소가 정해지면 아래처럼 한 번에 바꿉니다.

```bash
cd /workspace/downloads/parent-benefit-2027
grep -rl 'https://logusnaro.github.io/parent-benefit-2027' . | xargs sed -i 's#https://logusnaro.github.io/parent-benefit-2027#https://실제-주소#g'
# 확인: 결과가 비어 있어야 함
grep -rn 'logusnaro.github.io' . || echo "치환 완료"
```

예: Cloudflare Pages 주소가 `https://parent-benefit-2027.pages.dev`이면 `https://실제-주소` 자리에 그 주소를 넣습니다.

### 검색엔진 등록 (무료 트래픽)

1. **Google Search Console** (`search.google.com/search-console`): URL 접두어 방식으로 사이트 추가 → 소유권 확인(HTML 파일 업로드 또는 메타 태그) → 색인 → Sitemaps에 `sitemap.xml` 제출.
2. **네이버 서치어드바이저** (`searchadvisor.naver.com`): 사이트 등록 → 소유 확인 → 요청 → 사이트맵 제출.
3. `robots.txt`의 Sitemap 주소는 위 주소 치환으로 함께 바뀝니다.

---

## 4. 구글 애드센스 신청 전 체크리스트

### 신청 자격과 계정

- [ ] 사이트가 공개 상태이고 HTTPS로 열립니다. 19개 페이지 모두 HTTP 200을 반환합니다.
- [ ] 위 "배포 후 주소 바꾸기"를 실행해 canonical, og:url, JSON-LD, sitemap, feed, robots의 주소가 실제 주소와 같습니다.
- [ ] Search Console, 네이버 서치어드바이저 등록과 sitemap 제출을 마쳤습니다.
- [ ] 애드센스 계정이 이미 있으면 그 계정을 사용합니다. 없으면 `google.com/adsense`에서 가입 → Sites → 사이트 추가.
- [ ] 애드센스가 주는 소유권 확인 코드를 `index.html`의 `<head>`에 넣거나, 확인용 파일을 루트에 업로드합니다.
- [ ] `ads.txt` 파일을 루트에 둡니다. 애드센스가 제공하는 한 줄 예: `google.com, pub-0000000000000000, DIRECT, f08c47fec0942fa0` (실제 게시자 ID 사용).

### 승인에 필요한 필수 페이지 (추가 완료)

AdSense 심사는 사이트의 신뢰 정보와 개인정보처리방침을 확인합니다. 아래 3개 페이지는 패키지에 추가되어 있고 모든 페이지 푸터에 링크가 연결되어 있습니다.

- [x] **개인정보처리방침** (`privacy.html`): 쿠키, Google AdSense 등 제3자 광고 쿠키, 맞춤 광고 해제 방법, 계산기 입력값 서버 미저장 안내.
- [x] **사이트 소개** (`about.html`): 사이트 목적, 제작 원칙, 공식 출처 검증 기준, 기준일, 정부 기관이 아닌 정보 제공 사이트라는 안내.
- [x] **문의** (`contact.html`): 오류 제보와 정정 요청 방법. 개인 전화번호와 집 주소는 노출하지 않았습니다.
- [x] **운영 이메일 반영**: `contact.html`과 `privacy.html`에 운영 이메일 `karui123@naver.com`을 반영하고 `contact.html` 하단 안내 문구도 정리했습니다.

### 콘텐츠와 배치

- [ ] 콘텐츠는 정부 공식 자료를 직접 확인해 정리한 독창적 내용(15편)과 무료 계산기 기능입니다. 정치색, 편파 표현, 과장, 허위 수치가 없습니다.
- [ ] 각 글 상단과 하단에 기준일(2026.12.30)과 "법령, 시행령에 따라 달라질 수 있음" 고지가 있습니다. 애드센스 승인 후에도 이 기준일을 주기적으로 갱신하세요.
- [ ] 광고를 누르도록 유도하는 문구("광고를 클릭해 주세요", "여기를 눌러 주세요" 등)를 넣지 않습니다.
- [ ] 광고 배치는 헤더 아래, 글 본문 소제목 사이, 글 하단처럼 콘텐츠와 구분되는 자리에 둡니다. **계산기 버튼, 결과 금액 바로 옆에는 광고를 두지 않습니다(오클릭 위험).**
- [ ] 본인 광고 클릭, 트래픽 구매, 상호 클릭은 금지입니다.
- [ ] 모바일 사용성을 확인합니다(이 패키지는 1280px과 390px에서 가로 넘침 없음 확인).
- [ ] 심사는 보통 며칠에서 2주가 걸립니다. "가치가 낮은 콘텐츠"로 반려되면 글을 2~4편 더 추가하고 2~4주 운영한 뒤 재신청하는 편이 통과율이 높습니다.

---

## 5. 콘텐츠 기준과 업데이트 메모

### 기준일 2026년 12월 30일의 핵심 상태

- 2027년 예산(아동기본수당 약 3조 3,000억원, 아이맞이지원금 약 1조 1,000억원)은 2026년 12월 2일 국회에서 확정됐습니다. 2027년 1월 1일 출생아부터 소급 적용됩니다.
- 지급 근거인 **아동수당법 일부개정안(대안, 의안번호 2224172)**은 12월 7일 보건복지위원회, 12월 21일 법제사법위원회를 통과했고, **2026년 12월 30일 기준 국회 본회의 계류 중**입니다(임시국회 회기 2027년 1월 8일까지). 통과하면 2027년 7월 1일 시행, 2027년 1월 1일 이후 출생아 적용입니다.
- 우대지역 대상 지역 목록, 아동기본수당 지급일과 신청 절차 등은 시행령과 확정 공고로 정해집니다.

### 법안이 통과하거나 세부 기준이 나오면 고칠 곳

1. `index.html`: 상단 `.notice`의 "국회 본회의 의결을 기다리고 있습니다" 문구, hero 카드 하단 안내, FAQ 답변, 출처 목록의 "진행 상황" 줄.
2. `assets/calculator.js`: `badgeText`의 `'예산 확정, 법안 국회 계류 (2026.12.30 기준)'` 문구와 `fine-print`의 계류 설명.
3. `posts/` 15개 글: 상단 `aside.notice`의 기준일 안내와 해당 절(시행 시기, 확정 상황) 문구.
4. 우대지역 명단, 신청 방법, 지급일이 확정되면 `index.html`의 거주 지역 힌트와 각 글의 "신청 방법" 절에 추가합니다.
5. 기준일을 바꿀 때는 19개 HTML의 `기준일 2026년 12월 30일` 표기, `sitemap.xml`의 `lastmod`, `feed.xml`의 `lastBuildDate`도 함께 수정합니다.

### 수치를 수정할 때 꼭 지킬 것

- 공식 출처(보건복지부, 고용노동부, 국세청, 한국전력공사, 한국가스공사, 한국지역난방공사, 국토교통부, 한국장학재단, 국가법령정보센터, 정책브리핑)에서 확인한 수치만 씁니다.
- 확정되지 않은 제도는 "정부안 기준", "예정", "계류 중"으로 표시하고, 확정된 것처럼 쓰지 않습니다.
- 문장 부호에 가운데 점(U+00B7)을 쓰지 않습니다. 쉼표, 슬래시, 가운뎃줄표(`-`)만 사용합니다. (검증 스크립트 예시는 아래)

```bash
python3 - <<'EOF'
import glob
bad = [f for f in glob.glob('**/*', recursive=True) if f.endswith(('.html','.css','.js','.md','.xml','.txt')) and '\u00b7' in open(f, encoding='utf-8').read()]
print('U+00B7 포함 파일:', bad)
EOF
```

---

## 6. 검증 결과 (2026년 12월 30일)

- **중간 점(U+00B7) 검증**: 패키지 전체 파일에서 0개. (같은 계열 문자 U+318D, U+2022, U+2027, U+30FB도 0개)
- **HTML 구조**: 19개 페이지 모두 태그 균형 이상 없음, 중복 id 0개, 깨진 내부 링크와 앵커 0개.
- **JSON-LD**: 39개 블록 모두 JSON 파싱 성공.
  - `index.html`: WebSite, WebApplication, FAQPage
  - 가이드 15편: BreadcrumbList, FAQPage (각 2개)
  - `about.html`, `privacy.html`, `contact.html`: 페이지 유형(AboutPage, WebPage, ContactPage) + BreadcrumbList (각 2개)
- **XML**: `sitemap.xml` 19개 URL 파싱 성공, `feed.xml` 15개 item 파싱 성공. 사이트맵 URL과 실제 HTML 파일이 일치하고, 피드 링크 15개 모두 파일이 존재합니다.
- **내부 링크**: 메인 페이지 가이드 카드 15편이 `posts/` 15개 파일과 일치하고, 19개 페이지 푸터에 소개, 개인정보처리방침, 문의 링크가 있습니다. 19개 canonical URL이 모두 다릅니다.
- **계산기 로직**: 기존 검증 유지 (입력값 서버 전송과 저장 없음, `assets/calculator.js`에 localStorage, 쿠키, 네트워크 요청 없음).
- **미리보기 스크린샷**: `/workspace/downloads/parent-benefit-2027-preview.png` (메인 히어로 + 계산기 결과, 1280x1597)
