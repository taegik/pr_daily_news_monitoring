/**
 * 뉴스모니터링 '조회·방문 집계'용 구글 Apps Script (v2)
 *
 * 하는 일
 *  - 임직원이 기사를 열면 (계열사, 발행일, 기사 고유값, 제목, 분류, 언론사, 순번)을 'views' 시트에 한 줄 기록합니다.
 *  - 임직원이 사이트를 열면(기기당 하루 1회) (일자, 계열사)를 'visits' 시트에 한 줄 기록합니다.
 *  - 개인을 알아볼 수 있는 정보(이름·메일·기기 정보)는 받지도, 저장하지도 않습니다.
 *  - 임직원 화면의 '많이 본 기사'와, 관리자 화면의 '📈 통계' 탭이 이 주소에서 집계 결과를 가져갑니다.
 *
 * 설치·업데이트 방법은 레포의 SETUP.md '조회·방문 집계 켜기' 를 따라 하세요.
 * (이미 예전 버전을 쓰고 있다면: 코드를 통째로 바꿔 붙이고 [배포 ▸ 배포 관리 ▸ ✏️ ▸ 버전: 새 버전 ▸ 배포] — 주소는 그대로입니다)
 */
var TZ = 'Asia/Seoul';
var VIEW_HEAD = ['시각', '계열사', '발행일', '기사값', '제목', '분류', '언론사', '순번'];
var VISIT_HEAD = ['시각', '일자', '계열사'];
var READ_ROWS = 20000;                       // 집계할 때 읽는 최근 줄 수

function sheet_(name, head) {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(name) || ss.insertSheet(name);
  if (sh.getLastRow() === 0) sh.appendRow(head);
  else if (sh.getLastColumn() < head.length) sh.getRange(1, 1, 1, head.length).setValues([head]);   // 예전 버전 시트에 새 열 제목 보충
  return sh;
}
function clean_(v, re, n) { return String(v || '').replace(re, '').slice(0, n); }

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var p = JSON.parse(e.postData.contents);
    var a = clean_(p.a, /[^a-z]/gi, 20), d = clean_(p.d, /[^0-9]/g, 8);
    if (p.ev === 'visit') {
      if (a && d) sheet_('visits', VISIT_HEAD).appendRow([new Date(), "'" + d, a]);
    } else {
      var k = clean_(p.k, /[^a-z0-9]/gi, 20);
      var c = clean_(p.c, /[^a-z]/gi, 10), o = Math.max(0, Math.min(99, parseInt(p.o, 10) || 0));
      if (k && a && d) sheet_('views', VIEW_HEAD).appendRow([new Date(), a, "'" + d, 'k' + k, String(p.t || '').slice(0, 80), c, String(p.p || '').slice(0, 20), o]);
    }
  } catch (err) {
    // 기록 실패는 임직원 화면에 영향을 주지 않도록 조용히 넘어갑니다.
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
  return ContentService.createTextOutput('ok');
}

function json_(s) { return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON); }
function rows_(sh, cols) {
  var last = sh.getLastRow();
  if (last < 2) return [];
  var from = Math.max(2, last - READ_ROWS + 1);
  return sh.getRange(from, 1, last - from + 1, cols).getValues();
}
function ymd_(t) { return Utilities.formatDate(new Date(t), TZ, 'yyyyMMdd'); }
function num_(v) { return String(v).replace(/[^0-9]/g, ''); }

function doGet(e) {
  var q = e.parameter || {};
  var cache = CacheService.getScriptCache();
  if (q.mode === 'report') return json_(report_(q, cache));

  // 임직원 화면용: 한 계열사·한 발행일의 기사별 조회 수
  var a = clean_(q.a, /[^a-z]/gi, 20), d = clean_(q.d, /[^0-9]/g, 8);
  var ck = 'v:' + a + ':' + d;
  var hit = cache.get(ck);
  if (hit) return json_(hit);
  var out = {};
  if (a && d) rows_(sheet_('views', VIEW_HEAD), 4).forEach(function (r) {
    if (String(r[1]) === a && num_(r[2]) === d) out[r[3]] = (out[r[3]] || 0) + 1;
  });
  var s = JSON.stringify(out);
  cache.put(ck, s, 300);                                        // 5분 동안은 같은 결과를 재사용
  return json_(s);
}

// 관리자 화면용: 최근 N일의 방문·조회 집계 (?mode=report&days=7)
function report_(q, cache) {
  var days = Math.max(1, Math.min(90, parseInt(q.days, 10) || 7));
  var ck = 'r:' + days, hit = cache.get(ck);
  if (hit) return hit;
  var since = ymd_(Date.now() - (days - 1) * 86400000);          // 오늘 포함 N일
  var visits = {}, vByAff = {}, vTotal = 0;
  rows_(sheet_('visits', VISIT_HEAD), 3).forEach(function (r) {
    var d = num_(r[1]); if (!d || d < since) return;
    var a = String(r[2]);
    visits[d] = visits[d] || { n: 0, by: {} };
    visits[d].n++; visits[d].by[a] = (visits[d].by[a] || 0) + 1;
    vByAff[a] = (vByAff[a] || 0) + 1; vTotal++;
  });
  var byDay = {}, byAff = {}, arts = {}, total = 0;
  rows_(sheet_('views', VIEW_HEAD), 8).forEach(function (r) {
    var vd = ymd_(r[0]); if (vd < since) return;
    var a = String(r[1]), id = a + '|' + num_(r[2]) + '|' + r[3];
    byDay[vd] = (byDay[vd] || 0) + 1; byAff[a] = (byAff[a] || 0) + 1; total++;
    var x = arts[id] || (arts[id] = { a: a, d: num_(r[2]), k: String(r[3]), t: String(r[4]), c: String(r[5] || ''), p: String(r[6] || ''), o: +r[7] || 0, n: 0 });
    x.n++;
  });
  var top = Object.keys(arts).map(function (k) { return arts[k]; }).sort(function (x, y) { return y.n - x.n; }).slice(0, 300);
  var s = JSON.stringify({ ok: 1, v: 2, days: days, since: since, at: Utilities.formatDate(new Date(), TZ, 'yyyy-MM-dd HH:mm'),
    visits: { total: vTotal, byAff: vByAff, byDay: visits }, views: { total: total, byAff: byAff, byDay: byDay }, top: top });
  try { cache.put(ck, s, 300); } catch (x) {}                    // 캐시 용량(100KB)을 넘으면 저장만 건너뜀
  return s;
}
