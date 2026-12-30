import os,sys,time
sys.path.insert(0,os.getcwd());import scrape_naver as S
from datetime import datetime
os.environ['NAVER_SPEC']='new'
now=datetime.now(S.KST);pub=S.load_json('published_data.json',{});pool=S.load_json('scraped_pool.json',{});kws=S.load_keywords(pool);hol=S.load_holidays(now.year)
used=pool['usage'].get(now.strftime('%Y-%m-%d'),0);print('used today',used)
nv=S.NaverClient(os.environ['NAVER_CLIENT_ID'],os.environ['NAVER_CLIENT_SECRET'],now,used);st={'naver_disabled':False};t=time.time()
dg={'naverKeywordsOk':0,'naverKeywordsFailed':0,'googleKeywords':0,'googleFailed':0,'errors':[]}
N=S.normalize_title;a='sangsangin';raw=[];real=S.cap_pool
def cap(k,c,g): raw.extend(c); return real(k,c,g)
S.cap_pool=cap
s,e,_=S.auto_window(a,now,hol,False)
keep,n=S.collect_for_affiliate(a,kws[a],nv,st,s,e,now,set(),dg,None)
print('RES',a,'raw',n,'keep',len(keep),'google left',sum(x['source']=='google' for x in keep),'calls',nv.calls,'sec',int(time.time()-t),flush=True)
print('RES',{k:v for k,v in dg.items() if k!='poolCut'})
old=[x for x in pool['affiliates'][a]['articles'] if not x.get('manual')];top=sorted(old,key=lambda x:-x.get('rank',0))[:100];nr={N(x['title']) for x in raw};nk={N(x['title']) for x in keep}
print('RES morning top100 in raw',sum(N(x['title']) in nr for x in top),'in pool',sum(N(x['title']) in nk for x in top))
p=[N(x['title']) for x in pub['published'][a]['articles']];ok={N(x['title']) for x in old}
print('RES published',len(p),'morning pool',sum(x in ok for x in p),'new raw',sum(x in nr for x in p),'new pool',sum(x in nk for x in p))
c0=nv.calls;t=time.time();h=S.collect_hot(nv,now,{},pub)
for k,v in (h or {'cats':{}})['cats'].items(): print('RES hot',k,len(v),[x['title'][:28] for x in v[:4]])
print('RES hot calls',nv.calls-c0,'sec',int(time.time()-t),'total',nv.calls)
