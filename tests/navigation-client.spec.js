import { test, expect } from '@playwright/test';
import { mkdirSync } from 'node:fs';
import { pagesLangues } from '../src/pages-langues.mjs';

const vues = [
  { id: '390', width: 390, height: 844 },
  { id: '1280', width: 1280, height: 800 },
];

test('menus, libellés et captures', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'ordi', 'les viewports sont fixés dans le test');
  test.setTimeout(180_000);
  mkdirSync('/opt/cursor/artifacts', { recursive: true });

  for (const info of pagesLangues) {
    const html = await (await page.request.get(info.path)).text();
    expect(html, info.path).not.toMatch(/hypoth[eé]caire/i);
    expect(html, info.path).not.toMatch(/commercial mortgage/i);
    const menus = [
      ...(html.match(/<nav\b[\s\S]*?<\/nav>/g) || []),
      ...(html.match(/<p class="label label--muted">Navigation<\/p>\s*<ul>[\s\S]*?<\/ul>/g) || []),
    ];
    expect(menus.length, info.path).toBeGreaterThan(0);
    for (const bloc of menus) expect(bloc, info.path).not.toContain('Vincent Lacasse');
  }

  for (const vue of vues) {
    await page.setViewportSize({ width: vue.width, height: vue.height });

    await page.goto('/?static');
    await page.waitForFunction(() => window.__ready === true);
    const nav = page.getByRole('navigation', { name: 'Navigation principale' });
    await expect(nav).not.toContainText('Vincent Lacasse');
    await expect(page.locator('.hdr__tel')).toHaveAttribute('href', 'tel:+18335083772');
    await expect(page.locator('.call-sticky')).toHaveAttribute('href', 'tel:+18335083772');
    await expect(page.locator('.call-sticky')).toHaveText('Appeler');
    if (vue.width < 900) await expect(page.locator('.call-sticky')).toBeVisible();

    const pied = page.locator('footer .ftr__cols > div');
    await expect(pied.nth(0)).not.toContainText('Vincent Lacasse');
    await expect(pied.nth(0).locator('a').nth(1)).toHaveText('Financement corporatif et stratégique');
    await expect(pied.nth(0).locator('a').nth(1)).toHaveAttribute('href', '/financement-corporatif-strategique/');
    await expect(pied.nth(0).locator('a').nth(2)).toHaveText('Versa Équipements');
    await expect(pied.nth(1).locator('a[href="tel:+18335083772"]')).toHaveText('1-833-508-3772');

    await nav.getByRole('button', { name: 'Produits offerts', exact: true }).click();
    const menu = page.locator('#menu-services');
    await expect(menu).toBeVisible();
    await expect(menu.locator('a').nth(0)).toHaveText('Financement corporatif et stratégique');
    await expect(menu.locator('a').nth(0)).toHaveAttribute('href', '/financement-corporatif-strategique/');
    await expect(menu.locator('a').nth(1)).toHaveText('Versa Équipements');
    await expect(menu.locator('a').nth(1)).toHaveAttribute('target', '_blank');
    await page.screenshot({ path: `/opt/cursor/artifacts/menu-produits-fr-${vue.id}.png` });
    await nav.getByRole('button', { name: 'Produits offerts', exact: true }).click();
    await expect(menu).toBeHidden();

    await page.locator('footer').evaluate((el) => el.scrollIntoView({ block: 'start' }));
    await pied.first().screenshot({ path: `/opt/cursor/artifacts/pied-fr-${vue.id}.png` });

    await page.goto('/en/?static');
    await page.waitForFunction(() => window.__ready === true);
    const navEn = page.getByRole('navigation', { name: 'Primary' });
    await expect(navEn).not.toContainText('Vincent Lacasse');
    await expect(page.locator('.call-sticky')).toHaveText('Call');
    const piedEn = page.locator('footer .ftr__cols > div');
    await expect(piedEn.nth(0)).not.toContainText('Vincent Lacasse');
    await expect(piedEn.nth(0).locator('a').nth(1)).toHaveText('Corporate and strategic financing');
    await expect(piedEn.nth(0).locator('a').nth(2)).toHaveText('Versa Équipements');
    await navEn.getByRole('button', { name: 'Products', exact: true }).click();
    const menuEn = page.locator('#menu-services');
    await expect(menuEn.locator('a').nth(0)).toHaveText('Corporate and strategic financing');
    await expect(menuEn.locator('a').nth(0)).toHaveAttribute('href', '/en/corporate-strategic-financing/');
    await expect(menuEn.locator('a').nth(1)).toHaveText('Versa Équipements');
    if (vue.id === '1280') {
      await page.screenshot({ path: '/opt/cursor/artifacts/menu-produits-en-1280.png' });
      await navEn.getByRole('button', { name: 'Products', exact: true }).click();
      await expect(menuEn).toBeHidden();
      await page.locator('footer').evaluate((el) => el.scrollIntoView({ block: 'start' }));
      await piedEn.first().screenshot({ path: '/opt/cursor/artifacts/pied-en-1280.png' });
    }
  }

  await page.setViewportSize({ width: 1280, height: 800 });
  await page.goto('/a-propos/?static');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('main a[href="/vincent-lacasse/"]')).toBeVisible();
  await expect(page.locator('footer .ftr__cols > div').first()).not.toContainText('Vincent Lacasse');
  await page.goto('/en/about/?static');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('main a[href="/en/vincent-lacasse/"]')).toBeVisible();
  await expect(page.locator('footer .ftr__cols > div').first()).not.toContainText('Vincent Lacasse');

  await page.goto('/faq/?static');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('.faq__q', { hasText: 'Quels documents préparer pour une demande de financement?' })).toBeVisible();
  await page.goto('/contact/?static');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('.faq__q')).toHaveCount(0);
  await page.goto('/financement-corporatif-strategique/?static');
  await page.waitForFunction(() => window.__ready === true);
  await expect(page.locator('.faq__q')).toHaveCount(0);
  await expect(page.locator('main')).not.toContainText(/hypoth[eé]caire/i);
});
