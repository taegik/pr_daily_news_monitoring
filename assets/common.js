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
                     contact: { name: '박한솔', rank: '대리', role: 'PR팀 / IR', mobile: '010-6701-8003', email: 'hansol.park@mitechglobal.com' } },
      synergy:     { name: '시너지이노베이션', manager: 'PR팀', cycle: '매일 오전 9시~9시반', publishHour: 9,
                     quote: '시너지는 전체가 부분의 합보다 크다는 것을 증명한다.', author: '스티븐 코비',
                     contact: { name: '박한솔', rank: '대리', role: 'PR팀 / IR', mobile: '010-6701-8003', email: 'hansol.park@mitechglobal.com' } },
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
