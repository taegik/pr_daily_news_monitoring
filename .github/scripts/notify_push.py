#!/usr/bin/env python3
"""발행되면 해당 계열사 알림 구독자에게 푸시(OneSignal)를 보냅니다.

- push 로 실행: 직전 커밋과 비교해 '오늘 날짜로 새로 발행된' 계열사에만 보냅니다(같은 날 재발행·과거 날짜 수정은 제외).
  단, 관리자가 재발행 때 '알림 다시 보내기'를 체크하면(entry.renotify 값이 바뀜) 재발행도 보냅니다.
- 수동 실행(workflow_dispatch): TEST_CORP 에 계열사를 넣으면 그 계열사 구독자에게 시험 알림을 보냅니다.
- 보내기 전에 실제 사이트에 새 발행 내용이 올라왔는지 확인하고, 3분 안에 안 올라오면 사이트 배포를 한 번 다시 실행한 뒤 4분 더 기다립니다. 확인되면 바로 발송합니다.
- ONESIGNAL_REST_API_KEY 가 없으면 아무것도 보내지 않고 안내만 남깁니다.
"""
import json, os, subprocess, sys, time, urllib.request, urllib.error, datetime

APP_ID = os.environ.get('ONESIGNAL_APP_ID', '')
KEY = os.environ.get('ONESIGNAL_REST_API_KEY', '')
SITE = os.environ.get('SITE_URL', 'https://taegik.github.io/pr_daily_news_monitoring/')
BEFORE = os.environ.get('BEFORE_SHA', '')
TEST_CORP = os.environ.get('TEST_CORP', '').strip()
ONLY = [x for x in os.environ.get('ONLY_CORPS', '').split(',') if x]      # 예약 발행: 이 계열사에만 보냄(그 사이 직접 발행한 곳과 중복 방지)

WAIT_FIRST = int(os.environ.get('WAIT_FIRST', '180'))   # 1차: 사이트 반영을 기다리는 시간(초). 보통 1분 안에 끝납니다.
WAIT_RETRY = int(os.environ.get('WAIT_RETRY', '240'))   # 2차: 사이트 배포를 다시 실행한 뒤 더 기다리는 시간(초)
WAIT_STEP = 10

def live_entries():
    """실제 사이트(GitHub Pages)에 올라가 있는 published_data.json 의 published 항목."""
    url = SITE + 'published_data.json?cb=' + str(int(time.time()))
    req = urllib.request.Request(url, headers={'Cache-Control': 'no-cache', 'User-Agent': 'pr-news-notify'})
    with urllib.request.urlopen(req, timeout=20) as r:
        return json.loads(r.read().decode('utf-8')).get('published', {})

def poll_site(cur, targets, limit):
    """limit 초 동안 사이트 반영을 확인합니다. 반영 안 된 계열사 목록을 돌려줍니다(빈 목록 = 모두 반영)."""
    same = lambda a, b: json.dumps(a, sort_keys=True, ensure_ascii=False) == json.dumps(b, sort_keys=True, ensure_ascii=False)
    t0 = time.time()
    while True:
        try:
            live = live_entries()
            pending = [a for a in targets if not same(live.get(a), cur[a])]
            if not pending:
                print(f'사이트 반영 확인 완료 ({int(time.time() - t0)}초 대기)'); return []
        except Exception as e:
            pending = list(targets); print(f'사이트 확인 중 오류(재시도): {e}')
        if time.time() - t0 >= limit:
            return pending
        print(f'사이트 반영 대기 중… 미반영: {", ".join(pending)}'); time.sleep(WAIT_STEP)

def request_redeploy():
    """사이트 배포(pages.yml)를 한 번 다시 실행합니다. (GitHub 일시 오류로 배포가 실패한 경우 대비)"""
    token, repo = os.environ.get('GITHUB_TOKEN', ''), os.environ.get('GITHUB_REPOSITORY', '')
    if not token or not repo:
        print('배포 재실행 요청에 필요한 토큰/저장소 정보가 없어 건너뜁니다.'); return False
    req = urllib.request.Request(f'https://api.github.com/repos/{repo}/actions/workflows/pages.yml/dispatches',
                                 data=json.dumps({'ref': 'main'}).encode('utf-8'), method='POST',
                                 headers={'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json', 'Content-Type': 'application/json', 'User-Agent': 'pr-news-notify'})
    try:
        with urllib.request.urlopen(req, timeout=20) as r:
            print(f'사이트 배포 재실행을 요청했습니다 (HTTP {r.status}).'); return True
    except urllib.error.HTTPError as e:
        print(f'배포 재실행 요청 실패 HTTP {e.code}: {e.read().decode("utf-8", "ignore")[:200]}')
    except Exception as e:
        print(f'배포 재실행 요청 실패: {e}')
    return False

def wait_for_site(cur, targets):
    """새 발행 내용이 사이트에 실제로 반영될 때까지 기다립니다.
    1차 대기(WAIT_FIRST) 안에 반영되지 않으면 사이트 배포를 한 번 다시 실행하고 2차 대기(WAIT_RETRY).
    그래도 확인하지 못하면 알림을 보냅니다(알림이 아예 안 가는 것보다 낫다고 판단)."""
    pending = poll_site(cur, targets, WAIT_FIRST)
    if not pending:
        return True
    print(f'{WAIT_FIRST}초 안에 반영되지 않았습니다 → 사이트 배포를 다시 실행합니다. 미반영: {", ".join(pending)}')
    request_redeploy()
    pending = poll_site(cur, pending, WAIT_RETRY)
    if not pending:
        return True
    print(f'재배포 후에도 반영을 확인하지 못해 그대로 알림을 보냅니다. 미확인: {", ".join(pending)}')
    return False

def kst_today():
    return (datetime.datetime.utcnow() + datetime.timedelta(hours=9)).strftime('%Y.%m.%d')

def load_prev():
    if not BEFORE or set(BEFORE) == {'0'}:
        return {}
    try:
        out = subprocess.run(['git', 'show', f'{BEFORE}:published_data.json'], capture_output=True, text=True, check=True).stdout
        return json.loads(out).get('published', {})
    except Exception:
        return {}

def label(entry):
    d = entry.get('date', '')
    try:
        y, m, dd = d.split('.')
        return f"{int(m)}/{int(dd)}({entry.get('dayLabel', '')})"
    except Exception:
        return d

def report(nid):
    """OneSignal 이 실제로 몇 대에 보냈는지 잠시 뒤 확인해 로그에 남깁니다(문제 원인 파악용)."""
    for wait in (8, 15, 25):
        time.sleep(wait)
        try:
            req = urllib.request.Request(f'https://api.onesignal.com/notifications/{nid}?app_id={APP_ID}', headers={'Authorization': f'Key {KEY}'})
            with urllib.request.urlopen(req, timeout=20) as r:
                d = json.loads(r.read().decode('utf-8') or '{}')
            keys = ('successful', 'failed', 'errored', 'remaining', 'converted', 'queued_at', 'completed_at', 'platform_delivery_stats', 'target_channel', 'filters')
            print('   ↳ 발송 결과: ' + json.dumps({k: d.get(k) for k in keys if k in d}, ensure_ascii=False))
            if d.get('remaining') in (0, None) and d.get('completed_at'): return
        except Exception as e:
            print(f'   ↳ 결과 조회 실패: {e}')

def md_label(entry):
    """제목용 짧은 날짜 (예: 12/15)"""
    try:
        y, m, dd = (entry.get('date') or '').split('.')
        return f"{int(m)}/{int(dd)}"
    except Exception:
        return entry.get('date', '')

def clip(text, n):
    t = ' '.join((text or '').split())
    return t if len(t) <= n else t[:n - 1].rstrip() + '…'

def send(aff, entry, test=False):
    arts = entry.get('articles') or []
    name = entry.get('name') or aff
    heads = sorted([a for a in arts if a.get('head')], key=lambda a: a['head'])   # 헤드라인 1순위가 대표 기사
    ordered = heads + [a for a in arts if a not in heads]
    lead = ordered[0] if ordered else {}
    top = clip(lead.get('title'), 30)
    # 제목에 오늘의 대표 기사 한 줄: "[12/15] 상상인 · 금감원 제재 수위…" (기사가 없으면 예전 제목)
    title = f"[{md_label(entry)}] {name} · {top}" if top else f"[{label(entry)}] {name} 뉴스모니터링"
    second = clip(ordered[1].get('title'), 36) if len(ordered) > 1 else ''
    body = f"{name} 뉴스모니터링 · 오늘의 주요 기사 {len(arts)}건" + (f"\n· {second}" if second else '')
    if test:
        title, body = '[시험] ' + title, '알림 시험 발송입니다. 정상적으로 도착했는지 확인해 주세요.'
    payload = {
        'app_id': APP_ID, 'target_channel': 'push',
        'filters': [{'field': 'tag', 'key': f'n_{aff}', 'relation': '=', 'value': '1'}],
        'headings': {'en': title, 'ko': title}, 'contents': {'en': body, 'ko': body},
        'url': f'{SITE}index.html?corp={aff}', 'ttl': 43200,
        'web_push_topic': f'news-{aff}',
    }
    req = urllib.request.Request('https://api.onesignal.com/notifications?c=push', data=json.dumps(payload).encode('utf-8'),
                                 headers={'Content-Type': 'application/json; charset=utf-8', 'Authorization': f'Key {KEY}'}, method='POST')
    try:
        with urllib.request.urlopen(req, timeout=30) as r:
            res = json.loads(r.read().decode('utf-8') or '{}')
            print(f'[{aff}] 발송 요청 완료 (id={res.get("id")}, 응답={json.dumps({k: v for k, v in res.items() if k != "id"}, ensure_ascii=False)})')
            if res.get('id'): report(res['id'])
            else: print(f'[{aff}] ⚠️ 알림 ID가 없습니다 → 이 계열사 알림을 켠 기기가 없거나 요청이 거절됐을 수 있습니다.')
            return True
    except urllib.error.HTTPError as e:
        print(f'[{aff}] 발송 실패 HTTP {e.code}: {e.read().decode("utf-8", "ignore")[:300]}')
    except Exception as e:
        print(f'[{aff}] 발송 실패: {e}')
    return False

def main():
    if not APP_ID or not KEY:
        print('ONESIGNAL_APP_ID / ONESIGNAL_REST_API_KEY 가 설정되지 않아 알림을 보내지 않습니다.')
        return 0
    cur = json.load(open('published_data.json', encoding='utf-8')).get('published', {})
    if TEST_CORP:
        if TEST_CORP not in cur:
            print(f'알 수 없는 계열사: {TEST_CORP}'); return 1
        return 0 if send(TEST_CORP, cur[TEST_CORP], test=True) else 1
    if os.environ.get('MANUAL_RUN') and not (ONLY and BEFORE):
        print('시험할 계열사(test_corp)를 넣어 주세요.'); return 1
    prev, today, fails = load_prev(), kst_today(), 0
    def is_new(a, e):      # 하루 첫 발행이거나, 관리자가 '알림 다시 보내기'를 체크한 재발행(renotify 값이 바뀜)
        p = prev.get(a) or {}
        return e.get('date') == today and (p.get('date') != today or (e.get('renotify') and e.get('renotify') != p.get('renotify')))
    targets = [a for a, e in cur.items() if is_new(a, e) and (not ONLY or a in ONLY)]
    if not targets:
        print('오늘 새로 발행된 계열사가 없어 알림을 보내지 않습니다.'); return 0
    wait_for_site(cur, targets)      # 알림을 눌렀을 때 예전 화면이 보이지 않도록, 사이트에 새 내용이 올라온 뒤에 발송
    for a in targets:
        if not send(a, cur[a]): fails += 1
    return 1 if fails else 0

if __name__ == '__main__':
    sys.exit(main())
