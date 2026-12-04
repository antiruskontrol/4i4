import fs from 'node:fs';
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

// 1. Безпечно завантажуємо EXHIBITIONS_DATA з gallery-data.js
const rawGalleryJs = fs.readFileSync('gallery-data.js', 'utf8');
const sandbox = { window: {} };
vm.createContext(sandbox);
vm.runInContext(`${rawGalleryJs}\nwindow.__DATA__ = typeof EXHIBITIONS_DATA !== 'undefined' ? EXHIBITIONS_DATA : window.EXHIBITIONS_DATA;`, sandbox);
const exhibitions = sandbox.window.__DATA__ || [];

// 2. Перевіряємо поточний sitemap.xml, щоб бачити, яких галерей там ще немає
const existingSitemap = fs.existsSync('sitemap.xml') ? fs.readFileSync('sitemap.xml', 'utf8') : '';
const existingUrls = new Set(
  [...existingSitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => m[1].trim())
);

const addedGalleries = [];
for (const artist of exhibitions) {
  const fullUrl = `${BASE_URL}/${artist.pageUrl}`;
  if (!existingUrls.has(fullUrl)) {
    addedGalleries.push(`${artist.artist} (${artist.pageUrl})`);
  }
}

if (addedGalleries.length > 0) {
  console.log('Знайдено нові галереї, відсутні в sitemap.xml:', addedGalleries.join(', '));
} else {
  console.log('Усі галереї вже присутні. Оновлюємо метадані зображень...');
}

// 3. Генеруємо повний валідний sitemap.xml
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

// Усі галереї художників (існуючі + нові)
for (const artist of exhibitions) {
  if (!artist.pageUrl) continue;
  lines.push('  <url>');
  lines.push(`    <loc>${BASE_URL}/${escapeXml(artist.pageUrl)}</loc>`);
  lines.push(`    <lastmod>${TODAY}</lastmod>`);
  lines.push('    <changefreq>weekly</changefreq>');
  lines.push('    <priority>0.9</priority>');

  if (artist.tileImage && artist.folder) {
    const tilePath = encodeUrlPath(`${artist.folder}/${artist.tileImage}`);
    const tileTitle = escapeXml(`${artist.artist} — цифрова галерея (${artist.category || 'Експозиція'})`);
    lines.push('    <image:image>');
    lines.push(`      <image:loc>${BASE_URL}/${tilePath}</image:loc>`);
    lines.push(`      <image:title>${tileTitle}</image:title>`);
    lines.push('    </image:image>');
  }

  for (const section of artist.sections || []) {
    const count = Number(section.artworksCount) || 0;
    for (let i = 1; i <= count; i++) {
      const imgPath = encodeUrlPath(`${section.folder}/${i}.webp`);
      const safeTitle = escapeXml(`${artist.artist}: ${section.title} — №${i}`);
      const safeCaption = section.desc && section.desc.trim() ? escapeXml(section.desc.trim()) : '';

      lines.push('    <image:image>');
      lines.push(`      <image:loc>${BASE_URL}/${imgPath}</image:loc>`);
      lines.push(`      <image:title>${safeTitle}</image:title>`);
      if (safeCaption) {
        lines.push(`      <image:caption>${safeCaption}</image:caption>`);
      }
      lines.push('    </image:image>');
    }
  }

  lines.push('  </url>');
}

// Сторінки кейсів projects/*.html
if (fs.existsSync('projects-data.js')) {
  const rawProjJs = fs.readFileSync('projects-data.js', 'utf8');
  const projSandbox = { window: {} };
  vm.createContext(projSandbox);
  vm.runInContext(`${rawProjJs}\nwindow.__PROJ__ = typeof PROJECTS_DATA !== 'undefined' ? PROJECTS_DATA : window.PROJECTS_DATA;`, projSandbox);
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
console.log(`Готово: sitemap.xml оновлено (${exhibitions.length} галерей).`);
