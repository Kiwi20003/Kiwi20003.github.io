// Genera las portadas de los writeups a partir de su cabecera (title, tipo, cadena, categories, tags).
// Uso, desde la raíz del repositorio y con Playwright instalado:  node tools/portadas.js
const { chromium } = require('playwright');
const fs = require('fs');

// Los tipos están en _data/tipos.yml, que comparten la web y este script
const TIPOS = {};
let actual;
for (const linea of fs.readFileSync('_data/tipos.yml', 'utf8').split('\n')) {
  const tipo = linea.match(/^(\w+):$/);
  const dato = linea.match(/^  (\w+): (["'])(.*)\2$/);
  if (tipo) actual = TIPOS[tipo[1]] = {};
  else if (dato) actual[dato[1]] = dato[3];
}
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
    const niveles = ['Muy fácil', 'Fácil', 'Media'];
    const nivel = niveles.indexOf(campo('dificultad'));
    const barras = nivel < 0 ? '' : `<span style="display:flex;align-items:flex-end;gap:7px">${[18, 28, 38]
      .map((h, i) => `<i style="width:14px;height:${h}px;border-radius:3px;background:rgba(255,255,255,${i <= nivel ? 1 : 0.3})"></i>`)
      .join('')}<b style="margin-left:10px;font-size:40px;line-height:38px">${niveles[nivel]}</b></span>`;

    await pagina.setContent(`<body style="margin:0;width:1200px;height:630px;position:relative;overflow:hidden;background:${tipo.color};color:#fff;font-family:Inter,'DejaVu Sans',sans-serif">
      <svg viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round"
        style="position:absolute;right:72px;top:72px;width:200px;height:200px;opacity:.4">${tipo.icono}</svg>
      <div id="t" style="position:absolute;left:80px;top:72px;height:200px;display:flex;align-items:center;font-size:136px;font-weight:800;letter-spacing:-4px;white-space:nowrap">${esc(titulo)}</div>
      <div id="c" style="position:absolute;left:80px;top:318px;display:flex;align-items:center;gap:18px;font-size:60px;font-weight:600;white-space:nowrap">${pasos.map((p) => `<span>${esc(p)}</span>`).join(flecha)}</div>
      <div style="position:absolute;left:0;right:0;bottom:0;height:136px;padding:0 80px;display:flex;align-items:center;justify-content:space-between;background:rgba(0,0,0,.28);font-size:40px">
        <span><b>${tipo.nombre}</b><span style="opacity:.82;margin-left:28px">${plataforma}</span></span>${barras}</div></body>`);
    await pagina.evaluate(() => {
      // El título deja libre el hueco del icono; la cadena va por debajo y usa todo el ancho
      for (const [id, ancho] of [['t', 800], ['c', 1040]]) {
        const e = document.getElementById(id);
        let s = parseInt(e.style.fontSize, 10);
        while (e.scrollWidth > ancho && s > 30) e.style.fontSize = --s + 'px';
      }
    });
    await pagina.screenshot({ path: 'assets/img/portadas/' + fichero.slice(11, -3) + '-v3.png' });
  }

  // Imagen que sale al compartir el inicio
  const kiwi = fs.readFileSync('assets/img/avatar.png').toString('base64');
  await pagina.setContent(`<body style="margin:0;width:1200px;height:630px;display:flex;align-items:center;gap:60px;padding:0 80px;box-sizing:border-box;background:#0d140c;color:#fff;font-family:Inter,'DejaVu Sans',sans-serif">
    <img src="data:image/png;base64,${kiwi}" width="360" height="360">
    <div><div style="font-size:112px;font-weight:800;letter-spacing:-3px">Kiwi20003</div>
    <div style="margin-top:20px;font-size:44px;line-height:1.35;color:#bef264">Writeups de TryHackMe y DockerLabs, artículos y proyectos</div></div></body>`);
  await pagina.screenshot({ path: 'assets/img/social.png' });
  await navegador.close();
})();
