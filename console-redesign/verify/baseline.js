#!/usr/bin/env node
// Visual baseline of the embedded Zitadel Management Console (BEFORE redesign).
//
// Prereq: the local server from verify/serve.mjs is running on 127.0.0.1:8123
//   node verify/serve.mjs &
//
// Usage: node verify/baseline.js [url]   (default http://127.0.0.1:8123/)
//
// Opens the page, waits for network idle, screenshots the initial screen to
// verify/before.png (full page) and prints: document.title, the first 300
// chars of body innerText, and top-level element class names (sidebar/header/main).

const path = require('node:path');

let puppeteer;
try {
  puppeteer = require('puppeteer-core');
} catch {
  puppeteer = require('/home/dex/tmp/pptr/node_modules/puppeteer-core');
}

const OUT_DIR = __dirname;
const URL = process.argv[2] || 'http://127.0.0.1:8123/';

(async () => {
  const browser = await puppeteer.launch({
    executablePath: '/usr/bin/google-chrome',
    headless: 'new',
    args: ['--no-sandbox', '--disable-gpu', '--disable-dev-shm-usage'],
  });
  const page = await browser.newPage();
  await page.setViewport({ width: 1440, height: 900 });

  await page.goto(URL, { waitUntil: 'networkidle2', timeout: 60000 });
  await new Promise((r) => setTimeout(r, 2500)); // let Angular finish rendering

  const shot = path.join(OUT_DIR, 'before.png');
  await page.screenshot({ path: shot, fullPage: true });

  const info = await page.evaluate(() => {
    const desc = (el) => {
      const cls =
        typeof el.className === 'string'
          ? el.className.trim().split(/\s+/).filter(Boolean)
          : [];
      return (
        el.tagName.toLowerCase() +
        (el.id ? '#' + el.id : '') +
        (cls.length ? '.' + cls.join('.') : '')
      );
    };
    const structural = [];
    const selectors = [
      'header',
      'nav',
      'aside',
      'main',
      '[class*="sidebar" i]',
      '[class*="topbar" i]',
      '[class*="navbar" i]',
    ];
    for (const sel of selectors) {
      try {
        document.querySelectorAll(sel).forEach((el) => {
          structural.push(sel + ' -> ' + desc(el));
        });
      } catch {}
    }
    return {
      url: location.href,
      title: document.title,
      bodyText: (document.body ? document.body.innerText : '').slice(0, 300),
      bodyChildren: Array.from(document.body ? document.body.children : []).map(desc),
      structural: structural.slice(0, 40),
    };
  });

  console.log('URL:         ' + info.url);
  console.log('TITLE:       ' + info.title);
  console.log('SCREENSHOT:  ' + shot + ' (full page)');
  console.log('');
  console.log('BODY TEXT (first 300 chars):');
  console.log('---');
  console.log(info.bodyText);
  console.log('---');
  console.log('');
  console.log('TOP-LEVEL BODY CHILDREN:');
  for (const c of info.bodyChildren) console.log('  - ' + c);
  console.log('');
  console.log('STRUCTURAL ELEMENTS (sidebar/header/main/nav matches):');
  if (info.structural.length === 0) console.log('  (none found)');
  for (const s of info.structural) console.log('  - ' + s);

  await browser.close();
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});