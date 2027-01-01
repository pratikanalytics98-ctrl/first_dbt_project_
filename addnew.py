"""python3 addnew.py <spec.json>   spec: list of entries with 'file' = name in v4/out"""
import json,hashlib,shutil,sys
p='/home/claude/lbup/manifest.json'; O='/home/claude/bite/v4/out/'; m=json.load(open(p))
for n in json.load(open(sys.argv[1])):
    f=n.pop('file'); shutil.copy(O+f+'.mp4',n['ep']+'.mp4'); d=open(n['ep']+'.mp4','rb').read(); n.update(sha=hashlib.sha256(d).hexdigest(),size=len(d),status='pushed'); m=[e for e in m if e['ep']!=n['ep']]+[n]; t=sum(map(len,n['tags'])); assert len(n['title'])<=100 and t<430; print(n['ep'],n['date'],n['time'],len(d),'tags',t,'title',len(n['title']))
json.dump(m,open(p,'w'),ensure_ascii=False,indent=1)
