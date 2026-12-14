// Builds the game, serves it, and plays a month in headless Chromium:
// start a career, advance 30 days, visit every screen, reload and check the save restored.
// Usage: npm run e2e   (set SCREENSHOT_DIR to also save screenshots)
import { spawn, execSync } from 'node:child_process';
import { createRequire } from 'node:module';
import { mkdirSync } from 'node:fs';
import path from 'node:path';

const require = createRequire(import.meta.url);
const { chromium } = require('playwright');

const PORT = 4317;
const URL = `http://localhost:${PORT}/`;
const shots = process.env.SCREENSHOT_DIR;
if (shots) mkdirSync(shots, { recursive: true });

execSync('npx vite build', { stdio: 'inherit' });
const server = spawn('npx', ['vite', 'preview', '--port', String(PORT), '--strictPort'], { stdio: 'pipe' });

async function waitForServer() {
  for (let i = 0; i < 50; i++) {
    try {
      const r = await fetch(URL);
      if (r.ok) return;
    } catch {
      // not up yet
    }
    await new Promise((r) => setTimeout(r, 200));
  }
  throw new Error('Preview server did not start');
}

function check(cond, msg) {
  if (!cond) throw new Error(`Check failed: ${msg}`);
  console.log(`ok - ${msg}`);
}

let browser;
let failed = false;
try {
  await waitForServer();
  browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1400, height: 900 } });
  const errors = [];
  page.on('pageerror', (e) => errors.push(e.message));
  page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
  const snap = async (name) =>
    shots && page.screenshot({ path: path.join(shots, `${name}.png`), fullPage: true });

  await page.goto(URL);
  await page.fill('#ng-seed', 'e2e-seed');
  await snap('01-new-game');
  await page.click('[data-testid=start]');
  await page.waitForSelector('[data-testid=date]');
  check(
    (await page.textContent('[data-testid=date]')) === 'Month 1, Day 1',
    'new game starts on Month 1, Day 1',
  );
  await snap('02-home');

  await page.click('a[href="#/schedule"]');
  await page.click('[data-testid=activity-scrim]');
  await snap('03-schedule');

  for (let i = 0; i < 30; i++) {
    await page.click('[data-testid=advance]');
    if (i === 7) {
      await page.waitForSelector('[data-testid=match-log]');
      await page.click('[data-testid=skip]');
      await snap('04-match');
    }
  }
  const date = await page.textContent('[data-testid=date]');
  const balance = await page.textContent('[data-testid=balance]');
  check(date === 'Month 2, Day 1', `30 days played (now ${date})`);

  for (const screen of ['home', 'roster', 'schedule', 'match', 'bracket']) {
    await page.click(`a[href="#/${screen}"]`);
    await page.waitForTimeout(100);
    await snap(`05-${screen}`);
  }
  await page.click('.tabs .tab >> nth=0');
  await page.waitForTimeout(100);
  await snap('06-bracket-month-1');
  check(
    (await page.locator('.bracket-series').count()) === 8,
    'bracket shows the full month-1 Cup (8 series)',
  );

  await page.reload();
  await page.waitForSelector('[data-testid=date]');
  check((await page.textContent('[data-testid=date]')) === date, 'reload restores the date');
  check(
    (await page.textContent('[data-testid=balance]')) === balance,
    `reload restores the balance (${balance})`,
  );
  check(errors.length === 0, `no page errors${errors.length ? `: ${errors.join(' | ')}` : ''}`);
} catch (e) {
  failed = true;
  console.error(e);
} finally {
  await browser?.close();
  server.kill();
}
process.exit(failed ? 1 : 0);
