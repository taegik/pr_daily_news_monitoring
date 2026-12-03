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
                     contact: { name: '김태기', rank: '과장', role: 'PR팀 / EX', mobile: '010-9065-6685', email: 'sioll@naver.com' } },
      neurobiogen: { name: '뉴로바이오젠',    title: '뉴로바이오젠 위클리 모니터링', manager: 'PR팀', cycle: '주 1회 (매주 금요일)', publishHour: 9, weeklyDay: 5,
                     quote: '과학의 진보는 불가능해 보이는 질문을 던지는 데서 시작된다.', author: '알베르트 아인슈타인',
                     contact: { name: '김성목', rank: '대리', role: 'PR팀 / BC', mobile: '010-9340-2068', email: 'sungmok2068@naver.com' } },
      // 사회공헌: 계열사가 아니라 '주간 리포트' 형태의 구분값입니다 (매주 금요일 발행).
      // type: 'report' 이면 임직원 화면이 주간 리포트 레이아웃(키워드·금주의 코멘트·섹션·종합 인사이트)으로 바뀝니다.
      csr:         { name: '사회공헌',        type: 'report', title: '사회공헌 위클리 모니터링', manager: 'PR팀 사회공헌담당',
                     cycle: '주 1회 (매주 금요일)', publishHour: 9, weeklyDay: 5,
                     target: 9, min: 6, quota: { target: 9, own: 3, comp: 3, ind: 3, press: 2 },
                     quote: '', author: '',
                     catLabels: { own: 'SI 고정', comp: 'Weekly SI', ind: 'CSR 트렌드' },
                     catDescs:  { own: '상상인 SI 고정 키워드', comp: 'CSR 트렌드 관련 비고정 키워드', ind: '사회공헌 전반 동향' },
                     sectionTitles: { own: 'SI 고정 키워드 이슈', comp: 'Weekly SI 키워드 이슈', ind: '사회공헌 트렌드' },
                     fixedKeywords: ['휠체어', '이동성', '자립지원', '조직문화', '임직원참여'],
                     weeklyKeywords: ['비즈니스기반', '지역사회', 'IT사회공헌', '의료사회공헌'],
                     closing: '회사와 사회를 위한 따뜻한 마음에 언제나 귀기울입니다.\n사회공헌활동에 많은 관심과 다양한 의견 부탁 드립니다.',
                     contact: { name: '권현우', rank: '과장', role: 'PR팀 / SI', mobile: '010-4728-4484', email: 'khyunwoo4@hanmail.net' } }
    },
    // ── 담당자 서명(임직원 화면 맨 하단) 공통 주소 ──────────────────────────
    CONTACT_ADDRESS: { text: '서울특별시 영등포구 여의대로 108', detail: '파크원 타워1 49층' },
    CATS: {
      own:  { label: '자사',   desc: '자사 직접 보도' },
      comp: { label: '경쟁사', desc: '주요 경쟁사 동향' },
      ind:  { label: '업계',   desc: '정책·규제·산업 전반' }
    },
    // keywords.json 에 없는 구분값의 기본 검색 키워드 (관리자 ▸ 키워드 탭에서 저장하면 keywords.json 이 우선)
    DEFAULT_KW: {
      csr: {
        own: ['휠체어', '이동권', '자립지원', '조직문화 사회공헌', '임직원 참여 사회공헌'],
        comp: ['비즈니스 기반 사회공헌', '지역사회 사회공헌', 'IT 사회공헌', '의료 사회공헌'],
        ind: ['사회공헌', 'CSR', '소셜임팩트', '임직원 봉사활동', 'ESG 사회공헌', '사회적가치']
      }
    },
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
    mitech:     [{ label: '의료기기 이슈', w: 4, re: '식약처|허가|승인|의료기기|MDR|FDA|수출|수주|공급계약|임상' }],
    synergy:    [{ label: '바이오·연구 이슈', w: 4, re: '식약처|허가|승인|의료기기|바이오|수출|수주|공급계약|임상|연구' }],
    medica:     [{ label: '제약 이슈', w: 4, re: '약가|허가|임상|제네릭|개량신약|급여|식약처|품목허가|리베이트' }],
    neurobiogen:[{ label: '신약 이슈', w: 4, re: '임상|치매|알츠하이머|비만|신약|기술이전|라이선스|FDA|허가' }],
    csr:        [{ label: '사회공헌 이슈', w: 4, re: '사회공헌|ESG|기부|봉사|후원|지속가능|상생|나눔|기탁' }],
    // 관심도가 낮은 기사(감점): 부고·운세·사진·장 마감 시황 등
    LOW: '운세|부고|별세|부음|화촉|\\[게시판\\]|\\[알림\\]|\\[사진\\]|\\[영상\\]|\\[마감\\]|\\[개장\\]|주간\\s?일정|오늘의\\s?(뉴스|증시|운세)',
    LOW_PENALTY: 12,
    // 보건복지부 키워드로만 걸렸고, 제목·요약에 의료·제약 관련 말이 없는 기사(국민연금·입양·기부 등)는 크게 감점해 하단으로 내림
    MOEF_OFFTOPIC: { penalty: 50, ctx: '의약|의료|병원|건강|바이오|임상|식약|허가|급여|제네릭|백신|치료|신약|약가|약사|제약|보험|감염|질병|환자|진료|수가|응급|간호|의사|공공의료|의대|필수의료|복약|건기식|화장품|헬스' },
    // 기관명·일반어(식약처·한국은행·한국거래소·'배지' 등)는 '검색어'로만 걸리고 제목에 관련 키워드가 하나도 없으면 감점해 뒤로 내림
    WEAK_KW: '^(식약처|식품의약품안전처|보건복지부|복지부|한국은행|한국거래소|금감원|금융감독원|금융위|금융당국|의약품안전나라|의료기기안심책방|한국의료기기안전정보원|한국의료기기산업협회|한국제약바이오협회|한국의료기기협동조합|한국제약협동조합|AI 의료|배지)$',
    WEAK_PENALTY: 20,
    // 누적 학습에서 제외할 흔한 단어
    STOP: '기자|단독|속보|오늘|내년|올해|지난|이번|관련|대한|위해|통해|따라|이상|이하|개선|추진|확대|강화|발표|출시|진행|예정|공개|계획'
  };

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
