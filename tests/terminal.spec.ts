import { test, expect } from '@playwright/test';

test.beforeEach(async ({ page }) => {
  await page.route('https://static.cloudflareinsights.com/**', route =>
    route.fulfill({ status: 200, contentType: 'text/javascript', body: '' }));
  await page.goto('/');
  await page.getByLabel('Workshop command').focus();
});

test('output stacks above the prompt and clear empties it', async ({ page }) => {
  const input = page.getByLabel('Workshop command');
  const log = page.getByRole('log');
  for (const command of ['whoami', 'pwd', 'ls', 'nope', 'help']) {
    await input.fill(command);
    await input.press('Enter');
  }
  await expect(log).toContainText('visitor@workshop:~$ whoami');
  await expect(log).toContainText('Darshan Shah');
  await expect(log).toContainText('/home/visitor');
  await expect(log).toContainText('beyond-the-bench/');
  await expect(log).toContainText('nope: command not found');
  await expect(input).toHaveValue('');
  await expect(input).toBeFocused();
  const last = (await log.locator('p').last().boundingBox())!;
  const prompt = (await input.boundingBox())!;
  const screen = (await page.locator('.terminal-screen').boundingBox())!;
  expect(last.y + last.height).toBeLessThanOrEqual(prompt.y + 1);
  expect(prompt.y + prompt.height).toBeLessThanOrEqual(screen.y + screen.height);
  await input.fill('clear');
  await input.press('Enter');
  await expect(log).toBeEmpty();
  await input.fill('pwd');
  await input.press('Enter');
  await input.press('Control+l');
  await expect(log).toBeEmpty();
});

test('arrows recall history and keep the draft', async ({ page }) => {
  const input = page.getByLabel('Workshop command');
  for (const command of ['pwd', 'whoami']) { await input.fill(command); await input.press('Enter'); }
  await input.fill('dra');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('whoami');
  await input.press('ArrowUp');
  await input.press('ArrowUp');
  await expect(input).toHaveValue('pwd');
  for (let i = 0; i < 3; i++) await input.press('ArrowDown');
  await expect(input).toHaveValue('dra');
});

test('Tab stays in the terminal while there is text, and leaves an empty line', async ({ page }) => {
  const input = page.getByLabel('Workshop command');
  await input.fill('who');
  await input.press('Tab');
  await expect(input).toHaveValue('whoami');
  for (const text of ['whoami', 'zzz', 'cd nowhere', '  ']) {
    await input.fill(text);
    await input.press('Tab');
    await expect(input).toBeFocused();
    await expect(input).toHaveValue(text);
  }
  await input.fill('w');
  await input.press('Tab');
  await input.press('Tab');
  await expect(input).toBeFocused();
  await expect(page.getByText('workshop  whoami')).toHaveCount(1);
  // The way out for keyboard users: Escape clears the line, then Tab moves on.
  await input.press('Escape');
  await expect(input).toHaveValue('');
  await input.press('Tab');
  await expect(input).not.toBeFocused();
  await input.fill('zzz');
  await input.press('Shift+Tab');
  await expect(input).not.toBeFocused();
});

test('help fits the window and phones get the short prompt', async ({ page }) => {
  const input = page.getByLabel('Workshop command');
  await input.fill('clear');
  await input.press('Enter');
  await input.fill('help');
  await input.press('Enter');
  await expect(page.getByRole('log')).toContainText('list the sections');
  expect(await page.locator('.terminal-screen').evaluate(el => el.scrollHeight - el.clientHeight)).toBe(0);
  await expect(page.locator('form .host')).toBeVisible();
  await page.setViewportSize({ width: 360, height: 800 });
  await expect(page.locator('form .host')).toBeHidden();
});

test('cd opens a section and rejects unknown ones', async ({ page }) => {
  const input = page.getByLabel('Workshop command');
  await input.fill('cd nowhere');
  await input.press('Enter');
  await expect(page.getByRole('log')).toContainText('cd: nowhere: No such file or directory');
  await input.fill('cd workshop/');
  await input.press('Enter');
  await expect(page).toHaveURL(/\/workshop\/$/);
});

test('dash replies with one View DASH link', async ({ page }) => {
  // DASH loads only while the hero is on screen.
  await page.locator('#hero-dash').scrollIntoViewIfNeeded();
  await expect(page.locator('#hero-dash')).toHaveAttribute('ready', '', { timeout: 15_000 });
  const input = page.getByLabel('Workshop command');
  for (const command of ['dash wave', 'dash status']) { await input.fill(command); await input.press('Enter'); }
  await expect(page.getByRole('log')).toContainText('DASH · ');
  await expect(page.getByRole('link', { name: 'View DASH' })).toHaveCount(1);
});
