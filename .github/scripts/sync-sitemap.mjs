import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';

const BASE_URL = 'https://antiruskontrol.github.io/4i4';
const TODAY = new Date().toISOString().split('T')[0];

function escapeXml(str = '') {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&apos;');
}

function encodeUrlPath(filePath) {
  return filePath
    .split('/')
    .map((segment) => encodeURIComponent(segment))
    .join('/');
}

// Завантаження EXHIBITIONS_DATA з gallery-data.js
const rawGalleryJs = fs.readFileSync('gallery-data.js', 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(
  `${rawGalleryJs}\nwindow.__DATA__ = typeof EXHIBITIONS_DATA !== 'undefined' ? EXHIBITIONS_DATA : window.EXHIBITIONS_DATA;`,
  sandbox
);
const exhibitions = sandbox.window.__DATA__ || [];

// ==========================================
// 1. ГЕНЕРАЦІЯ ОСНОВНОГО sitemap.xml
// ==========================================
const lines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"',
  '        xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
];

// Головна сторінка
lines.push('  <url>');
lines.push(`    <loc>${BASE_URL}/</loc>`);
lines.push(`    <lastmod>${TODAY}</lastmod>`);
lines.push('    <changefreq>weekly</changefreq>');
lines.push('    <priority>1.0</priority>');
if (fs.existsSync('poster1.png')) {
  lines.push('    <image:image>');
  lines.push(`      <image:loc>${BASE_URL}/poster1.png</image:loc>`);
  lines.push('    </image:image>');
}
lines.push('  </url>');

// Статичні сторінки студії
const extraPages = [
  { file: 'copilot.html', priority: '0.95' },
  { file: 'exhibitions.html', priority: '0.95' },
  { file: 'projects.html', priority: '0.95' }
];

for (const page of extraPages) {
  if (fs.existsSync(page.file)) {
    lines.push('  <url>');
    lines.push(`    <loc>${BASE_URL}/${page.file}</loc>`);
    lines.push(`    <lastmod>${TODAY}</lastmod>`);
    lines.push('    <changefreq>weekly</changefreq>');
    lines.push(`    <priority>${page.priority}</priority>`);
    lines.push('  </url>');
  }
}

// Усі галереї художників
for (const artist of exhibitions) {
  if (!artist.pageUrl) continue;
  lines.push('  <url>');
  lines.push(`    <loc>${BASE_URL}/${escapeXml(artist.pageUrl)}</loc>`);
  lines.push(`    <lastmod>${TODAY}</lastmod>`);
  lines.push('    <changefreq>weekly</changefreq>');
  lines.push('    <priority>0.9</priority>');

  if (artist.tileImage && artist.folder) {
    const tilePath = encodeUrlPath(`${artist.folder}/${artist.tileImage}`);
    const tileTitle = escapeXml(
      `${artist.artist} — цифрова галерея (${artist.category || 'Експозиція'})`
    );
    lines.push('    <image:image>');
    lines.push(`      <image:loc>${BASE_URL}/${tilePath}</image:loc>`);
    lines.push(`      <image:title>${tileTitle}</image:title>`);
    lines.push('    </image:image>');
  }
  lines.push('  </url>');
}

// Сторінки кейсів projects/*.html
if (fs.existsSync('projects-data.js')) {
  const rawProjJs = fs.readFileSync('projects-data.js', 'utf8');
  const projSandbox = { window: {} };
  vm.createContext(projSandbox);
  vm.runInContext(
    `${rawProjJs}\nwindow.__PROJ__ = typeof PROJECTS_DATA !== 'undefined' ? PROJECTS_DATA : window.PROJECTS_DATA;`,
    projSandbox
  );
  const projectsList = projSandbox.window.__PROJ__ || [];

  for (const pr of projectsList) {
    const caseFile = `projects/${pr.id}.html`;
    if (fs.existsSync(caseFile)) {
      lines.push('  <url>');
      lines.push(`    <loc>${BASE_URL}/${caseFile}</loc>`);
      lines.push(`    <lastmod>${TODAY}</lastmod>`);
      lines.push('    <changefreq>weekly</changefreq>');
      lines.push('    <priority>0.85</priority>');
      if (pr.logo) {
        lines.push('    <image:image>');
        lines.push(`      <image:loc>${BASE_URL}/${encodeUrlPath(pr.logo)}</image:loc>`);
        lines.push(`      <image:title>${escapeXml(pr.title || pr.id)}</image:title>`);
        lines.push('    </image:image>');
      }
      lines.push('  </url>');
    }
  }
}

lines.push('</urlset>');
fs.writeFileSync('sitemap.xml', lines.join('\n') + '\n', 'utf8');
console.log('sitemap.xml успішно оновлено.');

// ==========================================
// 2. ГЕНЕРАЦІЯ КАРТИ ЗОБРАЖЕНЬ sitemap-images.xml
// ==========================================
const imgLines = [
  '<?xml version="1.0" encoding="UTF-8"?>',
  '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">'
];

for (const artist of exhibitions) {
  if (!artist.pageUrl || !artist.folder || !fs.existsSync(artist.folder)) continue;

  const artistImages = [];
  const subDirs = fs
    .readdirSync(artist.folder, { withFileTypes: true })
    .filter((d) => d.isDirectory())
    .map((d) => d.name);

  for (const sub of subDirs) {
    const subPath = path.join(artist.folder, sub);
    const files = fs
      .readdirSync(subPath)
      .filter((f) => /\.(webp|jpg|jpeg|png)$/i.test(f))
      .sort((a, b) => a.localeCompare(b, undefined, { numeric: true }));

    for (let i = 0; i < files.length; i++) {
      const file = files[i];
      const relUrl = encodeUrlPath(`${artist.folder}/${sub}/${file}`);
      const title = escapeXml(`${artist.artist} - ${sub} #${i + 1}`);
      artistImages.push({ loc: `${BASE_URL}/${relUrl}`, title });
    }
  }

  if (artistImages.length > 0) {
    imgLines.push('  <url>');
    imgLines.push(`    <loc>${BASE_URL}/${escapeXml(artist.pageUrl)}</loc>`);
    imgLines.push(`    <lastmod>${TODAY}</lastmod>`);
    for (const img of artistImages) {
      imgLines.push('    <image:image>');
      imgLines.push(`      <image:loc>${img.loc}</image:loc>`);
      imgLines.push(`      <image:title>${img.title}</image:title>`);
      imgLines.push('    </image:image>');
    }
    imgLines.push('  </url>');
  }
}

imgLines.push('</urlset>');
fs.writeFileSync('sitemap-images.xml', imgLines.join('\n') + '\n', 'utf8');
console.log('sitemap-images.xml успішно оновлено.');

// 3. Автоматичне оновлення SEO-меню в index.html
if (fs.existsSync('index.html')) {
  const indexHtml = fs.readFileSync('index.html', 'utf8');
  const validArtists = exhibitions.filter((a) => a && a.pageUrl && a.pageUrl !== '#');
  const navLinks = [
    '<a href="exhibitions.html">Усі виставки 1900–1990</a>',
    ...validArtists.map((a) => `<a href="${escapeXml(a.pageUrl)}">${escapeXml(a.artist)}</a>`)
  ].join('');
  const updatedIndex = indexHtml.replace(
    /<nav aria-label="Каталог цифрових виставок">[\s\S]*?<\/nav>/,
    `<nav aria-label="Каталог цифрових виставок">${navLinks}</nav>`
  );
  if (updatedIndex !== indexHtml) {
    fs.writeFileSync('index.html', updatedIndex, 'utf8');
    console.log(`OK: SEO-меню index.html оновлено (${validArtists.length} художників).`);
  }
}