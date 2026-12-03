# 상상인그룹 뉴스 모니터링 – 적용 안내

## 1. 파일 반영
이 폴더의 **모든 파일**을 저장소 루트에 덮어쓰기로 올립니다. (숨김 폴더 `.github/workflows/` 포함)
- 삭제할 파일: 루트의 `naver_scrape.yml` (기존에는 이 사본에만 스케줄이 있어 동작하지 않았습니다. 이제 `.github/workflows/naver_scrape.yml` 하나로 통합)

## 2. 네이버 연동 확인 (가장 먼저)
1. 저장소 ▸ Settings ▸ Secrets and variables ▸ Actions 에 아래 두 개가 **이름 그대로** 있는지 확인
   - `NAVER_CLIENT_ID`, `NAVER_CLIENT_SECRET` (값 앞뒤 공백 주의)
2. 네이버 클라우드 플랫폼(console.ncloud.com) ▸ Application Services ▸ **NAVER API HUB** ▸ Application 에 **검색(뉴스)** API가 등록되어 있는지, 그리고 그 Application의 **인증 정보**에서 Client ID/Secret 을 복사했는지 확인
   (네이버 개발자센터의 검색 API는 NAVER API HUB로 이관되어 예전 개발자센터 키는 더 이상 쓰이지 않습니다)
3. Actions ▸ *Daily News Scrape* ▸ Run workflow 로 1회 수동 실행
4. 관리자 ▸ [수집] 탭 ▸ **네이버 연동 진단**에서 결과 확인 (실패 원인이 문장으로 표시됩니다)

(선택) 실패 알림을 슬랙으로 받으려면 `SLACK_WEBHOOK_URL` Secret 추가. 설정하지 않아도 GitHub 실패 메일이 갑니다.

## 3. 관리자 비밀번호
- 처음 `admin.html` 접속 시 **비밀번호 설정 화면**이 나옵니다. (10자 이상 권장, 기존 비밀번호는 이미 공개되었으므로 사용 금지)
- 화면에 나오는 `ADMIN_PW_HASH: '…'` 값을 `assets/common.js` 에 붙여넣어 커밋하면 다른 기기에서도 같은 비밀번호로 접속됩니다.
- GitHub 토큰: **Fine-grained 토큰**을 이 저장소 한 곳에만, 권한 *Contents: Read and write* + *Actions: Read and write* 로 발급해 [설정] 탭에 등록

## 4. 수집 방법 (직접 실행)
자동(예약) 수집은 사용하지 않습니다. 매일 메인 관리자가 직접 실행합니다.

1. 관리자 ▸ [수집] 탭 ▸ **메인 관리자 비밀번호** 입력 ▸ 수집 대상 선택 ▸ [수집 시작]
2. 또는 GitHub ▸ Actions ▸ *Daily News Scrape* ▸ Run workflow

| 대상 | 기간을 비워 둘 때(기본) |
|---|---|
| 상상인 · 엠아이텍 · 시너지이노베이션 · 메디카코리아 | 직전 영업일 00:00 ~ 지금 |
| 뉴로바이오젠 · 사회공헌 (위클리) | 최근 7일 |

- 월요일 수집은 금요일 00:00부터, 연휴 다음 날은 연휴 직전 영업일 00:00부터 모읍니다. 기간을 직접 지정할 수도 있습니다.
- 공휴일(대체공휴일 포함)은 자동 반영되고, 회사 휴무일은 관리자 ▸ 수집 탭(비밀번호 해제 후) 또는 `holidays.json` 에서 추가합니다.
- 이미 발행한 기사는 후보에서 자동 제외됩니다.
- 수집 실행은 메인 관리자 비밀번호가 있어야 열립니다. (네이버 검색 한도 보호)

## 5. 데이터 구조
- `holidays.json` : 회사 휴무일 추가 / 근무일 지정
- `keywords.json` : 계열사별 자사/경쟁사/업계 키워드 (관리자 [키워드] 탭에서 수정)
- `scraped_pool.json` : 오늘 수집된 후보 기사 + 네이버 연동 진단
- `published_data.json` : 계열사별 최신 발행분
- `archive/` : 날짜별 발행 기록(최근 90일), `index.json`(날짜 목록) · `search.json`(검색용) · `stats.json`(추이 통계)
- 색상 변경: `assets/common.css` 상단의 `--brand` 등 변수만 수정

## 6. 관리자 페이지 접속
- 주소: `https://taegik.github.io/pr_daily_news_monitoring/admin.html` (임직원 페이지에는 링크가 없습니다. 담당자만 주소를 알고 접속합니다.)
- 접속 방법: PR팀 공통 비밀번호만 입력합니다. (3번 항목의 `ADMIN_PW_HASH`)
- 저장소 Settings ▸ Pages ▸ Source 는 **Deploy from a branch (main / root)** 또는 **GitHub Actions** 어느 쪽이든 동작합니다.
  (Actions 로 바꿨다면 `.github/workflows/pages.yml` 이 사이트 전체를 배포합니다.)
- 이전에 안내했던 Cloudflare 이메일 인증 방식은 사용하지 않습니다. 이미 연결해 두었다면 Cloudflare Pages 프로젝트는 지워도 됩니다.

---

## 조회·방문 집계 켜기 (선택 · 구글 시트 사용)

임직원이 사이트를 열고 기사를 누른 횟수를 모아서 두 곳에 사용합니다.
- 임직원 화면: **🔥 많이 본 기사**(조회 3회 이상 상위 3건) 표시
- 관리자 화면: **통계 탭**의 일별 방문·조회, 많이 본 기사 TOP 10, 분류·위치·언론사별 반응

개인 정보(이름·메일·기기 정보)는 받지도 저장하지도 않습니다. 같은 기기에서 같은 기사는 하루 1회, 사이트 방문도 하루 1회만 셉니다.

1. 구글 드라이브에서 새 **구글 시트**를 하나 만듭니다. (이름 예: `뉴스모니터링 조회 집계`)
2. 시트 메뉴 **확장 프로그램 ▸ Apps Script** 를 엽니다.
3. 기본 코드를 모두 지우고, 이 레포의 `tools/views-counter.gs` 내용을 통째로 붙여 넣은 뒤 저장(💾)합니다.
4. 오른쪽 위 **배포 ▸ 새 배포** ▸ 유형 **웹 앱** 을 고르고
   - 실행 계정: **나**
   - 액세스 권한: **모든 사용자**
   로 설정해 **배포**합니다. (처음 한 번 권한 허용 창이 뜹니다)
5. 나오는 **웹 앱 URL**(`https://script.google.com/macros/s/…/exec`)을 복사합니다.
6. `assets/common.js` 의 `PRM.STATS_URL = '';` 따옴표 사이에 그 주소를 붙여 넣고 저장합니다. (Claude에게 주소를 알려 주면 대신 넣어 줍니다)

이미 예전 버전 스크립트를 쓰고 있다면 3번처럼 코드를 새로 바꿔 붙이고 **배포 ▸ 배포 관리 ▸ ✏️ ▸ 버전: 새 버전 ▸ 배포** 하세요. (주소는 그대로입니다)
끄고 싶을 때는 `PRM.STATS_URL = '';` 로 비우면 됩니다. 시트의 `views`(기사 조회)·`visits`(방문) 탭에서 쌓인 기록을 볼 수 있습니다.
