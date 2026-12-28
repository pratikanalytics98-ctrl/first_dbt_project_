import json,hashlib,copy,sys,shutil
p='/home/claude/lbup/manifest.json'; O='/home/claude/bite/v4/out/'
N={'loop2':('loop1','Endless-Food-Chain-Nugget'),'gem3':('gem2','Which-Gem-Survives-a-T-Rex-Nugget'),'jaw3':('jaw2','Who-Can-Eat-a-Giant-Jawbreaker-Nugget'),'drink2':('drink1','Who-Can-Drink-the-Ocean-Themed'),'lung2':('lung1','Which-Beast-Pops-the-Hot-Air-Balloon-Nugget'),'sour2':('sour1','Who-Can-Eat-the-Sourest-Candy-Nugget')}
X={'loop2':('And then... \U0001F633','And then... Nugget. \U0001F633\U0001F439'),
'gem3':('Did you guess the last gem? \U0001F447','Did you guess the last gem? And did you spot Nugget, the hamster with the gold tooth? \U0001F439\U0001F447'),
'jaw3':('When did you work out who was doing it? \U0001F447','When did you work out it was Nugget? \U0001F439\U0001F447')}
m=json.load(open(p)); E={e['ep']:e for e in m}
for ep in sys.argv[1:]:
    old,f=N[ep]; n=copy.deepcopy(E[old]); n.pop('video_id',None); shutil.copy(O+f+'.mp4',ep+'.mp4'); d=open(ep+'.mp4','rb').read(); n.update(ep=ep,sha=hashlib.sha256(d).hexdigest(),size=len(d),status='pushed',note='brand v2 theme of '+old)
    if ep in X: a,b=X[ep]; assert a in n['desc'],n['desc']; n['desc']=n['desc'].replace(a,b)
    elif ep!='drink2': n['desc']=n['desc'].replace('New Shorts every day','Did you spot Nugget, the hamster with the gold tooth? \U0001F439\n\nNew Shorts every day',1); assert 'Nugget' in n['desc'],n['desc']
    n['desc']=n['desc'].replace('Two new Shorts every day','New Shorts every day')
    if 'Nugget' in n['desc'] and 'nugget the hamster' not in n['tags']: n['tags']=n['tags'][:-1]+['nugget the hamster']+n['tags'][-1:]
    m=[e for e in m if e['ep']!=ep]+[n]; print(ep,n['date'],n['time'],n['size'],n['title'],sum(map(len,n['tags']))); print(n['desc'][:330].replace('\n',' / '))
json.dump(m,open(p,'w'),ensure_ascii=False,indent=1)
