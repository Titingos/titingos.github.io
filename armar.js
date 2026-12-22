// Lo corre GitHub solo cada vez que cambia el código (Actions › Armar catálogo). Crea la carpeta de cada página de config.js,
// guarda la última lista buena (lista.js) y copia las fotos nuevas. No hay que correrlo a mano.
const fs = require('fs'), crypto = require('crypto');
global.window = {}; eval(fs.readFileSync('config.js', 'utf8'));
const v = crypto.createHash('md5').update(['app.js', 'app.css', 'config.js'].map(f => fs.readFileSync(f)).join('')).digest('hex').slice(0, 8);
const pagina = (n, s) => `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>${n} · Titingos</title><meta name="description" content="${s}. Toque su talla y pida por WhatsApp.">
<meta property="og:title" content="${n} · Titingos"><meta property="og:description" content="Toque su talla y pida por WhatsApp.">
<link href="https://fonts.googleapis.com/css2?family=Baloo+2:wght@800&family=Nunito:wght@400;700;800&display=swap" rel="stylesheet">
<link rel="stylesheet" href="/app.css?v=${v}"></head><body>
<div id="app"></div><div id="cart"></div><div id="zoom"><b>✕</b><img alt=""></div>
<script src="/config.js?v=${v}"></script><script src="/fotos.js"></script><script src="/lista.js"></script><script src="/app.js?v=${v}"></script>
</body></html>
`;
(async () => {
  for (const [p, P] of Object.entries(window.PAGINAS)) if (p !== 'pijamas') { fs.mkdirSync(p, { recursive: true }); fs.writeFileSync(p + '/index.html', pagina(P.nom, P.sub)); }
  fs.writeFileSync('index.html', '<!DOCTYPE html><meta charset="utf-8"><title>Titingos</title><meta http-equiv="refresh" content="0;url=/catalogo/"><a href="/catalogo/">Ver catálogo Titingos</a>\n');
  const d = await (await fetch(window.CFG.conector)).json();
  if (!d.ok || d.items.length < 20) throw new Error('El conector no dio una lista buena: se queda la anterior');
  fs.writeFileSync('lista.js', 'window.LISTA=' + JSON.stringify(d) + ';\n');
  fs.mkdirSync('fotos', { recursive: true });
  for (const f of new Set(d.items.map(i => i.f))) if (!fs.existsSync(`fotos/${f}.jpg`)) {
    const r = await fetch(`https://lh3.googleusercontent.com/d/${f}=w640-h900-rj`);
    if (r.ok && /jpeg/.test(r.headers.get('content-type'))) fs.writeFileSync(`fotos/${f}.jpg`, Buffer.from(await r.arrayBuffer())); else console.log('Sin foto', f, r.status);
  }
  const l = fs.readdirSync('fotos').map(x => x.slice(0, -4)); fs.writeFileSync('fotos.js', 'window.FOTOS=' + JSON.stringify(l) + ';\n');
  console.log(d.items.length + ' tallas, ' + l.length + ' fotos');
})().catch(e => { console.error(e); process.exit(1); });
