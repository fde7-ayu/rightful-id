#!/usr/bin/env node
/**
 * inject.mjs — Rightful ID branding post-processor for the built Zitadel
 * Management Console static files. Dependency-free (Node >= 18).
 *
 * Usage:
 *   node inject.mjs <staticDir>
 * e.g.
 *   node inject.mjs ../zitadel-core-wt/internal/api/ui/console/static
 *
 * What it does (all steps idempotent — safe to re-run):
 *   1. copies ../skin/rightful-skin.css  -> <staticDir>/assets/brand/rightful-skin.css
 *   2. copies favicon.ico + console-logo.svg -> <staticDir>/assets/brand/
 *   3. patches <staticDir>/index.html:
 *        - <title>            -> "Rightful ID • Console"
 *        - favicon <link> href -> ./assets/brand/favicon.ico
 *        - appends <link rel="stylesheet" href="./assets/brand/rightful-skin.css"> before </head>
 *   4. scans chunk-*.js / main-*.js for logo asset references and records them
 *      in inject-report.txt next to this script. JS bundles are NEVER rewritten.
 */
import {
  copyFileSync,
  existsSync,
  mkdirSync,
  readFileSync,
  readdirSync,
  writeFileSync,
} from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const staticArg = process.argv[2];
if (!staticArg) {
  console.error('usage: node inject.mjs <staticDir>');
  process.exit(1);
}
const staticDir = resolve(staticArg);
const indexPath = join(staticDir, 'index.html');
if (!existsSync(indexPath)) {
  console.error(`error: no index.html under ${staticDir}`);
  process.exit(1);
}

const brandOutDir = join(staticDir, 'assets', 'brand');
mkdirSync(brandOutDir, { recursive: true });

const changes = [];
const log = (msg) => {
  changes.push(msg);
  console.log(msg);
};
const warn = (msg) => console.warn(`warning: ${msg}`);

// --- 1. skin css -------------------------------------------------------------
const skinSrc = join(scriptDir, '..', 'skin', 'rightful-skin.css');
const skinDst = join(brandOutDir, 'rightful-skin.css');
if (existsSync(skinSrc)) {
  copyFileSync(skinSrc, skinDst);
  log(`copied skin css: ${skinSrc} -> ${skinDst}`);
} else {
  warn(`skin css not found at ${skinSrc} (skipped)`);
}

// --- 2. favicon + logo -------------------------------------------------------
for (const name of ['favicon.ico', 'console-logo.svg']) {
  const src = join(scriptDir, name);
  if (existsSync(src)) {
    copyFileSync(src, join(brandOutDir, name));
    log(`copied ${name} -> ${join(brandOutDir, name)}`);
  } else {
    warn(`${name} not found next to inject.mjs (skipped)`);
  }
}

// --- 3. index.html -----------------------------------------------------------
let html = readFileSync(indexPath, 'utf8');
const TITLE = 'Rightful ID • Console';
const SKIN_HREF = './assets/brand/rightful-skin.css';
const FAVICON_HREF = './assets/brand/favicon.ico';

// title
const titleRe = /<title>[\s\S]*?<\/title>/i;
const titleMatch = html.match(titleRe);
if (titleMatch) {
  const next = `<title>${TITLE}</title>`;
  if (titleMatch[0] !== next) {
    html = html.replace(titleRe, next);
    log(`index.html: <title> set to "${TITLE}"`);
  } else {
    console.log(`index.html: title already "${TITLE}" (no change)`);
  }
} else {
  warn('no <title> found in index.html (skipped)');
}

// favicon link (console uses <link id="appFavicon" rel="icon" ... href="favicon.ico"/>)
const iconLinkRe = /<link\b[^>]*\brel="icon"[^>]*>/i;
const iconMatch = html.match(iconLinkRe);
if (iconMatch) {
  const tag = iconMatch[0];
  if (!tag.includes(FAVICON_HREF)) {
    const patched = /href="[^"]*"/i.test(tag)
      ? tag.replace(/href="[^"]*"/i, `href="${FAVICON_HREF}"`)
      : tag.replace(/<link\b/i, `<link href="${FAVICON_HREF}"`);
    html = html.replace(tag, patched);
    log(`index.html: favicon link -> ${FAVICON_HREF}`);
  } else {
    console.log(`index.html: favicon link already ${FAVICON_HREF} (no change)`);
  }
} else {
  warn('no rel="icon" <link> found in index.html (skipped)');
}

// skin stylesheet before </head>
if (html.includes(SKIN_HREF)) {
  console.log('index.html: skin stylesheet link already present (no change)');
} else {
  const headClose = html.lastIndexOf('</head>');
  if (headClose === -1) {
    warn('no </head> in index.html (skin link not inserted)');
  } else {
    html =
      html.slice(0, headClose) +
      `<link rel="stylesheet" href="${SKIN_HREF}">` +
      html.slice(headClose);
    log('index.html: appended skin stylesheet link before </head>');
  }
}
writeFileSync(indexPath, html);

// --- 4. scan JS bundles for logo asset references (record only) --------------
const logoRe = /["']([^"']*logo[^"']*\.svg)["']/gi;
const jsFiles = readdirSync(staticDir)
  .filter((f) => /^(chunk|main)-.*\.js$/.test(f))
  .sort();
const findings = [];
let runtimeFaviconOverride = false;
for (const f of jsFiles) {
  const src = readFileSync(join(staticDir, f), 'utf8');
  if (src.includes('appFavicon')) runtimeFaviconOverride = true;
  const paths = new Set();
  let m;
  logoRe.lastIndex = 0;
  while ((m = logoRe.exec(src)) !== null) paths.add(m[1]);
  if (paths.size > 0) findings.push({ file: f, paths: [...paths].sort() });
}

const reportPath = join(scriptDir, 'inject-report.txt');
const lines = [
  'Rightful ID console brand injection report',
  `generated: ${new Date().toISOString()}`,
  `staticDir: ${staticDir}`,
  `scanned: ${jsFiles.length} bundle file(s) (chunk-*.js, main-*.js)`,
  '',
  'Logo asset references found in JS bundles (recorded only; bundles NOT modified):',
  ...(findings.length
    ? findings.flatMap((x) => [`${x.file}:`, ...x.paths.map((p) => `  ${p}`)])
    : ['  (none)']),
  '',
  runtimeFaviconOverride
    ? 'NOTE: a bundle references #appFavicon and rewrites the favicon <link> href at runtime' +
      ' (theme-driven iconUrl/iconUrlDark, falling back to "favicon.ico"). The static patch sets' +
      ' the initial favicon; runtime theme logic may replace it.'
    : 'NOTE: no runtime favicon override detected.',
  '',
  'Changes applied by this run:',
  ...(changes.length ? changes.map((c) => `  - ${c}`) : ['  (no changes — already injected)']),
];
writeFileSync(reportPath, lines.join('\n') + '\n');
log(`wrote report: ${reportPath}`);

console.log(
  changes.length
    ? `done — ${changes.length} change(s) applied`
    : 'done — nothing to change (already injected)',
);