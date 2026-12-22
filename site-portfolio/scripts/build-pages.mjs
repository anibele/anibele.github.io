import { readFile, writeFile, mkdir, copyFile, cp } from 'node:fs/promises';
import { join } from 'node:path';
const review = process.argv.includes('--dg7-review');
const output = review ? 'verification/local-review' : 'dist';
const { render, languages, htmlLanguage, href, metadata, locationInfo } = await import(
  review ? '../verification/dg7-ssr/prerender.js' : '../.prerender/prerender.js'
);

if (review) {
  // Lobe Icons supplied for private review only. Keep the legacy Copilot mark out.
  const icons = join(output, 'ai-review');
  await mkdir(icons, { recursive: true });
  for (const file of [
    'claudecode-color.svg',
    'gemini-color.svg',
    'github.svg',
    'grok.svg',
    'LICENSE',
  ]) {
    await copyFile(join('..', 'icones-ia', file), join(icons, file));
  }
  const directory = join(output, 'gabriel-review');
  await mkdir(directory, { recursive: true });
  await cp('verification/gabriel-private/v2', join(directory, 'v2'), { recursive: true });
  for (const device of ['desktop', 'mobile'])
    for (const extension of ['.mp4', '.webp', '-thumb.webp']) {
      const name = device + '-preview' + extension;
      await copyFile(join('verification/gabriel-private', name), join(directory, name));
    }
}
const template = await readFile(join(output, 'index.html'), 'utf8');
const escape = (s) => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('"', '&quot;');
const origin = 'https://anibele.github.io';
const paths = [];
function documentFor(path) {
  const { lang, page } = locationInfo(path),
    { title, description } = metadata(lang, page);
  const locale = { pt: 'pt_BR', es: 'es_ES', en: 'en_US' }[lang];
  let extra = review || page === 'missing' ? '<meta name="robots" content="noindex">' : '';
  if (page !== 'missing' && !review) {
    extra += [
      ['og:image', origin + '/social/portfolio.jpg'],
      ['og:image:width', '1200'],
      ['og:image:height', '630'],
      ['og:image:alt', {
        pt: 'Marca Anibele e escultura de Janus sobre fundo mineral.',
        en: 'Anibele logo and Janus sculpture against a mineral-toned background.',
        es: 'Marca Anibele y escultura de Jano sobre un fondo de tonos minerales.',
      }[lang]],
    ].map(([property, content]) => '<meta property="' + property + '" content="' + escape(content) + '">').join('');
    extra += '<meta name="twitter:card" content="summary_large_image">';
  }
  if (page !== 'missing') {
    extra +=
      '<link rel="canonical" href="' +
      origin +
      path +
      '/' +
      '"><meta property="og:url" content="' +
      origin +
      path +
      '/' +
      '">';
    for (const l of languages)
      extra +=
        '<link rel="alternate" hreflang="' +
        htmlLanguage(l) +
        '" href="' +
        origin +
        href(l, page) +
        '/' +
        '">';
    extra +=
      '<link rel="alternate" hreflang="x-default" href="' + origin + href('pt', page) + '/">';
  }
  return template
    .replace(
      '<html data-theme="dark" lang="pt-BR">',
      '<html data-theme="dark" lang="' + htmlLanguage(lang) + '">',
    )
    .replace(/<title>.*?<\/title>/, '<title>' + escape(title) + '</title>')
    .replace(/(<meta name="description" content=")[^"]*/, '$1' + escape(description))
    .replace(/(<meta property="og:title" content=")[^"]*/, '$1' + escape(title))
    .replace(/(<meta property="og:description" content=")[^"]*/, '$1' + escape(description))
    .replace(/(<meta property="og:locale" content=")[^"]*/, '$1' + locale)
    .replace('</head>', extra + '</head>')
    .replace(
      '<div id="root"></div>',
      '<div id="root" data-route="' + path + '">' + render(path) + '</div>',
    );
}
for (const lang of languages) {
  for (const page of ['home', 'dg7', 'pizzaria', 'adogte', 'gabriel', 'missing']) {
    const path = href(lang, page),
      dir = join(output, path.slice(1));
    await mkdir(dir, { recursive: true });
    await writeFile(join(dir, 'index.html'), documentFor(path));
    if (page !== 'missing') paths.push(path);
    else await writeFile(join(output, lang, '404.html'), documentFor(path));
  }
}
await writeFile(join(output, '404.html'), documentFor('/pt/404'));
await writeFile(join(output, 'index.html'), documentFor('/pt'));
await writeFile(
  join(output, 'robots.txt'),
  review ? 'User-agent: *\nDisallow: /\n' : 'User-agent: *\nAllow: /\nSitemap: ' + origin + '/sitemap.xml\n',
);
await writeFile(
  join(output, 'sitemap.xml'),
  '<?xml version="1.0" encoding="UTF-8"?><urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">' +
    paths.map((path) => '<url><loc>' + origin + path + '/</loc></url>').join('') +
    '</urlset>',
);
console.log(`Pré-renderizadas ${paths.length} páginas de conteúdo e três páginas de erro.`);
