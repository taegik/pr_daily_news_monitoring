import os,sys,json,time
sys.path.insert(0,os.getcwd());import scrape_naver as S
from datetime import datetime
now=datetime.now(S.KST);pub=S.load_json('published_data.json',{});pool=S.load_json('scraped_pool.json',{});kws=S.load_keywords(pool);hol=S.load_holidays(now.year)
cid,sec=os.environ['NAVER_CLIENT_ID'],os.environ['NAVER_CLIENT_SECRET']
R={}
S.cap_real=S.cap_pool
for spec in ('old','new'):
    os.environ['NAVER_SPEC']=spec;nv=S.NaverClient(cid,sec,now);st={'naver_disabled':False};t=time.time();dg={'naverKeywordsOk':0,'naverKeywordsFailed':0,'googleKeywords':0,'googleFailed':0,'errors':[]}
    for a in ('sangsangin','mitech','synergy','medica'):
        raw=[]
        def cap(k,c,g,raw=raw): raw.extend(c); return S.cap_real(k,c,g)
        S.cap_pool=cap
        s,e,_=S.auto_window(a,now,hol,False)
        keep,n=S.collect_for_affiliate(a,kws[a],nv,st,s,e,now,set(),dg,None)
        R[spec,a]=(raw,keep)
        print(spec,a,'raw',n,'keep',len(keep),'google in keep',sum(x['source']=='google' for x in keep),'calls',nv.calls,'sec',int(time.time()-t),flush=True)
    print({k:v for k,v in dg.items() if k!='poolCut'})
    h=S.collect_hot(nv,now,{},pub);print('hot',{k:len(v) for k,v in (h or {'cats':{}})['cats'].items()},'calls',nv.calls,'sec',int(time.time()-t));R[spec,'hot']=h
N=S.normalize_title
for a in ('sangsangin','mitech','synergy','medica'):
    o,n=R['old',a],R['new',a];on={N(x['title']) for x in o[0]};nn={N(x['title']) for x in n[0]};nv={N(x['title']) for x in n[0] if x['source']!='google'}
    top=sorted(o[0],key=lambda x:-x['rank'])[:100];tn=[N(x['title']) for x in top];nk={N(x['title']) for x in n[1]}
    print('==',a,'old raw',len(on),'found by new',len(on&nn),'by naver only',len(on&nv),'| new-only',len(nn-on),'| old top100 in new raw',sum(x in nn for x in tn),'(naver only',sum(x in nv for x in tn),') in new pool',sum(x in nk for x in tn))
    p=[N(x['title']) for x in pub['published'][a]['articles']]
    print('   published today',len(p),'old raw',sum(x in on for x in p),'new raw',sum(x in nn for x in p),'naver-only',sum(x in nv for x in p),'old pool',sum(x in {N(y['title']) for y in o[1]} for x in p),'new pool',sum(x in nk for x in p))
    g=[x for x in n[1] if x['source']=='google'];print('   google unresolved in pool',sum('news.google.com' in x['url'] for x in g),'/',len(g),[ (x['press'],x['title'][:25],x['url'][:50]) for x in g[:4]])
