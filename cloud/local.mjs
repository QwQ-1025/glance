import {createServer} from 'node:http';
import {readFile, realpath, stat} from 'node:fs/promises';
import {createReadStream} from 'node:fs';
import {Readable} from 'node:stream';
import {fileURLToPath} from 'node:url';
import {extname, resolve, sep} from 'node:path';
import {homedir} from 'node:os';
import {createScanHandler} from './scan.mjs';

const root = await realpath(fileURLToPath(new URL('..', import.meta.url)));
const keyPath = process.env.DEEPSEEK_KEY_FILE || resolve(homedir(),'.config/glance/deepseek.key');
async function readKey() {
  if (process.env.DEEPSEEK_API_KEY?.trim()) return process.env.DEEPSEEK_API_KEY.trim();
  try {
    const path = await realpath(keyPath);
    if (path === root || path.startsWith(root+sep)) throw Error('Keep the key file outside the public project directory.');
    return (await readFile(path,'utf8')).trim();
  } catch (error) {
    if (error.code === 'ENOENT') return '';
    throw error;
  }
}
const catalog = JSON.parse(await readFile(resolve(root,'reference/foods.json'),'utf8'));
const scan = createScanHandler({foods:catalog,local:true});
const port = Number(process.env.PORT || 8787);
if (!Number.isInteger(port) || port < 1 || port > 65535) throw Error('Invalid port.');
const hosts = new Set(['127.0.0.1:'+port,'localhost:'+port]);
const types = {'.html':'text/html; charset=utf-8','.js':'text/javascript','.mjs':'text/javascript','.json':'application/json','.wasm':'application/wasm','.tflite':'application/octet-stream','.txt':'text/plain','.css':'text/css','.svg':'image/svg+xml','.png':'image/png','.jpg':'image/jpeg'};
const server = createServer(async (req,res) => {
  try {
    if (!hosts.has(req.headers.host) || !req.url?.startsWith('/') || req.url.startsWith('//')) {
      res.writeHead(403); res.end(); return;
    }
    const url = new URL(req.url,'http://'+req.headers.host);
    if (url.pathname === '/scan') {
      const hasBody = !['HEAD','GET'].includes(req.method);
      const request = new Request(url, {
        method:req.method,headers:req.headers,
        ...(hasBody ? {body:Readable.toWeb(req),duplex:'half'} : {})
      });
      let key;
      try { key = await readKey(); } catch {
        res.writeHead(503,{'content-type':'application/json','cache-control':'no-store'});
        res.end(JSON.stringify({error:'The local DeepSeek key file could not be read.'}));
        return;
      }
      const response = await scan(request,{DEEPSEEK_API_KEY:key});
      res.writeHead(response.status,Object.fromEntries(response.headers));
      res.end(await response.text()); return;
    }
    if (!['HEAD','GET'].includes(req.method)) {res.writeHead(405); res.end(); return;}
    const pathname = decodeURIComponent(url.pathname);
    const target = pathname === '/' ? 'index.html' : pathname.slice(1);
    const parts = target.split('/');
    const roots = new Set(['vision','reference','cloud-ui','assets']);
    if (parts.some(p=>!p || p.startsWith('.') || p.includes('\\')) || (parts.length>1 && !roots.has(parts[0]))) {
      res.writeHead(404); res.end(); return;
    }
    const mimetype = types[extname(target)];
    if (!mimetype) {res.writeHead(404);res.end();return;}
    const file = await realpath(resolve(root,target));
    if (!file.startsWith(root+sep)) {res.writeHead(404);res.end();return;}
    const info = await stat(file);
    if (!info.isFile()) {res.writeHead(404);res.end();return;}
    res.writeHead(200,{'content-type':mimetype,'content-length':info.size,'x-content-type-options':'nosniff'});
    if (req.method === 'HEAD') res.end();
    else createReadStream(file).on('error',()=>res.destroy()).pipe(res);
  } catch {
    if (!res.headersSent) res.writeHead(404);
    res.end();
  }
});
server.listen(port,'127.0.0.1',()=>console.log('Glance running at http://127.0.0.1:'+port+'/'));
