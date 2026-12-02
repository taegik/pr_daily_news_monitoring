#!/usr/bin/env python3
"""발행되면 해당 계열사 알림 구독자에게 푸시(OneSignal)를 보냅니다.

- push 로 실행: 직전 커밋과 비교해 '오늘 날짜로 새로 발행된' 계열사에만 보냅니다(같은 날 재발행·과거 날짜 수정은 제외).
- 수동 실행(workflow_dispatch): TEST_CORP 에 계열사를 넣으면 그 계열사 구독자에게 시험 알림을 보냅니다.
- ONESIGNAL_REST_API_KEY 가 없으면 아무것도 보내지 않고 안내만 남깁니다.
"""
import json, os, subprocess, sys, urllib.request, urllib.error, datetime

APP_ID = os.environ.get('ONESIGNAL_APP_ID', '')
KEY = os.environ.get('ONESIGNAL_REST_API_KEY', '')
SITE = os.environ.get('SITE_URL', 'https://taegik.github.io/pr_daily_news_monitoring/')
BEFORE = os.environ.get('BEFORE_SHA', '')
TEST_CORP = os.environ.get('TEST_CORP', '').strip()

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

def send(aff, entry, test=False):
    arts = entry.get('articles') or []
    name = entry.get('name') or aff
    title = f"[{label(entry)}] {name} 뉴스모니터링"
    heads = sorted([a for a in arts if a.get('head')], key=lambda a: a['head'])   # 헤드라인 1순위가 대표 기사
    lead = heads[0] if heads else (arts[0] if arts else {})
    top = lead.get('title') or ''
    top = top if len(top) <= 40 else top[:39] + '…'
    body = f"오늘의 주요 기사 {len(arts)}건이 발행되었습니다." + (f"\n{top}" if top else '')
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
            print(f'[{aff}] 발송 요청 완료 (id={res.get("id")}, 수신 대상 {res.get("recipients", "-")})')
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
    prev, today, fails = load_prev(), kst_today(), 0
    targets = [a for a, e in cur.items() if e.get('date') == today and (prev.get(a) or {}).get('date') != today]
    if not targets:
        print('오늘 새로 발행된 계열사가 없어 알림을 보내지 않습니다.'); return 0
    for a in targets:
        if not send(a, cur[a]): fails += 1
    return 1 if fails else 0

if __name__ == '__main__':
    sys.exit(main())
