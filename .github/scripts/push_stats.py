#!/usr/bin/env python3
"""OneSignal 에서 '알림 성과'(발송·성공·실패·눌러서 연 횟수)와 구독 기기 수를 모아 reviews/push_stats.json 에 저장합니다.

- 개인 정보는 다루지 않습니다. 알림 한 건당 숫자(성공/실패/클릭)와 계열사별 구독 기기 '수'만 저장합니다.
- 관리자 화면 [📈 통계 ▸ 알림 성과]가 이 파일을 읽습니다. (reviews/ 는 임직원 사이트에 배포되지 않습니다)
- ONESIGNAL_REST_API_KEY 가 없으면 아무것도 하지 않습니다.
"""
import json, os, re, sys, time, urllib.request, urllib.error, urllib.parse, datetime

APP_ID = os.environ.get('ONESIGNAL_APP_ID', '')
KEY = os.environ.get('ONESIGNAL_REST_API_KEY', '')
OUT = os.environ.get('OUT_FILE', 'reviews/push_stats.json')
KEEP_DAYS = 60

def call(url):
    last = None
    for scheme in ('Key', 'Basic'):                      # 새 키 형식(Key)이 기본, 예전 형식(Basic)은 보조
        req = urllib.request.Request(url, headers={'Authorization': f'{scheme} {KEY}', 'Accept': 'application/json'})
        try:
            with urllib.request.urlopen(req, timeout=30) as r:
                return json.loads(r.read().decode('utf-8') or '{}')
        except urllib.error.HTTPError as e:
            last = f'HTTP {e.code} {e.read().decode("utf-8", "ignore")[:200]}'
            if e.code not in (401, 403): break
        except Exception as e:
            last = str(e); break
    raise RuntimeError(last)

def kst(ts):
    return (datetime.datetime.utcfromtimestamp(ts) + datetime.timedelta(hours=9)).strftime('%Y-%m-%d %H:%M')

def notifications():
    out, offset, cutoff = [], 0, time.time() - KEEP_DAYS * 86400
    while offset < 500:
        d = call(f'https://api.onesignal.com/notifications?app_id={APP_ID}&limit=50&offset={offset}&kind=1')   # kind=1: 대시보드/API 로 보낸 알림
        items = d.get('notifications') or []
        if not items: break
        for n in items:
            ts = n.get('send_after') or n.get('queued_at') or 0
            if ts and ts < cutoff: return out
            head = (n.get('headings') or {}).get('ko') or (n.get('headings') or {}).get('en') or ''
            m = re.search(r'corp=([a-z0-9_]+)', n.get('url') or '')
            if not m or head.startswith('[시험]'): continue            # 시험 알림·다른 용도 알림은 제외
            out.append({'id': n.get('id'), 'aff': m.group(1), 'at': kst(ts) if ts else '', 'title': head,
                        'ok': n.get('successful') or 0, 'fail': (n.get('failed') or 0) + (n.get('errored') or 0),
                        'click': n.get('converted') or 0, 'left': n.get('remaining') or 0})
        offset += len(items)
        if len(items) < 50: break
    return out

def subscribers():
    """계열사별 알림 구독 기기 수(합계만). 조회 방식이 막혀 있으면 None 과 이유를 돌려줍니다."""
    by, total, offset = {}, 0, 0
    try:
        while offset < 6000:
            d = call(f'https://api.onesignal.com/players?app_id={APP_ID}&limit=300&offset={offset}')
            pl = d.get('players') or []
            if not pl: break
            for p in pl:
                if (p.get('notification_types') or 0) < 1 or p.get('invalid_identifier'): continue     # 알림을 받을 수 있는 기기만
                total += 1
                for k, v in (p.get('tags') or {}).items():
                    if k.startswith('n_') and str(v) == '1': by[k[2:]] = by.get(k[2:], 0) + 1
            offset += len(pl)
            if len(pl) < 300: break
        if total == 0: return None, '구독 기기 목록이 비어 있어(조회 방식 미지원) 최근 발송 도착 수로 대신합니다'
        return {'total': total, 'by': by}, ''
    except Exception as e:
        return None, str(e)[:200]

def main():
    if not APP_ID or not KEY:
        print('ONESIGNAL_APP_ID / ONESIGNAL_REST_API_KEY 가 없어 알림 성과를 모으지 않습니다.'); return 0
    notes = notifications()
    subs, err = subscribers()
    obj = {'updatedAt': kst(time.time()), 'subscribers': subs, 'subsError': err, 'notifications': notes}
    os.makedirs(os.path.dirname(OUT), exist_ok=True)
    json.dump(obj, open(OUT, 'w', encoding='utf-8'), ensure_ascii=False, indent=1)
    print(f'알림 {len(notes)}건, 구독 기기 {subs and subs["total"]} 저장 → {OUT}' + (f' (구독 기기 조회 실패: {err})' if err else ''))
    return 0

if __name__ == '__main__':
    sys.exit(main())
