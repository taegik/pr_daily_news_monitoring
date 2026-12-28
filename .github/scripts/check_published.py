#!/usr/bin/env python3
"""발행 누락 점검: 오늘 발행되어야 하는 계열사 중 아직 발행되지 않은 곳을 찾습니다.
- 매일 발행: 평일(공휴일·회사 휴무일 제외) 오늘 날짜로 발행되어 있어야 함
- 주간 발행 계열사: 현재 없음
- START_DATE(환경변수) 이전에는 점검하지 않음 (베타 기간 알림 방지)
사용: check_published.py [YYYY-MM-DD]   (날짜를 생략하면 한국 시간 오늘)
결과: missing.md(이슈 본문) 작성, GITHUB_OUTPUT 에 missing=건수 기록
"""
import datetime, json, os, sys
from zoneinfo import ZoneInfo

NAMES = {'sangsangin': '상상인', 'mitech': '엠아이텍', 'synergy': '시너지이노베이션', 'medica': '메디카코리아'}
DAILY = ['sangsangin', 'mitech', 'synergy', 'medica']
WEEKLY = []


def load(path, default):
    try:
        with open(path, encoding='utf-8') as f:
            return json.load(f)
    except Exception:
        return default


arg = (sys.argv[1] if len(sys.argv) > 1 else '') or os.environ.get('INPUT_DATE', '')
today = datetime.date.fromisoformat(arg) if arg else datetime.datetime.now(ZoneInfo('Asia/Seoul')).date()
start = datetime.date.fromisoformat(os.environ.get('START_DATE', '2000-01-01'))

cal = (load('holiday_calendar.json', {}) or {}).get('dates', {})
cfg = load('holidays.json', {}) or {}
iso = today.isoformat()
off = today.weekday() >= 5 or iso in cal or iso in (cfg.get('add') or [])
if iso in (cfg.get('remove') or []) and today.weekday() < 5:
    off = False

missing = []
if today < start:
    print(f'{iso}: 점검 시작일({start}) 전이라 건너뜁니다.')
elif off:
    print(f'{iso}: 쉬는 날이라 점검하지 않습니다.')
else:
    pub = (load('published_data.json', {}) or {}).get('published', {})
    want = today.strftime('%Y.%m.%d')
    booked = (load('reviews/scheduled.json', {}) or {}).get('items', {})      # 오늘 늦은 시각으로 예약된 곳은 누락으로 보지 않음
    now = datetime.datetime.now(datetime.timezone.utc)
    targets = DAILY + (WEEKLY if today.weekday() == 4 else [])
    for a in targets:
        got = (pub.get(a) or {}).get('date', '없음')
        b = booked.get(a) or {}
        if got != want and b and not b.get('failed') and b['entry']['date'] == want and datetime.datetime.fromisoformat(b['at'].replace('Z', '+00:00')) > now:
            print(f'  예약됨: {NAMES.get(a, a)} ({b["at"]})')
        elif got != want:
            missing.append((a, got))
    print(f'{iso}: 점검 대상 {len(targets)}곳 중 미발행 {len(missing)}곳')

lines = [f'{today.strftime("%Y.%m.%d")} 기준, 아직 발행되지 않은 계열사입니다 (점검 시각 09:40).', '']
lines += [f'- {NAMES.get(a, a)} — 마지막 발행일: {got}' for a, got in missing]
lines += ['', '관리자 페이지에서 수집·발행을 진행해 주세요. 휴일이면 [설정]의 회사 휴무일에 등록하면 점검에서 제외됩니다.']
open('missing.md', 'w', encoding='utf-8').write('\n'.join(lines) + '\n')
out = os.environ.get('GITHUB_OUTPUT')
if out:
    with open(out, 'a', encoding='utf-8') as f:
        f.write(f'missing={len(missing)}\n')
for a, got in missing:
    print(f'  미발행: {NAMES.get(a, a)} (마지막 발행 {got})')
