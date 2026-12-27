import { readdirSync } from 'node:fs';
import { join, relative, sep } from 'node:path';
import { test, expect, type Page } from '@playwright/test';

// Every built page, found from dist/ so new pages are covered automatically.
// `npm run test:smoke` builds first, so dist/ is current when tests are collected.
function builtRoutes(dir = 'dist'): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap(entry => {
    if (entry.isDirectory()) return builtRoutes(join(dir, entry.name));
    if (entry.name !== 'index.html') return [];
    const route = '/' + relative('dist', dir).split(sep).join('/');
    return [route === '/' ? route : route + '/'];
  });
}
const routes = [...builtRoutes(), '/no-such-page/'];

/** Stubs analytics (so test runs are never counted) and records CSP violations and errors. */
async function watch(page: Page) {
  const problems: string[] = [];
  await page.route('https://static.cloudflareinsights.com/**', route =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await page.addInitScript(() => {
    document.addEventListener('securitypolicyviolation', event => {
      console.error(`CSP violation: ${event.violatedDirective} blocked ${event.blockedURI || 'inline'} (${event.sourceFile}:${event.lineNumber})`);
    });
  });
  // Failed loads are checked by status below, so the 404 page's own (intended) status isn't an error.
  page.on('console', message => {
    if (message.type() === 'error' && !message.text().startsWith('Failed to load resource')) problems.push(message.text());
  });
  page.on('response', response => {
    const isPage = response.request().isNavigationRequest();
    if (response.status() >= 400 && !(isPage && response.status() === 404)) problems.push(`${response.status()} ${response.url()}`);
  });
  page.on('requestfailed', request => problems.push(`Failed: ${request.url()} (${request.failure()?.errorText})`));
  page.on('pageerror', error => problems.push(`Uncaught: ${error.message}`));
  return problems;
}

/** Scrolls through the page so lazy images, DASH and the Journey trail all start. */
async function scrollThrough(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y <= height; y += 600) {
    await page.evaluate(top => window.scrollTo(0, top), y);
    await page.waitForTimeout(60);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const route of routes) {
  test(`no CSP violations or errors: ${route}`, async ({ page }) => {
    const problems = await watch(page);
    const response = await page.goto(route, { waitUntil: 'load' });
    expect(response?.status()).toBe(route === '/no-such-page/' ? 404 : 200);
    await scrollThrough(page);
    await page.waitForLoadState('networkidle');
    // DASH and the Journey trail must still start under the production CSP.
    if (await page.locator('dash-robot').count()) {
      await expect(page.locator('dash-robot').first()).toHaveAttribute('ready', '', { timeout: 15_000 });
    }
    if (route === '/journey/') await expect(page.locator('#journey')).toHaveClass(/j-ready/, { timeout: 15_000 });
    expect(problems).toEqual([]);
  });
}

test.describe('Journey accessibility', () => {
  test.beforeEach(async ({ page }) => {
    await watch(page);
    await page.goto('/journey/');
    await expect(page.locator('#journey')).toHaveClass(/j-ready/, { timeout: 15_000 });
  });

  test('upcoming stops are hidden visually but stay in the accessibility tree', async ({ page }) => {
    const lastStop = page.locator('#stop-9');
    await expect(lastStop).toHaveClass(/j-pending/);
    await expect(lastStop.locator('.j-card')).toHaveCSS('opacity', '0');
    // Screen readers still get every stop's heading and text.
    const tree = await page.locator('.j-stops').ariaSnapshot();
    for (const title of ['B.E. in Mechatronics', 'Masters in Robotics', 'Honeywell Intelligrated', 'Still building.']) {
      expect(tree).toContain(title);
    }
    expect(tree).toContain('Explore my Workshop');
  });

  test('Tab reaches a link in an upcoming stop and reveals it', async ({ page }) => {
    const workshop = page.locator('#stop-9').getByRole('link', { name: 'Explore my Workshop ↗' });
    for (let i = 0; i < 80 && !(await workshop.evaluate(el => el === document.activeElement)); i++) {
      await page.keyboard.press('Tab');
    }
    await expect(workshop).toBeFocused();
    await expect(workshop).toBeInViewport();
    await expect(page.locator('#stop-9 .j-card')).toHaveCSS('opacity', '1');
  });
});

test.describe('Back to top', () => {
  for (const route of ['/workshop/mark-five/', '/journey/']) {
    test(`returns to the top and moves focus there: ${route}`, async ({ page }) => {
      await watch(page);
      await page.goto(route);
      if (route === '/journey/') await expect(page.locator('#journey')).toHaveClass(/j-ready/, { timeout: 15_000 });
      const link = page.getByRole('link', { name: 'Back to top' });
      await expect(link).toBeHidden();
      await page.evaluate(() => window.scrollTo(0, document.documentElement.scrollHeight));
      await expect(link).toBeVisible();
      // At the end of the page it must rest above the footer, not over its links.
      const [button, footer] = [await link.boundingBox(), await page.locator('footer').boundingBox()];
      expect(button!.y + button!.height).toBeLessThanOrEqual(footer!.y);
      await link.click();
      await expect.poll(() => page.evaluate(() => window.scrollY), { timeout: 10_000 }).toBe(0);
      await expect(link).toBeHidden();
      await expect(page.locator('header .brand')).toBeFocused();
    });
  }

  test('works without JavaScript', async ({ browser, baseURL }) => {
    const context = await browser.newContext({ javaScriptEnabled: false, baseURL });
    const page = await context.newPage();
    await page.goto('/workshop/mark-five/');
    await page.locator('footer').scrollIntoViewIfNeeded();
    await page.getByRole('link', { name: 'Back to top' }).click();
    await expect(page.locator('header .brand')).toBeInViewport();
    await context.close();
  });
});

test.describe('Journey driving', () => {
  test.beforeEach(async ({ page }) => {
    await watch(page);
    await page.goto('/journey/');
    await expect(page.locator('#journey')).toHaveClass(/j-ready/, { timeout: 15_000 });
  });

  test('an arrow key drives to the next stop at an unhurried pace', async ({ page }) => {
    const started = Date.now();
    await page.keyboard.press('ArrowDown');
    await expect(page.locator('.j-count')).toHaveText(/^02/, { timeout: 10_000 });
    expect(Date.now() - started).toBeGreaterThan(1000);
  });

  test('the wheel takes over from an arrow-key drive', async ({ page }) => {
    await page.keyboard.press('ArrowDown');
    await page.waitForTimeout(400);
    await page.mouse.move(400, 400);
    await page.mouse.wheel(0, -2000);
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
    await page.waitForTimeout(500);
    expect(await page.evaluate(() => window.scrollY)).toBe(0);
  });
});

// Screenshots for visual review: test-results/screens/<width>-<theme>/<page>.png
const screens = ['/', '/workshop/', '/workshop/backyard-birdwatch/', '/lab/', '/journey/', '/about/', '/no-such-page/'];
for (const [label, viewport] of [['phone', { width: 390, height: 844 }], ['desktop', { width: 1280, height: 800 }]] as const) {
  for (const theme of ['light', 'dark'] as const) {
    test(`screenshots ${label} ${theme}`, async ({ page }) => {
      await watch(page);
      await page.setViewportSize(viewport);
      await page.emulateMedia({ colorScheme: theme, reducedMotion: 'reduce' });
      for (const route of screens) {
        await page.goto(route, { waitUntil: 'load' });
        await scrollThrough(page);
        await page.waitForLoadState('networkidle');
        const name = route === '/' ? 'home' : route.replace(/^\/|\/$/g, '').replaceAll('/', '-');
        await page.screenshot({ path: `test-results/screens/${label}-${theme}/${name}.png`, fullPage: route !== '/journey/' });
      }
    });
  }
}
