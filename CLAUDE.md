# pr_daily_news_monitoring — Claude 작업 규칙

상상인그룹 PR팀 뉴스 모니터링 사이트(GitHub Pages). 임직원용 `index.html`, 담당자용 `admin.html`.

## 가이드 사이트 동기화 (필수)
임직원 화면(`index.html`, `assets/common.js`의 임직원 노출 문구)의 기능·문구·메뉴·알림·설치 방법을 바꾸면,
**같은 작업 안에서** 사용 가이드 저장소 `taegik/pr_news_guide`(https://taegik.github.io/pr_news_guide/)도 고칩니다.
대응표와 작업 순서는 가이드 저장소의 `CLAUDE.md`에 있습니다. 가이드와 무관한 변경(관리자 화면, 점수 계산, 수집)은 "가이드 변경 없음"으로 알립니다.

## 배포 규칙
- 변경 후 `index.html` 변경 시 `sw.js`의 `VERSION`을 올리고, `assets/common.js` 변경 시 `index.html`의 `common.js?v=` 값을 올립니다.
- push 후 Actions의 Pages 배포 job 결과를 확인합니다. (수집/알림/초기화 워크플로 이름을 바꾸면 `pages.yml`의 `workflow_run.workflows`도 같이 고칩니다.)

## 운영 메모
- 정식 오픈 2026-12-07, 베타 학습 데이터(`published_data.json`의 `learn`)는 12/6 00:10(KST)에 `reset_learning.yml`이 자동 삭제.
- 알림(OneSignal)은 하루 첫 발행 때 자동 발송(재발행은 관리자 발행창의 "알림 다시 보내기" 체크 시 `entry.renotify`로 신호). 사이트에 새 내용이 반영된 것을 확인한 뒤(최대 6분 대기) 발송.
- 관리자 비밀번호·토큰·API 키를 파일·채팅에 적지 않습니다.
- 2026-12-14 주간 리뷰 반영(12/15 수집부터): 전문지 추가 보관(`SPECIALIST_EXTRA_*`, 엠아이텍·시너지·메디카)과 전문지 주소 보강(`DOMAIN_PRESS_MAP`, 의사신문 등), 계열사별 자동선정 자리(`admin.html`의 `AFF_SEATS`), 주가·일정 기사 감점(`P.INTEREST.STOCK_RE`). 스냅샷의 `autoAlgo`는 직접 추가 기사를 뺀 자동선정이므로 알고리즘 적중률은 `autoAlgo`와 직접 추가(`m=1`)를 뺀 `final`로 계산합니다.
- 2026-12-14 '🔥 AI 핫픽' 탭 추가(오늘의 플러스 코너는 이 탭으로 대체): 임직원 화면 계열사 탭 맨 끝(`S.hotMode`, `?corp=hot`), 관리자 화면 [🔥 핫픽] 탭에서 분야별(연예·IT·스포츠·화제·생활재테크) 후보를 체크해 하루 1회 발행. 후보 수집은 `scrape_naver.py`의 `collect_hot`(검색어·제외어는 `hot.json`, 분야 이름은 `PRM.HOT`), 수집 실행 때 함께 모이고 2시간 안 재수집은 건너뜀(`FORCE_HOT=1`이면 강제). 발행 결과는 `published_data.json`의 `hot`·`hotHistory`(계열사 발행분과 분리, 알림·아카이브 대상 아님). 구글 뉴스 분야별 헤드라인 RSS 순위 보너스는 Actions 첫 실행 로그([INFO] 구글 헤드라인…)로 동작 확인 필요.
- 2026-12-15 메디카코리아 회의 반영: 키워드 보강(피부 미용 신사업·자사 제품명·경쟁사·해외/공장/약가 제도, `keywords.json` medica)과 네거티브(리스크) 감시(`PRM.INTEREST.RISK.medica`: 자사명+위험어 가점 8점·`⚠ 리스크` 표시는 관리자 후보 목록 전용, 업계 전체 규제 기사는 +3점; `scrape_naver.py`의 `RISK_OWN_RE`는 풀 용량 제한에서 밀리지 않게 하는 같은 위험어). 대외비(M&A 구상·인수·합병 고유명사·인명)는 공개 레포라 키워드에 넣지 않음.
- 2026-12-15 알림·집계 개선: 알림 제목에 오늘의 대표 기사 한 줄(`notify_push.py`의 `send`: "[12/15] 상상인 · 대표 기사…", 본문은 건수+두 번째 헤드라인), 시작 가이드에 큰 "알림 켜기" 카드(`.guide-cta`, iPhone은 "홈 화면에 추가하기"), AI 핫픽 방문·조회 집계(Apps Script 변경 없음: `a='hot'` 로 기록, 관리자 [통계]의 "🔥 AI 핫픽 이용"과 TOP 10 계열사 선택에 '🔥 AI 핫픽'), 리뷰 스냅샷 후보 한도 150→300. 엠아이텍·시너지는 최종 발행의 약 80%가 직접 추가(`m=1`, 의사신문·데일리메디·약업신문 등 전문지)라 자동 후보 보강이 과제.
