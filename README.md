# QR Studio
Jalankan lokal : `ADMIN_TOKEN=rahasia123 npm start`  -> http://localhost:3000
Panel admin    : http://localhost:3000/admin (pakai ADMIN_TOKEN)
Deploy VPS     : `npm i -g pm2 && ADMIN_TOKEN=rahasia123 PORT=3000 pm2 start server.js --name qr-studio` lalu pasang nginx reverse proxy
Deploy PaaS    : Railway/Render/Fly - upload folder ini, set env ADMIN_TOKEN, start command `npm start`
