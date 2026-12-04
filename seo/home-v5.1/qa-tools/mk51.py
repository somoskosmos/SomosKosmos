import re,sys,shutil,os
S=sys.argv[1]; repo=sys.argv[2]
v5=os.path.join(S,'design/v5'); out=os.path.join(S,'design/v51'); os.makedirs(out,exist_ok=True)
for f in os.listdir(v5):
    if f!='index.html': shutil.copy(os.path.join(v5,f),out)
sup=open(os.path.join(v5,'eeba7d4d-7184-48ab-8ab5-8458cd4083fd.js')).read()
sup=sup.replace('https://cdn.jsdelivr.net/npm/react@18.3.1/umd/react.production.min.js','./f7a81d3d-1434-4538-a1b7-b9cc78c34fb4.js').replace('https://cdn.jsdelivr.net/npm/react-dom@18.3.1/umd/react-dom.production.min.js','./38c76307-3a6e-445c-87dd-78b7ad342d1e.js')
open(os.path.join(out,'support.js'),'w').write(sup)
tpl=open(os.path.join(v5,'index.html')).read()
fonts=re.search(r'<style>/\* vietnamese.*?</style>',tpl,re.S).group(0)
h=open(os.path.join(repo,'design/coti-v5.1/Home-v5.1.dc.html')).read()
h=re.sub(r'<link href="https://fonts.googleapis.com/css2[^>]*>',lambda m:fonts,h)
h=h.replace('/_blob/','assets/').replace('./support.js','support.js')
h=re.sub(r'assets/([0-9a-f]{32})',r'assets/\1.jpg',h)
os.makedirs(os.path.join(out,'assets'),exist_ok=True)
for f in os.listdir(os.path.join(repo,'design/coti-v4/assets')): shutil.copy(os.path.join(repo,'design/coti-v4/assets',f),os.path.join(out,'assets'))
open(os.path.join(out,'index.html'),'w').write(h)
# v5 también con support local
t5=tpl.replace('eeba7d4d-7184-48ab-8ab5-8458cd4083fd.js','support.js'); open(os.path.join(v5,'support.js'),'w').write(sup); open(os.path.join(v5,'index.html'),'w').write(t5)
