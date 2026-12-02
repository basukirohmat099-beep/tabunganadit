// QR Studio server v2 - tahan banting (tidak crash karena error kecil)
// ====== EDIT DI SINI ======
const PORT = process.env.PORT || process.env.SERVER_PORT || 2000;
const TOKEN = process.env.ADMIN_TOKEN || 'ganti-token-ini';
// ==========================
const http=require('http'),fs=require('fs'),path=require('path'),crypto=require('crypto');
const DB=path.join(__dirname,'data.json');
const load=()=>{try{return JSON.parse(fs.readFileSync(DB,'utf8'))}catch{return{}}};
const save=d=>{try{fs.writeFileSync(DB,JSON.stringify(d,null,1));return true}catch(e){console.error('Gagal simpan data.json:',e.message);return false}};
const send=(r,c,b,t='application/json')=>{if(r.headersSent)return;r.writeHead(c,{'Content-Type':t+'; charset=utf-8'});r.end(typeof b==='string'?b:JSON.stringify(b))};
const body=q=>new Promise(res=>{let s='',big=false;q.on('data',c=>{s+=c;if(s.length>2e5){big=true;s=''}});q.on('end',()=>{try{res(big?{}:JSON.parse(s))}catch{res({})}});q.on('error',()=>res({}))});
const page=()=>{for(const f of ['public/index.html','index.html']){try{return fs.readFileSync(path.join(__dirname,f),'utf8')}catch{}}return null};
const ADMIN=`<!doctype html><meta charset=utf-8><meta name=viewport content="width=device-width,initial-scale=1"><title>Admin QR Studio</title>
<style>body{font:15px system-ui;max-width:800px;margin:2rem auto;padding:0 1rem}table{width:100%;border-collapse:collapse}td,th{padding:8px;border-bottom:1px solid #8884;text-align:left}button{cursor:pointer}</style>
<h2>Panel Admin - Desain Tersimpan</h2><table id=t></table>
<script>const T=prompt('Admin token')||'';const H={'x-token':T};
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
async function L(){const r=await fetch('/api/admin/list',{headers:H});if(!r.ok){t.innerHTML='<tr><td>Token salah</td></tr>';return}
const d=await r.json();t.innerHTML='<tr><th>Nama<th>Isi<th>Tema<th>Tanggal<th></tr>'+Object.entries(d).map(([i,x])=>'<tr><td>'+esc(x.name)+'<td>'+esc(x.text.slice(0,40))+'<td>#'+(x.theme+1)+'<td>'+new Date(x.at).toLocaleString()+'<td><a href="/?d='+i+'" target=_blank>buka</a> <button onclick="D(\\''+i+'\\')">hapus</button>').join('')}
async function D(i){await fetch('/api/admin/delete?id='+i,{method:'POST',headers:H});L()}L()</script>`;

async function handle(q,r){
  const u=new URL(q.url,'http://x'),p=u.pathname;
  if(p==='/health')return send(r,200,{ok:1});
  if(q.method==='POST'&&p==='/api/save'){
    const b=await body(q);if(!b.text||b.theme==null)return send(r,400,{error:'data kurang'});
    const id=crypto.randomBytes(4).toString('hex'),d=load();
    d[id]={name:String(b.name||'Tanpa nama').slice(0,60),text:String(b.text).slice(0,2000),theme:+b.theme||0,at:Date.now()};
    return save(d)?send(r,200,{id}):send(r,500,{error:'gagal simpan'});
  }
  if(p.startsWith('/api/design/')){const x=load()[p.split('/').pop()];return x?send(r,200,x):send(r,404,{error:'tidak ada'})}
  if(p.startsWith('/api/admin/')){
    if(q.headers['x-token']!==TOKEN)return send(r,401,{error:'unauthorized'});
    if(p.endsWith('/list'))return send(r,200,load());
    if(p.endsWith('/delete')){const d=load();delete d[u.searchParams.get('id')];save(d);return send(r,200,{ok:1})}
  }
  if(p==='/admin')return send(r,200,ADMIN,'text/html');
  if(p==='/'||p==='/index.html'){const h=page();return h?send(r,200,h,'text/html'):send(r,500,'File index.html tidak ditemukan. Upload folder public/ ke server.','text/plain')}
  send(r,404,{error:'not found'});
}
const srv=http.createServer((q,r)=>{handle(q,r).catch(e=>{console.error('Error request:',e.message);send(r,500,{error:'server error'})})});
srv.on('error',e=>{console.error(e.code==='EADDRINUSE'?'Port '+PORT+' sudah dipakai. Ganti PORT di server.js.':'Server error: '+e.message)});
process.on('uncaughtException',e=>console.error('uncaught:',e.message));
process.on('unhandledRejection',e=>console.error('unhandled:',e&&e.message));
srv.listen(PORT,'0.0.0.0',()=>console.log('QR Studio jalan di port '+PORT));
