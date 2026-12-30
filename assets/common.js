/* 상상인그룹 PR팀 뉴스 모니터링 - 공통 설정/유틸 (임직원 페이지 · 관리자 페이지 공용) */
(function (global) {
  'use strict';

  var PRM = {
    // ── 관리자 비밀번호 해시 ─────────────────────────────────────────────
    // 값이 있으면 모든 기기에서 이 공용 비밀번호(해시)로 로그인합니다. 평문은 저장하지 않습니다.
    // 비어 있으면 admin.html 이 기기별 '비밀번호 설정' 화면을 보여줍니다.
    // 설정 화면에서 생성한 값을 아래에 붙여넣고 저장소에 올리면 활성화됩니다.
    ADMIN_PW_HASH: '488bd710ee6105885424ac435b4725567ea25ba888d2f106c6ebc1f1a4ad5bd7',
    ADMIN_PW_SALT: 'sangsangin-pr-news-v1',
    ADMIN_PW_ITER: 250000,

    // ── 메인 관리자 비밀번호 (수동 뉴스 수집 잠금) ───────────────────────
    // 네이버 검색 한도 보호용입니다. 평문은 저장하지 않고 해시만 저장합니다.
    MAIN_PW_HASH: 'ab628547ca18ae041251c4c5c0e62d4cfaf992b5b85bc67c084c3f31d12bbf01',
    MAIN_PW_SALT: 'sangsangin-pr-main-v1',

    // ── 계열사 ───────────────────────────────────────────────────────────
    AFFILIATES: {
      sangsangin:  { name: '상상인',          manager: 'PR팀', cycle: '매일 오전 8시~8시반', publishHour: 8,
                     quote: '위기는 곧 기회의 다른 이름이다.', author: '워런 버핏',
                     contact: { name: '박슬기', rank: '과장', role: 'PR팀 / PR', mobile: '010-8751-0616', email: 'sweetieseul@gmail.com' } },
      mitech:      { name: '엠아이텍',        manager: 'PR팀', cycle: '매일 오전 9시~9시반', publishHour: 9,
                     quote: '작은 디테일이 위대한 품질의 차이를 만든다.', author: '피터 드러커',
                     contact: { name: '박한솔', rank: '대리', role: 'PR팀 / IR', mobile: '010-6701-8003', email: '1solp.1001@gmail.com' } },
      synergy:     { name: '시너지이노베이션', manager: 'PR팀', cycle: '매일 오전 9시~9시반', publishHour: 9,
                     quote: '시너지는 전체가 부분의 합보다 크다는 것을 증명한다.', author: '스티븐 코비',
                     contact: { name: '박한솔', rank: '대리', role: 'PR팀 / IR', mobile: '010-6701-8003', email: '1solp.1001@gmail.com' } },
      medica:      { name: '메디카코리아',    manager: 'PR팀', cycle: '매일 오전 9시~9시반', publishHour: 9,
                     quote: '나는 실패한 것이 아니다. 단지 효과가 없는 1만 가지 방법을 발견했을 뿐이다.', author: '토머스 에디슨',
                     contact: { name: '김태기', rank: '과장', role: 'PR팀 / EX', mobile: '010-9065-6685', email: 'sioll@naver.com' } }
    },
    // ── 담당자 서명(임직원 화면 맨 하단) 공통 주소 ──────────────────────────
    CONTACT_ADDRESS: { text: '서울특별시 영등포구 여의대로 108', detail: '파크원 타워1 49층' },
    CATS: {
      own:  { label: '자사',   desc: '자사 직접 보도' },
      comp: { label: '경쟁사', desc: '주요 경쟁사 동향' },
      ind:  { label: '업계',   desc: '정책·규제·산업 전반' }
    },
    // keywords.json 에 없는 구분값의 기본 검색 키워드 (현재 없음: 모든 계열사는 keywords.json 사용)
    DEFAULT_KW: {},
    DAYS: ['일', '월', '화', '수', '목', '금', '토'],
    TARGET_COUNT: 15,      // 권장(추천) 건수
    MIN_COUNT: 10,
    MAX_COUNT: 20          // 한 번에 선택·발행할 수 있는 최대 건수
  };

  // ── 구분값(계열사/사회공헌) 도우미 ────────────────────────────────────
  PRM.isReport = function (aff) { var c = PRM.AFFILIATES[aff]; return !!(c && c.type === 'report'); };
  PRM.catLabel = function (aff, cat) {
    var c = PRM.AFFILIATES[aff];
    if (c && c.catLabels && c.catLabels[cat]) return c.catLabels[cat];
    return PRM.CATS[cat] ? PRM.CATS[cat].label : '업계';
  };
  PRM.catDesc = function (aff, cat) {
    var c = PRM.AFFILIATES[aff];
    if (c && c.catDescs && c.catDescs[cat]) return c.catDescs[cat];
    return PRM.CATS[cat] ? PRM.CATS[cat].desc : '';
  };
  PRM.targetOf = function (aff) { var c = PRM.AFFILIATES[aff]; return (c && c.target) || PRM.TARGET_COUNT; };
  PRM.maxOf = function (aff) { var c = PRM.AFFILIATES[aff]; return Math.max((c && c.max) || PRM.MAX_COUNT, PRM.targetOf(aff)); };
  PRM.minOf = function (aff) { var c = PRM.AFFILIATES[aff]; return (c && c.min) || PRM.MIN_COUNT; };
  PRM.isWeekly = function (aff) { var c = PRM.AFFILIATES[aff]; return !!(c && c.weeklyDay); };

  // ── 날짜 유틸 ('2026.11.13' <-> '2026-11-13') ─────────────────────────
  PRM.toIso = function (s) { return (s || '').trim().replace(/\./g, '-'); };
  PRM.toDot = function (s) { return (s || '').trim().replace(/-/g, '.'); };
  PRM.parseIso = function (iso) {
    var m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(iso || '');
    return m ? new Date(+m[1], +m[2] - 1, +m[3]) : null;
  };
  PRM.dayLabel = function (iso) { var d = PRM.parseIso(iso); return d ? PRM.DAYS[d.getDay()] : ''; };
  PRM.fmtIso = function (d) {
    return d.getFullYear() + '-' + String(d.getMonth() + 1).padStart(2, '0') + '-' + String(d.getDate()).padStart(2, '0');
  };
  PRM.todayIso = function () { return PRM.fmtIso(new Date()); };
  PRM.addDays = function (iso, n) { var d = PRM.parseIso(iso); d.setDate(d.getDate() + n); return PRM.fmtIso(d); };
  PRM.shortDate = function (iso) { var d = PRM.parseIso(iso); return d ? (d.getMonth() + 1) + '.' + d.getDate() : ''; };
  // 주차 표기: 월요일 시작, 그 주의 목요일이 속한 달·주차 기준 (예: 2026-11-20 → '26년 11월 3주차')
  PRM.weekLabel = function (iso) {
    var d = PRM.parseIso(iso); if (!d) return '';
    var dow = (d.getDay() + 6) % 7;                      // 월=0 … 일=6
    var thu = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow + 3);
    return String(thu.getFullYear()).slice(2) + '년 ' + (thu.getMonth() + 1) + '월 ' + Math.ceil(thu.getDate() / 7) + '주차';
  };

  // ── 보안 유틸 ────────────────────────────────────────────────────────
  PRM.esc = function (s) {
    return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  };
  PRM.safeUrl = function (u) {
    try { var x = new URL(u, location.href); return /^https?:$/.test(x.protocol) ? x.href : '#'; } catch (e) { return '#'; }
  };
  PRM.shortHash = function (s) {
    var h = 5381; s = String(s || '');
    for (var i = 0; i < s.length; i++) { h = ((h << 5) + h + s.charCodeAt(i)) | 0; }
    return (h >>> 0).toString(36);
  };
  PRM.normTitle = function (t) {
    return String(t || '').replace(/\[[^\]]*\]/g, '').replace(/[^가-힣a-zA-Z0-9]/g, '').toLowerCase();
  };

  /* ── 임직원 관심도 추천 설정 ─────────────────────────────────────────────
     관리자 화면의 '추천 점수'에 반영됩니다. 주제어는 | 로 구분하고, w는 가점(점)입니다.
     common = 전 계열사 공통, 나머지 = 계열사별. 주제 가점은 합계 최대 TOPIC_CAP점입니다. */
  // '많이 본 기사' 집계 주소(구글 Apps Script 웹앱 주소). 비워 두면 집계·표시 기능은 꺼져 있습니다. 설정 방법: SETUP.md
  PRM.STATS_URL = 'https://script.google.com/macros/s/AKfycbyw-bL-2dUupwP7S-tKEagEHHBNmxepNVPkkz7H0KD5YO0Ujtg_4iDFghZWbI8M1gBD/exec';
  PRM.STATS_MIN = 3;      // 조회가 이 횟수 이상인 기사 중 상위 3건에 '많이 본 기사' 표시

  PRM.INTEREST = {
    TOPIC_CAP: 8,
    common: [
      { label: '실적·재무', w: 4, re: '실적|영업이익|영업손실|적자|흑자|매출|영업익' },
      { label: '인사·조직', w: 4, re: '선임|영입|취임|조직개편|인사\\s?발령|승진|신임 대표|대표이사' },
      { label: '제재·소송', w: 5, re: '제재|과태료|과징금|징계|검찰|수사|소송|고발|횡령|배임|압수수색' },
      { label: '상장·M&A', w: 4, re: '상장|IPO|M&A|인수|합병|유상증자|무상증자|배당|자사주' },
      { label: '임직원 관련', w: 3, re: '임금|복지|채용|정년|성과급|파업|노조|근로|주 4\\.5일' }
    ],
    sangsangin: [{ label: '금융 이슈', w: 4, re: '저축은행|금융당국|금감원|금융위|PF|연체|건전성|대출|금리|리그테이블|예금' }],
    mitech:     [{ label: '의료 AI·디지털헬스', w: 5, re: '(^|[^A-Za-z])AI([^A-Za-z]|$)|인공지능|디지털\\s?(헬스|의료)|웨어러블' },
                 { label: '인허가·인증', w: 4, re: '허가|인증|식약처|승인|MDR|FDA|신속\\s?심사' },
                 { label: '해외 진출·수출', w: 3, re: '수출|해외\\s?진출|글로벌|현지|공략' },
                 { label: '로봇·영상진단', w: 3, re: '로봇|초음파|내시경|영상\\s?진단|수술' },
                 { label: '수주·계약·임상', w: 3, re: '수주|공급\\s?계약|임상' },
                 { label: '수상·표창', w: 2, re: '수상|표창|대통령상|시상' },
                 { label: '의료 AI 기업 동향', w: 3, re: '루닛|뷰노|제이엘케이|딥노이드|웨이센|아이넥스|메디인테크|에이아이트릭스|딥바이오' },
                 { label: '수가·신의료기술·규제', w: 3, re: '수가|급여|건강보험|신의료|등재|고시|행정예고|규제|GMP' },
                 { label: '병원 도입·스마트병원', w: 2, re: '스마트\\s?병|병원\\s?(도입|구축|공급)|커맨드센터' }],
    synergy:    [{ label: 'CDMO·위탁생산', w: 4, re: 'CDMO|위탁\\s?(생산|개발)' },
                 { label: '소부장·배지·세포배양', w: 4, re: '소부장|배지|원부자재|국산화|세포\\s?배양' },
                 { label: '오가노이드·세포·재생', w: 3, re: '오가노이드|세포\\s?치료|iPS|줄기\\s?세포|재생\\s?의료|첨단\\s?재생' },
                 { label: '공장·거점·투자', w: 3, re: '공장|거점|증설|생산\\s?시설|투자' },
                 { label: '허가·승인·임상', w: 3, re: '식약처|허가|승인|신속\\s?심사|임상' },
                 { label: '수출·수주·연구', w: 2, re: '수출|수주|공급\\s?계약|연구' },
                 { label: '국내 바이오 대형사·K바이오', w: 3, re: '삼성바이오|셀트리온|롯데바이오|차바이오|지씨셀|SK바이오|에피스|알테오젠|K-?바이오|제약바이오' },
                 { label: '백신·CAR-T·ADC·바이오시밀러', w: 3, re: '백신|CAR-?T|ADC|항체|유전자\\s?치료|바이오시밀러|mRNA' },
                 { label: '기술이전·사업화', w: 2, re: '기술이전|라이선스|투자\\s?유치|사업화' }],
    // 담당자가 자주 선정한 전문지 가점(계열사별): presses 에 이름이 들어 있으면 w점 (2026-11-03~12-16 담당자 최종 목록 약 730건 기준)
    PRESS_PREF: {
      mitech:  { w: 2, presses: ['의사신문', '전자신문', '의학신문', '의료기기뉴스라인', '데일리메디', 'DH times', '메디파나뉴스'] },
      synergy: { w: 2, presses: ['의사신문', '약업신문', '메디파나뉴스', '더바이오', 'PRESS9', '프레스나인', '아이알팜', '바이오스펙테이터', '바이오타임즈'] }
    },
    // 담당자 지시로 빼는 유형(감점, 계열사별). re = 제목, press = 매체명(있으면 매체까지 맞을 때만), p = 감점. 제목에 자사 키워드가 있으면 적용하지 않습니다.
    NEG: {
      mitech:  [{ label: 'DART 자동 공시 기사', p: 20, press: '핀포인트뉴스|디지털투데이', re: '공시|지분|취득|처분|보고서|임원|주식|양수도|계약\\s?체결' },
                { label: '척추·신약', p: 15, re: '척추|디스크|신약\\s?(개발|후보|임상)|신약' },
                { label: '카메라·필름', p: 20, re: '카메라|미러리스|렌즈|인스탁스|필름\\s?(카메라|사진)' }],
      synergy: [{ label: 'DART 자동 공시 기사', p: 20, press: '핀포인트뉴스|디지털투데이', re: '공시|지분|취득|처분|보고서|임원|주식|양수도|계약\\s?체결' },
                { label: '식품·유산균·화장품', p: 15, re: '유산균|프로바이오틱스|세포배양식품|배양육|건강기능식품|화장품|식품(?!의약)' },
                { label: '액세서리·뱃지 배지', p: 25, re: '금배지|뱃지|배지\\s?(달|착용)|국회의원\\s?배지' },
                { label: '사업개발(BD) 기사', p: 20, re: '사업\\s?개발|BD\\s?(팀|담당|전략|조직)' }]
    },
    medica:     [{ label: '제약 이슈', w: 4, re: '약가|허가|임상|제네릭|개량신약|급여|식약처|품목허가|리베이트' },
                 { label: '피부·미용 신사업', w: 4, re: 'PDRN|스킨부스터|콜라겐\\s?필러|필러|피부\\s?(재생|미용)|리쥬란' }],
    // 네거티브(리스크) 감시: 제목·요약에 자사명(자사 키워드)과 re 가 함께 있으면 ownW점 가점 + '⚠ 리스크' 표시(관리자 화면 전용, 목록 위쪽 정렬·'⚠ 리스크' 칩으로 모아 보기). 리스크 기사는 자동 선정에서 제외하고 담당자가 직접 판단해 선택합니다.
    //
    // 자사명 없이 reInd 만 맞는 업계 전체 규제 기사는 indW점 가점. 계열사별로 켭니다.
    RISK: {
      sangsangin: { ownW: 8, indW: 0, re: '제재|징계|과징금|과태료|영업\\s?정지|불완전\\s?판매|해킹|(개인)?정보\\s?유출|횡령|배임|압수수색|검찰|수사|고발|기소|소송|논란|의혹|부당|불법|위반|적발|부실|연체율|건전성\\s?(악화|우려)|PF\\s?(부실|리스크)|대주주\\s?적격|꺾기|민원|금감원\\s?(검사|조사)|금융당국\\s?(검사|조사)' },
      mitech:     { ownW: 8, indW: 0, re: '리콜|(자진\\s?)?회수|품질\\s?(부적합|문제|이슈)|부적합|판매\\s?(중지|금지)|허가\\s?(취소|정지)|행정처분|식약처\\s?(점검|조사|적발)|임상\\s?(중단|실패|보류)|특허\\s?(분쟁|침해)|소송|횡령|배임|압수수색|수사|고발|제재|과징금|과태료|논란|의혹|적발|부작용|상장\\s?폐지|관리\\s?종목|거래\\s?정지|감사\\s?의견|의견\\s?거절|파업|산재|사망' },
      synergy:    { ownW: 8, indW: 0, re: '리콜|(자진\\s?)?회수|품질\\s?(부적합|문제|이슈)|부적합|판매\\s?(중지|금지)|허가\\s?(취소|정지)|행정처분|식약처\\s?(점검|조사|적발)|임상\\s?(중단|실패|보류)|특허\\s?(분쟁|침해)|소송|횡령|배임|압수수색|수사|고발|제재|과징금|과태료|논란|의혹|적발|부작용|상장\\s?폐지|관리\\s?종목|거래\\s?정지|감사\\s?의견|의견\\s?거절|파업|산재|사망' },
      medica: {
        ownW: 8, indW: 3,
        re: '행정처분|판매\\s?(중지|금지)|자진\\s?회수|회수\\s?(명령|조치)|허가\\s?취소|리베이트|공정위|공정거래위원회|약사법|GMP\\s?(적발|위반)|허위|과대\\s?광고|부작용|논란|적발|압수수색|수사|고발|제재|과징금|과태료|식약처\\s?(조사|점검)|현장\\s?조사|특별\\s?조사|조사\\s?(착수|나서|받)',
        reInd: '행정처분|판매\\s?(중지|금지)|자진\\s?회수|회수\\s?(명령|조치)|허가\\s?취소|리베이트|약사법|GMP\\s?(적발|위반)|식약처\\s?(조사|점검)|특별\\s?조사'
      }
    },
    // 관심도가 낮은 기사(감점): 부고·운세·사진·장 마감 시황 등
    LOW: '운세|부고|별세|부음|화촉|\\[게시판\\]|\\[알림\\]|\\[사진\\]|\\[영상\\]|\\[마감\\]|\\[개장\\]|주간\\s?일정|오늘의\\s?(뉴스|증시|운세)',
    LOW_PENALTY: 12,
    // 주가·일정 기사 감점(제목에 자사 키워드가 있으면 감점하지 않음)
    STOCK_RE: '특징주|e종목|증시\\s?전망|주요\\s?일정',
    STOCK_PENALTY: 15,
    // 보건복지부 키워드로만 걸렸고, 제목·요약에 의료·제약 관련 말이 없는 기사(국민연금·입양·기부 등)는 크게 감점해 하단으로 내림
    MOEF_OFFTOPIC: { penalty: 50, ctx: '의약|의료|병원|건강|바이오|임상|식약|허가|급여|제네릭|백신|치료|신약|약가|약사|제약|보험|감염|질병|환자|진료|수가|응급|간호|의사|공공의료|의대|필수의료|복약|건기식|화장품|헬스' },
    // 기관명·일반어(식약처·한국은행·한국거래소·'배지' 등)는 '검색어'로만 걸리고 제목에 관련 키워드가 하나도 없으면 감점해 뒤로 내림
    WEAK_KW: '^(식약처|식품의약품안전처|보건복지부|복지부|한국은행|한국거래소|금감원|금융감독원|금융위|금융당국|의약품안전나라|의료기기안심책방|한국의료기기안전정보원|한국의료기기산업협회|한국제약바이오협회|한국의료기기협동조합|한국제약협동조합|AI 의료|배지)$',
    WEAK_PENALTY: 20,
    // 경쟁사·업계 키워드가 제목에는 없고 본문에서만 걸린 기사는 가볍게 감점 (한국모니터링은 업계·기관 기사의 대부분이 제목에 키워드가 있음. 과거 발행 기사로 시험해 보니 15점 이상은 오히려 정확도가 떨어져 8점으로 설정)
    ANCHOR_PENALTY: 8,
    // 기관명·일반어만 일치(제목에 자사·경쟁사·다른 업계 키워드가 하나도 없음)하면 감점: { 계열사: { re: 일치한 키워드 전부가 이 식에 맞을 때, p: 점 } } (2026-12-28 주간 리뷰: 식약처 검색어 자동선정 51건 중 최종 0건)
    WEAK_TITLE: { mitech: { re: '^(식약처|식품의약품안전처)$', p: 8 }, synergy: { re: '^(식약처|식품의약품안전처|의료기기)$', p: 8 } },
    // 자동 선정에서 같은 검색어(matchedKw)로 걸린 기사는 하루 이 건수까지만 (직접 추가 기사 제외)
    KW_CAP: 4,
    // 자사 이슈 급증 경고(관리자 후보 화면 맨 위 배너): 제목에 자사명이 있는 자사 기사가 own 건 이상이거나, 자사 기사 한 이슈를 cov 개 매체 이상이 보도
    SURGE: { own: 15, cov: 10 },
    // 제목에 자사명이 없는 '자사' 기사: 감점하고 자동 선정에서 제외(후보에는 남겨 담당자가 직접 선택)
    OWN_BODY_PENALTY: 10,
    // 해당 검색어로 걸렸는데 제목·요약에 의료·제약 말(MOEF_OFFTOPIC.ctx)이 없는 기사 감점: { 계열사: { 검색어: 점 } }
    CTX_REQUIRED: { medica: { '중국 기술수출': 10 } },
    // 자사명이 본문에만 있고 제목이 종목·주가 나열형(테마주·관련주·수혜주·상한가 등)이면 감점
    LIST_RE: '테마주|관련주|수혜주|대장주|급등주|종목|상한가|하한가|투자심리|밸류에이션|주가\\s?(전망|상승|하락|급등|급락)',
    LIST_PENALTY: 10,
    // 누적 학습에서 제외할 흔한 단어
    STOP: '기자|단독|속보|오늘|내년|올해|지난|이번|관련|대한|위해|통해|따라|이상|이하|개선|추진|확대|강화|발표|출시|진행|예정|공개|계획'
  };

  // 🔥 AI 핫픽: 계열사 탭 맨 끝의 별도 탭(계열사 뉴스와 무관한 요즘 화제). 이름·분야 라벨은 여기서 바꾸고, 수집 검색어는 hot.json 에서 관리
  PRM.HOT = {
    key: 'hot', tab: '🔥 AI 핫픽', title: '🔥 AI 핫픽', sub: '지금 다들 무슨 얘기 하지? 오늘 화제의 뉴스',
    cats: [
      { k: 'ent',    icon: '🎬', label: '연예·문화',   short: '연예' },
      { k: 'tech',   icon: '🤖', label: 'IT·AI',       short: 'IT·AI' },
      { k: 'sports', icon: '⚽', label: '스포츠',      short: '스포츠' },
      { k: 'issue',  icon: '💬', label: '화제·토픽',   short: '화제' },
      { k: 'life',   icon: '💰', label: '생활·재테크', short: '생활·재테크' }
    ],
    DEFAULT_EACH: 2,    // 관리자 화면에서 분야별로 미리 체크해 두는 건수 (5분야 × 2건 = 10건)
    MAX_TOTAL: 12,      // 한 번에 발행할 수 있는 최대 건수
    TREND_N: 3          // '여러 매체가 다뤘어요' 표시를 시작하는 매체 수
  };
  PRM.hotCat = function (k) { var l = PRM.HOT.cats; for (var i = 0; i < l.length; i++) if (l[i].k === k) return l[i]; return null; };

  // 비밀번호 해시 (PBKDF2-SHA256) - 평문 비밀번호는 소스에 저장하지 않습니다.
  PRM.hashPassword = async function (pw) {
    if (!(global.crypto && global.crypto.subtle)) throw new Error('이 브라우저(또는 http 주소)에서는 해시를 만들 수 없습니다. https 주소에서 사용하세요.');
    var enc = new TextEncoder();
    var key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(PRM.ADMIN_PW_SALT), iterations: PRM.ADMIN_PW_ITER }, key, 256);
    return Array.prototype.map.call(new Uint8Array(bits), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  };

  PRM.hashMain = async function (pw) {
    if (!(global.crypto && global.crypto.subtle)) throw new Error('이 브라우저(또는 http 주소)에서는 확인할 수 없습니다. https 주소에서 사용하세요.');
    var enc = new TextEncoder();
    var key = await crypto.subtle.importKey('raw', enc.encode(pw), 'PBKDF2', false, ['deriveBits']);
    var bits = await crypto.subtle.deriveBits({ name: 'PBKDF2', hash: 'SHA-256', salt: enc.encode(PRM.MAIN_PW_SALT), iterations: PRM.ADMIN_PW_ITER }, key, 256);
    return Array.prototype.map.call(new Uint8Array(bits), function (b) { return b.toString(16).padStart(2, '0'); }).join('');
  };

  // ── 테마 (라이트/다크/자동) ───────────────────────────────────────────
  PRM.getThemePref = function () { try { return localStorage.getItem('pr_theme') || 'auto'; } catch (e) { return 'auto'; } };
  PRM.applyTheme = function (pref) {
    var dark = pref === 'dark' || (pref === 'auto' && global.matchMedia && global.matchMedia('(prefers-color-scheme: dark)').matches);
    document.documentElement.setAttribute('data-theme', dark ? 'dark' : 'light');
    var meta = document.querySelector('meta[name="theme-color"]');
    if (meta) meta.setAttribute('content', dark ? '#0D171B' : '#FFFFFF');
  };
  PRM.setThemePref = function (pref) {
    try { localStorage.setItem('pr_theme', pref); } catch (e) {}
    PRM.applyTheme(pref);
  };
  PRM.applyTheme(PRM.getThemePref());
  if (global.matchMedia) {
    var mq = global.matchMedia('(prefers-color-scheme: dark)');
    var onChange = function () { if (PRM.getThemePref() === 'auto') PRM.applyTheme('auto'); };
    if (mq.addEventListener) mq.addEventListener('change', onChange);
  }

  // ── 토스트 ───────────────────────────────────────────────────────────
  PRM.toast = function (msg, ms) {
    var t = document.getElementById('toast');
    if (!t) return;
    t.textContent = msg;
    t.classList.add('show');
    clearTimeout(PRM._tt);
    PRM._tt = setTimeout(function () { t.classList.remove('show'); }, ms || 2600);
  };

  PRM.copyText = async function (text) {
    if (navigator.clipboard && global.isSecureContext) {
      try { await navigator.clipboard.writeText(text); return true; } catch (e) {}
    }
    try {
      var ta = document.createElement('textarea');
      ta.value = text; ta.setAttribute('readonly', '');
      ta.style.cssText = 'position:fixed;top:0;left:0;width:2em;height:2em;opacity:0;font-size:16px';
      document.body.appendChild(ta); ta.focus(); ta.select(); ta.setSelectionRange(0, ta.value.length);
      var ok = document.execCommand('copy'); document.body.removeChild(ta);
      return ok;
    } catch (e) { return false; }
  };

  global.PRM = PRM;
})(window);
