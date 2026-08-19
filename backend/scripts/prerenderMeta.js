// Generates a static HTML shell per known route with the correct
// <title>/<meta description>/<link canonical> baked into the raw response,
// so crawlers that read (or classify based on) the initial HTML — rather
// than waiting for react-helmet-async to inject it client-side — see the
// real per-page metadata instead of the generic homepage shell for every URL.
//
// Run this after `frontend && npm run build`, before starting/restarting the
// backend (or as part of the deploy script): `node backend/scripts/prerenderMeta.js`
//
// index.js's SPA-fallback route serves the matching pre-rendered file for a
// known static route (see backend/index.js) instead of the generic
// frontend/dist/index.html; the same JS bundle then loads and hydrates
// normally, so no client-side behavior changes.

const fs = require('fs');
const path = require('path');
const { SITE_URL, PAGE_META } = require('../lib/pageMeta');

const distDir = path.join(__dirname, '../../frontend/dist');
const templatePath = path.join(distDir, 'index.html');

// Prerendered non-root pages are written to a dedicated subfolder rather
// than to e.g. dist/projects/index.html — express.static (mounted ahead of
// the catch-all in index.js) treats any real directory under dist/ as a
// static asset location and issues its own redirect from /projects to
// /projects/ before our route logic ever runs, which would add an unwanted
// redirect on every one of these routes. Keeping them out of the public
// tree avoids that collision entirely.
const prerenderedDir = path.join(distDir, '__prerendered__');

if (!fs.existsSync(templatePath)) {
  console.error(`Cannot find ${templatePath} — run "npm run build" in frontend/ first.`);
  process.exit(1);
}

const template = fs.readFileSync(templatePath, 'utf8');

function escapeHtml(str) {
  return str
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function renderPage({ path: routePath, title, description }) {
  const canonicalUrl = routePath === '/' ? `${SITE_URL}/` : `${SITE_URL}${routePath}`;
  let html = template;

  // Replace the static <title>...</title>
  html = html.replace(/<title>[^<]*<\/title>/, `<title>${escapeHtml(title)}</title>`);

  // Replace the static <meta name="description" ...>
  html = html.replace(
    /<meta name="description" content="[^"]*"\s*\/?>/,
    `<meta name="description" content="${escapeHtml(description)}" />`
  );

  // Insert (or replace) a self-referencing canonical tag right after <title>
  if (/<link rel="canonical"/.test(html)) {
    html = html.replace(/<link rel="canonical"[^>]*>/, `<link rel="canonical" href="${canonicalUrl}" />`);
  } else {
    html = html.replace(/<\/title>/, `</title>\n    <link rel="canonical" href="${canonicalUrl}" />`);
  }

  return html;
}

fs.mkdirSync(prerenderedDir, { recursive: true });

let written = 0;
for (const page of PAGE_META) {
  const html = renderPage(page);

  if (page.path === '/') {
    fs.writeFileSync(templatePath, html);
  } else {
    // e.g. /services/web-development -> __prerendered__/services__web-development.html
    const fileName = `${page.path.replace(/^\//, '').replace(/\//g, '__')}.html`;
    fs.writeFileSync(path.join(prerenderedDir, fileName), html);
  }
  written += 1;
}

console.log(`Prerendered metadata for ${written} route(s) into ${distDir}`);
