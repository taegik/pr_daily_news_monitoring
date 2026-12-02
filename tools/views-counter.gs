/**
 * 뉴스모니터링 '많이 본 기사' 집계용 구글 Apps Script
 *
 * 하는 일
 *  - 임직원이 기사를 열면 (계열사, 발행일, 기사 고유값, 제목)을 시트에 한 줄 기록합니다.
 *  - 개인을 알아볼 수 있는 정보(이름·메일·기기 정보)는 받지도, 저장하지도 않습니다.
 *  - 임직원 화면이 요청하면 기사별 조회 수를 알려줍니다.
 *
 * 설치 방법은 레포의 SETUP.md '많이 본 기사 집계 켜기' 를 따라 하세요.
 */
var SHEET = 'views';

function sheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var sh = ss.getSheetByName(SHEET) || ss.insertSheet(SHEET);
  if (sh.getLastRow() === 0) sh.appendRow(['시각', '계열사', '발행일', '기사값', '제목']);
  return sh;
}

function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(10000);
    var p = JSON.parse(e.postData.contents);
    var k = String(p.k || '').replace(/[^a-z0-9]/gi, '').slice(0, 20);
    var a = String(p.a || '').replace(/[^a-z]/gi, '').slice(0, 20);
    var d = String(p.d || '').replace(/[^0-9]/g, '').slice(0, 8);
    if (k && a && d) sheet_().appendRow([new Date(), a, "'" + d, 'k' + k, String(p.t || '').slice(0, 80)]);
  } catch (err) {
    // 기록 실패는 임직원 화면에 영향을 주지 않도록 조용히 넘어갑니다.
  } finally {
    try { lock.releaseLock(); } catch (x) {}
  }
  return ContentService.createTextOutput('ok');
}

function doGet(e) {
  var a = String((e.parameter && e.parameter.a) || '').replace(/[^a-z]/gi, '');
  var d = String((e.parameter && e.parameter.d) || '').replace(/[^0-9]/g, '');
  var cache = CacheService.getScriptCache();
  var ck = 'v:' + a + ':' + d;
  var hit = cache.get(ck);
  if (hit) return ContentService.createTextOutput(hit).setMimeType(ContentService.MimeType.JSON);
  var out = {};
  var sh = sheet_();
  var last = sh.getLastRow();
  if (last > 1 && a && d) {
    var from = Math.max(2, last - 4999);                       // 최근 5,000줄만 집계
    sh.getRange(from, 1, last - from + 1, 4).getValues().forEach(function (r) {
      if (String(r[1]) === a && String(r[2]).replace(/[^0-9]/g, '') === d) out[r[3]] = (out[r[3]] || 0) + 1;
    });
  }
  var s = JSON.stringify(out);
  cache.put(ck, s, 300);                                        // 5분 동안은 같은 결과를 재사용
  return ContentService.createTextOutput(s).setMimeType(ContentService.MimeType.JSON);
}
