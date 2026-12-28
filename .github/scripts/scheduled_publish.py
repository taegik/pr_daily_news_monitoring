#!/usr/bin/env python3
"""관리자 화면에서 건 '예약 발행'을 정해진 시각에 발행합니다. (scheduled_publish.yml 에서 실행)

- 예약은 reviews/scheduled.json 의 items[계열사] 에 있습니다. (reviews/ 는 사이트에 배포되지 않음)
- 가장 가까운 예약이 HORIZON 안에 있으면 그 시각까지 기다리면서 POLL 초마다 저장소를 다시 읽습니다.
  → 기다리는 중의 시각 변경·취소·추가가 그대로 반영됩니다. HORIZON 밖이면 바로 끝나고, 매시간 실행이 이어받습니다.
- 발행과 예약 삭제는 한 커밋으로 올립니다. 다른 저장과 충돌하면 최신 내용을 받아 처음부터 다시 만듭니다.
- 예약 날짜가 지나 버린 예약은 발행하지 않고 failed 로 표시한 뒤 실행을 실패로 남깁니다(GitHub 실패 메일).
- GITHUB_TOKEN 으로 올린 커밋은 다른 워크플로를 깨우지 않으므로, 배포·보관함·알림을 직접 실행 요청합니다.
"""
import datetime, json, math, os, subprocess, sys, time, urllib.request

KST = datetime.timezone(datetime.timedelta(hours=9))
SCHED = 'reviews/scheduled.json'
PUB = 'published_data.json'
HORIZON = int(os.environ.get('HORIZON', str(5 * 3600)))
MAX_RUN = int(os.environ.get('MAX_RUN', str(5 * 3600 + 1200)))   # GitHub 작업 한도(6시간) 전에 끝내고 다음 실행에 넘김
POLL = int(os.environ.get('POLL', '20'))


def git(*a, check=True):
    r = subprocess.run(['git', *a], capture_output=True, text=True)
    if check and r.returncode:
        raise RuntimeError(f'git {a[0]} 실패: {r.stderr.strip()[:300]}')
    return r


def now():
    return datetime.datetime.now(KST)


def load(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except FileNotFoundError:
        return default


def save(path, obj):
    os.makedirs(os.path.dirname(path) or '.', exist_ok=True)
    with open(path, 'w', encoding='utf-8') as f:
        json.dump(obj, f, ensure_ascii=False, indent=2)


def when(item):
    return datetime.datetime.fromisoformat(item['at'].replace('Z', '+00:00')).astimezone(KST)


def waiting(sched):
    return {a: x for a, x in (sched.get('items') or {}).items() if not x.get('failed')}


def rnd(x):                       # 관리자 화면(자바스크립트)과 같은 소수 둘째 자리 반올림
    v = math.floor(x * 100 + 0.5) / 100
    return int(v) if v == int(v) else v


def learn(cur, e, words):         # admin.html doPublish 의 누적 학습과 같은 계산
    L = cur or {'n': 0, 'press': {}, 'words': {}, 'cat': {'own': 0, 'comp': 0, 'ind': 0}}
    if L.get('last') == e['date']:
        return L
    for m in ('press', 'words'):
        L[m] = {k: v for k, v in ((k, rnd(v * 0.97)) for k, v in L[m].items()) if v >= 0.3}
    for a, ws in zip(e['articles'], words):
        L['press'][a['press']] = rnd(L['press'].get(a['press'], 0) + 1)
        for w in ws:
            L['words'][w] = rnd(L['words'].get(w, 0) + 1)
        L['cat'][a['category']] = L['cat'].get(a['category'], 0) + 1
    L['words'] = dict(sorted(L['words'].items(), key=lambda kv: -kv[1])[:400])
    L['n'] = L.get('n', 0) + 1
    L['last'] = e['date']
    return L


def apply(aff, item):
    """published_data.json 에서 이 계열사 부분만 바꿉니다."""
    e = item['entry']
    d = load(PUB, {'history': {}, 'published': {}})
    d.setdefault('published', {})[aff] = e
    hist = dict.fromkeys(d.setdefault('history', {}).get(aff) or [])
    hist.update(dict.fromkeys(n for n in item.get('norms', []) if n))
    d['history'][aff] = list(hist)[-800:]
    d.setdefault('learn', {})[aff] = learn(d['learn'].get(aff), e, item.get('words') or [[]] * len(e['articles']))
    save(PUB, d)
    snap = item.get('snap')
    if snap:                      # 주간 리뷰용 기록 (admin.html snapshotReview 와 같은 형식)
        p = f"reviews/data/{e['date'].replace('.', '-')}_{aff}.json"
        cur = load(p, None)
        snap['rev'] = (cur.get('rev') or 1) + 1 if cur else 1
        if cur:
            snap['first'] = cur.get('first') or {k: cur.get(k) for k in ('auto', 'autoAlgo', 'final', 'head')}
        save(p, snap)


def sync():
    git('fetch', '-q', '--depth=1', 'origin', 'main')
    git('reset', '-q', '--hard', 'FETCH_HEAD')
    return load(SCHED, {'items': {}})


def publish_due():
    """시각이 된 예약을 발행합니다. (발행한 계열사, 직전 커밋, 날짜가 지난 계열사) 를 돌려줍니다."""
    for i in range(6):
        sched = sync()
        base = git('rev-parse', 'HEAD').stdout.strip()
        done, late = [], []
        for aff, item in waiting(sched).items():
            if when(item) > now():
                continue
            if item['entry']['date'] != now().strftime('%Y.%m.%d'):
                item['failed'] = '예약 시각에 실행되지 못하고 날짜가 지나 발행하지 않았습니다.'
                late.append(aff)
                continue
            apply(aff, item)
            done.append(aff)
        for aff in done:
            del sched['items'][aff]
        if not done and not late:
            return [], base, []
        save(SCHED, sched)
        git('add', PUB, 'reviews')
        names = ', '.join(json.load(open(PUB, encoding='utf-8'))['published'][a]['name'] for a in done)
        git('commit', '-q', '-m', f'publish: {names} daily news 예약 발행 ({now():%Y.%m.%d %H:%M})' if done else 'schedule: 날짜가 지난 예약 표시 [skip ci]')
        if git('push', '-q', 'origin', 'HEAD:main', check=False).returncode == 0:
            return done, base, late
        print(f'다른 저장과 겹쳐 최신 내용으로 다시 만듭니다 ({i + 1}/6)')
        time.sleep(2 * (i + 1))
    raise RuntimeError('6번 시도했지만 저장하지 못했습니다. 예약은 그대로 남아 있습니다.')


def dispatch(workflow, inputs=None):
    repo, token = os.environ.get('GITHUB_REPOSITORY', ''), os.environ.get('GITHUB_TOKEN', '')
    body = json.dumps({'ref': 'main', **({'inputs': inputs} if inputs else {})}).encode()
    for i in range(3):
        try:
            req = urllib.request.Request(f'https://api.github.com/repos/{repo}/actions/workflows/{workflow}/dispatches', data=body, method='POST',
                                         headers={'Authorization': f'Bearer {token}', 'Accept': 'application/vnd.github+json', 'User-Agent': 'pr-news-schedule'})
            urllib.request.urlopen(req, timeout=20).close()
            print(f'실행 요청: {workflow}')
            return True
        except Exception as x:
            print(f'{workflow} 실행 요청 실패({i + 1}/3): {x}')
            time.sleep(3)
    return False


def main():
    t0, bad, errs = time.time(), False, 0
    while True:
        try:
            sched = sync()
            errs = 0
        except RuntimeError as x:            # 기다리는 중의 일시적인 네트워크 오류는 넘어감
            errs += 1
            print(x)
            if errs >= 10:
                raise
            time.sleep(POLL)
            continue
        times = [when(x) for x in waiting(sched).values()]
        if not times:
            print('남은 예약이 없습니다.')
            break
        left = (min(times) - now()).total_seconds()
        if left <= 0:
            done, base, late = publish_due()
            if done:
                print('예약 발행 완료: ' + ', '.join(done))
                ok = [dispatch('pages.yml'), dispatch('archive.yml'), dispatch('push_notify.yml', {'only': ','.join(done), 'before': base})]
                bad = bad or not all(ok)
            if late:
                print('::error::날짜가 지난 예약이 있어 발행하지 않았습니다: ' + ', '.join(late))
                bad = True
            continue
        if left > HORIZON:
            print(f'가장 가까운 예약까지 {left / 3600:.1f}시간 남아 다음 실행에 넘깁니다.')
            break
        if time.time() - t0 > MAX_RUN:
            dispatch('scheduled_publish.yml')
            break
        time.sleep(min(left + 0.5, POLL))
    return 1 if bad else 0


if __name__ == '__main__':
    sys.exit(main())
