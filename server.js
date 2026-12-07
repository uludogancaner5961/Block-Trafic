import http from 'http';import fs from 'fs';import path from 'path';import {fileURLToPath} from 'url';
const root=path.dirname(fileURLToPath(import.meta.url)),T={'.html':'text/html','.js':'text/javascript','.css':'text/css','.json':'application/json'};
http.createServer((q,s)=>{let p=path.normalize(decodeURIComponent(q.url.split('?')[0]));if(p==='/'||p==='\\')p='/index.html';
const f=path.join(root,p);if(!f.startsWith(root)){s.writeHead(403);return s.end()}
fs.readFile(f,(e,d)=>{if(e){s.writeHead(404);return s.end('404')}s.writeHead(200,{'Content-Type':T[path.extname(f)]||'application/octet-stream'});s.end(d)})
}).listen(3000,()=>console.log('Block Traffic: http://localhost:3000'));
