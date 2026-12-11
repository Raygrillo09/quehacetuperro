// Genera las tarjetas de producto como HTML estático dentro de index.html (mejor para Google)
// a partir de productos.json. Uso: node construir.mjs
import fs from 'node:fs';
const TAG = '5chollostech-21';
const URL_TIENDA = 'https://raygrillo09.github.io/quehacetuperro/';
const { productos } = JSON.parse(fs.readFileSync('productos.json', 'utf8'));
const esc = s => String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const enlace = p => p.asin ? `https://www.amazon.es/dp/${p.asin}?tag=${TAG}` : `https://www.amazon.es/s?k=${encodeURIComponent(p.q)}&tag=${TAG}`;

const tarjeta = (p, nav) => `<article class="card" data-cat="${esc(p.cat)}" id="${nav ? 'n-' : ''}${p.id}">
  <div class="foto${p.amb ? '' : ' oficial'}">${p.amb
    ? `<img class="amb" src="img/${p.amb}" alt="${esc(p.alt)} en uso" loading="lazy" width="600" height="800"><img class="mini" src="img/${p.img}" alt="${esc(p.alt)}" loading="lazy" width="200" height="200">`
    : `<img src="img/${p.img}" alt="${esc(p.alt)}" loading="lazy" width="600" height="750">`}${nav ? '<span class="chip">🎄 Regalo</span>' : ''}${p.fav ? '<span class="fav">❤️ Favorito del canal</span>' : ''}</div>
  <div class="txt">
    <span class="etq">${esc(p.etq)}</span>
    <h3>${esc(p.t)}</h3>
    ${p.marca ? `<div class="marca-p">Marca: ${esc(p.marca)}</div>` : ''}
    <p>${esc(p.d)}</p>
    <ul class="puntos">${p.puntos.map(x => `<li>${esc(x)}</li>`).join('')}</ul>
    <a class="ver" href="${enlace(p)}" target="_blank" rel="nofollow sponsored noopener">Ver precio en Amazon →<small>Opiniones reales · envío rápido</small></a>
    ${p.v ? `<a class="video" href="${p.v}" target="_blank" rel="noopener">▶ Sale en este vídeo</a>` : ''}
  </div>
</article>`;

let html = fs.readFileSync('index.html', 'utf8');
const pon = (marca, contenido) => {
  const re = new RegExp(`(<!--${marca}-->)[\\s\\S]*?(<!--/${marca}-->)`);
  if (!re.test(html)) throw new Error('Falta la marca ' + marca);
  html = html.replace(re, `$1\n${contenido}\n$2`);
};
pon('NAVIDAD', productos.filter(p => p.nav).map(p => tarjeta(p, true)).join('\n'));
pon('MOSAICO', productos.slice(0, 4).map(p => `<img src="img/${p.amb || p.img}" alt="" width="300" height="300">`).join(''));
pon('PRODUCTOS', productos.map(p => tarjeta(p, false)).join('\n'));
// datos para el test «¿Qué le regalo?» (usa el mismo HTML de la tarjeta)
pon('DATOS', `<script type="application/json" id="datos">${JSON.stringify(productos.map(p => ({ id: p.id, t: p.t, e: p.e, g: p.g, fav: !!p.fav, nav: !!p.nav, html: tarjeta(p, false) }))).replace(/</g, '\\u003c')}</script>`);
// datos estructurados para Google
const ld = {
  '@context': 'https://schema.org', '@type': 'ItemList', name: 'Productos para perros recomendados por ¿Qué hace tu perro?',
  itemListElement: productos.map((p, i) => ({ '@type': 'ListItem', position: i + 1, url: `${URL_TIENDA}#${p.id}`, name: p.t, image: URL_TIENDA + 'img/' + p.img })),
};
pon('LD', `<script type="application/ld+json">${JSON.stringify(ld)}</script>`);
fs.writeFileSync('index.html', html);
const hoy = new Date().toISOString().slice(0, 10);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n  <url><loc>${URL_TIENDA}</loc><lastmod>${hoy}</lastmod></url>\n</urlset>\n`);
console.log(`ok: ${productos.length} productos (${productos.filter(p => p.nav).length} en Navidad)`);
