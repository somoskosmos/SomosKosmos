import sys,re,json,base64,os,gzip,zlib
src,out=sys.argv[1],sys.argv[2]
os.makedirs(out,exist_ok=True)
h=open(src,encoding='utf-8').read()
def block(t):
    m=re.search(r'<script type="__bundler/%s">\s*(.*?)\s*</script>'%t,h,re.S);return json.loads(m.group(1))
man=block('manifest');tpl=block('template');ext=block('ext_resources')
ext_map={e['uuid']:e['id'] for e in ext}
ext_of={'image/jpeg':'.jpg','image/png':'.png','image/webp':'.webp','font/woff2':'.woff2','application/javascript':'.js','text/javascript':'.js','image/svg+xml':'.svg'}
names={}
for u,v in man.items():
    d=base64.b64decode(v['data'])
    if v.get('compressed'):
        try:d=gzip.decompress(d)
        except Exception:d=zlib.decompress(d)
    fn=u+ext_of.get(v['mime'],'.bin')
    open(os.path.join(out,fn),'wb').write(d);names[u]=fn
    print(u,v['mime'],len(d),ext_map.get(u,''))
for u,fn in names.items():
    tpl=tpl.replace(u,fn)
open(os.path.join(out,'index.html'),'w').write(tpl)
