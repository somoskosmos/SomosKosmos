const http=require('http'),fs=require('fs'),path=require('path');
const root=process.argv[2], blobs=process.argv[3], port=+process.argv[4];
const types={'.html':'text/html; charset=utf-8','.js':'text/javascript','.jpg':'image/jpeg','.png':'image/png','.woff2':'font/woff2','.webp':'image/webp','.css':'text/css'};
http.createServer((q,r)=>{let u=decodeURIComponent(q.url.split('?')[0]);let f;
 const m=u.match(/^\/_blob\/([0-9a-f]{32})/); if(m) f=path.join(blobs,m[1]+'.jpg'); else {f=path.join(root,u); if(fs.existsSync(f)&&fs.statSync(f).isDirectory()) f=path.join(f,'index.html');}
 fs.readFile(f,(e,b)=>{if(e){r.writeHead(404);r.end('nf');return;} r.writeHead(200,{'content-type':types[path.extname(f)]||'application/octet-stream'}); r.end(b);});
}).listen(port,()=>console.log('design on',port));
