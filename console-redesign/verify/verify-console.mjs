#!/usr/bin/env node
// Post-deploy verification of the RightFul skin on the Zitadel Management
// Console (run AFTER the redesigned console is deployed).
//
// Usage: node verify/verify-console.mjs [url]
//   default url: https://id.rightfulstack.com/ui/console/
//
// Opens the page, waits for network idle, screenshots to verify/after.png
// (full page) and prints:
//   - document.title
//   - first 300 chars of body innerText
//   - whether "ZITADEL" branding still appears anywhere in visible text
//   - whether assets/brand/rightful-skin.css is loaded (link[href] / styleSheets)
//
// Exit codes:
//   0 = no "ZITADEL" branding remains in visible text (and skin reported)
//   2 = "ZITADEL" branding still present in visible text
//   1 = script error (page failed to load, etc.)

import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const require = createRequire(import.meta.url);
let puppeteer;
try {
  puppeteer = require('puppeteer-core');
} catch {
  puppeteer = require('/home/dex/tmp/pptr/node_modules/puppeteer-core');
}

const OUT_DIR = path.dirname(fileURLToPath(import.meta.url));
const URL =
  process.argv[2] || 'https://id.rightfulstack.com/ui/console/';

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

  const shot = path.join(OUT_DIR, 'after.png');
  await page.screenshot({ path: shot, fullPage: true });

  const info = await page.evaluate(() => {
    const text = document.body ? document.body.innerText : '';
    const linkHrefs = Array.from(
      document.querySelectorAll('link[href]')
    ).map((l) => l.href);
    const sheetHrefs = Array.from(document.styleSheets)
      .map((s) => s.href)
      .filter(Boolean);
    return {
      url: location.href,
      title: document.title,
      bodyText: text.slice(0, 300),
      fullText: text,
      zitadelMatches: (text.match(/ZITADEL/gi) || []).length,
      linkHrefs,
      sheetHrefs,
    };
  });

  const hasZitadel = /ZITADEL/i.test(info.fullText);
  const skinRe = /assets\/brand\/rightful-skin\.css/i;
  const skinViaLink = info.linkHrefs.some((h) => skinRe.test(h));
  const skinViaSheets = info.sheetHrefs.some((h) => skinRe.test(h));
  const skinLoaded = skinViaLink || skinViaSheets;

  console.log('URL:            ' + info.url);
  console.log('TITLE:          ' + info.title);
  console.log('SCREENSHOT:     ' + shot + ' (full page)');
  console.log('');
  console.log('BODY TEXT (first 300 chars):');
  console.log('---');
  console.log(info.bodyText);
  console.log('---');
  console.log('');
  console.log('ZITADEL branding in visible text: ' + (hasZitadel ? 'YES' : 'NO') +
    ` (${info.zitadelMatches} occurrence${info.zitadelMatches === 1 ? '' : 's'})`);
  console.log('rightful-skin.css loaded:         ' + (skinLoaded ? 'YES' : 'NO') +
    ` (link[href]: ${skinViaLink ? 'yes' : 'no'}, document.styleSheets: ${skinViaSheets ? 'yes' : 'no'})`);

  await browser.close();

  if (hasZitadel) {
    console.log('RESULT: FAIL - ZITADEL branding still visible (exit 2)');
    process.exit(2);
  }
  console.log('RESULT: PASS - no ZITADEL branding in visible text (exit 0)');
  process.exit(0);
})().catch((e) => {
  console.error('ERR', e.message);
  process.exit(1);
});