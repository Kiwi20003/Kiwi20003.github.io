// Genera las portadas de los writeups a partir de su cabecera (title, tipo, cadena, categories, tags).
// Uso, desde la raíz del repositorio y con Playwright instalado:  node tools/portadas.js
const { chromium } = require('playwright');
const fs = require('fs');

const TIPOS = {
  web: { nombre: 'Web', color: '#2f55d4', icono: '<path d="M8 4c-3 0-3 3-3 5s-2 3-3 3c1 0 3 1 3 3s0 5 3 5M16 4c3 0 3 3 3 5s2 3 3 3c-1 0-3 1-3 3s0 5-3 5"/>' },
  subida: { nombre: 'Subida de archivos', color: '#c2500f', icono: '<path d="M12 16V4M6.5 9.5 12 4l5.5 5.5M4 15v5h16v-5"/>' },
  rce: { nombre: 'LFI y RCE', color: '#b3204d', icono: '<path d="m4 6 6 6-6 6M13 19h8"/>' },
  servicios: { nombre: 'Servicios', color: '#0b7a63', icono: '<path d="M4 4h16v6H4zM4 14h16v6H4zM7.5 7h.01M7.5 17h.01"/>' },
  articulo: { nombre: 'Artículo', color: '#3f6212', icono: '<path d="M12 6C10 4.500 7 4 3 4v15c4 0 7 .500 9 2 2-1.500 5-2 9-2V4c-4 0-7 .500-9 2zM12 6v15"/>' },
  cripto: { nombre: 'Criptografía', color: '#6d33c4', icono: '<path d="M6 11h12v10H6zM8.5 11V7.5a3.5 3.5 0 0 1 7 0V11M12 15v2.5"/>' },
};
const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;');
const flecha = '<svg width="34" height="34" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="3" opacity=".7"><path d="m9 5 7 7-7 7"/></svg>';

(async () => {
  const navegador = await chromium.launch();
  const pagina = await navegador.newPage({ viewport: { width: 1200, height: 630 } });
  fs.mkdirSync('assets/img/portadas', { recursive: true });

  for (const fichero of fs.readdirSync('_posts').filter((f) => f.endsWith('.md'))) {
    const cabecera = fs.readFileSync('_posts/' + fichero, 'utf8').split('\n---')[0];
    const campo = (n) => (cabecera.match(new RegExp('^' + n + ': (.*)$', 'm')) || [])[1];
    if (!campo('tipo') || !campo('cadena')) continue;
    const tipo = TIPOS[campo('tipo')];
    if (!tipo) throw new Error('Tipo desconocido en ' + fichero);
    const titulo = JSON.parse(campo('title'));
    const pasos = JSON.parse(campo('cadena')).slice(0, 3);
    const plataforma = campo('tipo') === 'articulo' ? campo('categories').replace(/[[\]]/g, '').split(', ')[1] || ''
      : campo('categories').includes('DockerLabs') ? 'DockerLabs' : 'TryHackMe';
    const etiquetas = campo('tags').replace(/[[\]]/g, '').split(', ');
    const nivel = ['muy-fácil', 'fácil', 'media'].findIndex((n) => etiquetas.includes(n));
    const barras = nivel < 0 ? '' : `<span style="display:flex;align-items:flex-end;gap:7px">${[18, 28, 38]
      .map((h, i) => `<i style="width:14px;height:${h}px;border-radius:3px;background:rgba(255,255,255,${i <= nivel ? 1 : 0.3})"></i>`)
      .join('')}<b style="margin-left:10px;font-size:40px;line-height:38px">${['Muy fácil', 'Fácil', 'Media'][nivel]}</b></span>`;

    await pagina.setContent(`<body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:${tipo.color};color:#fff;font-family:Inter,'DejaVu Sans',sans-serif">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.4" stroke-linecap="round" stroke-linejoin="round"
        style="position:absolute;right:-40px;top:-10px;width:500px;height:500px;opacity:.16">${tipo.icono}</svg>
      <div id="t" style="position:absolute;left:80px;top:96px;font-size:136px;line-height:1.15;font-weight:800;letter-spacing:-4px;white-space:nowrap">${esc(titulo)}</div>
      <div id="c" style="position:absolute;left:80px;top:318px;display:flex;align-items:center;gap:18px;font-size:60px;font-weight:600;white-space:nowrap">${pasos.map((p) => `<span>${esc(p)}</span>`).join(flecha)}</div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:136px;padding:0 80px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.28);font-size:40px">
        <span><b>${tipo.nombre}</b><span style="opacity:.82;margin-left:28px">${plataforma}</span></span>${barras}</div></body>`);
    await pagina.evaluate(() => {
      for (const id of ['t', 'c']) {
        const e = document.getElementById(id);
        let s = parseInt(e.style.fontSize, 10);
        while (e.scrollWidth > 1040 && s > 30) e.style.fontSize = --s + 'px';
      }
    });
    await pagina.screenshot({ path: 'assets/img/portadas/' + fichero.slice(11, -3) + '-v2.png' });
  }
  await navegador.close();
})();
