import { test, expect } from '@playwright/test';
import { mkdirSync, readdirSync, readFileSync, statSync } from 'node:fs';
import { join } from 'node:path';
import { CLE, VERSION } from '../src/temoins.js';

const artifacts = '/opt/cursor/artifacts';

function walk(dir, acc = []) {
  for (const name of readdirSync(dir)) {
    if (name === 'node_modules' || name === 'dist' || name === 'test-results' || name === 'playwright-report') continue;
    const path = join(dir, name);
    if (statSync(path).isDirectory()) walk(path, acc);
    else acc.push(path);
  }
  return acc;
}

function contrast(fg, bg) {
  const lin = (canal) => {
    const c = canal / 255;
    return c <= 0.04045 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
  };
  const lum = (rgb) => 0.2126 * lin(rgb.r) + 0.7152 * lin(rgb.g) + 0.0722 * lin(rgb.b);
  const parse = (value) => {
    const bits = String(value).match(/[\d.]+/g).map(Number);
    return { r: bits[0], g: bits[1], b: bits[2], a: bits.length >= 4 ? bits[3] : 1 };
  };
  const over = (front, back) => ({
    r: front.r * front.a + back.r * (1 - front.a),
    g: front.g * front.a + back.g * (1 - front.a),
    b: front.b * front.a + back.b * (1 - front.a),
  });
  const L1 = lum(over(parse(fg), parse(bg)));
  const L2 = lum(parse(bg));
  const [hi, lo] = L1 > L2 ? [L1, L2] : [L2, L1];
  return (hi + 0.05) / (lo + 0.05);
}

async function boite(locator) {
  return locator.evaluate((el) => {
    const r = el.getBoundingClientRect();
    return { x: r.x, y: r.y, width: r.width, height: r.height, bottom: r.bottom };
  });
}

function seChevauchent(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

async function pret(page) {
  await page.waitForFunction(() => window.__ready === true);
  await page.evaluate(() => Promise.race([
    document.fonts.ready,
    new Promise((resolve) => setTimeout(resolve, 2500)),
  ]));
}

test('les 28 formulaires mailto et les pages carrières restent en place', () => {
  const root = join(import.meta.dirname, '..');
  const html = walk(root).filter((path) => path.endsWith('.html'));
  const formulaires = html.filter((path) => readFileSync(path, 'utf8').includes('action="mailto:info@versacapital.ca"'));
  expect(formulaires).toHaveLength(28);
  for (const path of ['carrieres/index.html', 'en/careers/index.html']) {
    const source = readFileSync(join(root, path), 'utf8');
    expect(source).toContain('src="/src/recrutement.js"');
    expect(source).toContain('mailto:jlavoie@groupeversa.ca');
  }
});

test('bannière, persistance, pied de page et accès clavier', async ({ page }, testInfo) => {
  mkdirSync(artifacts, { recursive: true });
  const vue = testInfo.project.name;
  const externes = [];
  page.on('request', (req) => {
    const host = new URL(req.url()).host;
    if (host !== '127.0.0.1:5180' && host !== 'localhost:5180') externes.push(req.url());
  });

  await page.goto('/?static');
  await pret(page);
  const dialogue = page.locator('#temoins[open]');
  await expect(dialogue).toBeVisible();
  await expect(dialogue).toHaveAttribute('aria-labelledby', 'temoins-texte');
  await expect(dialogue.getByRole('heading')).toHaveCount(0);
  await expect(dialogue.locator('#temoins-texte')).toHaveText('Ce site utilise des témoins.');
  await expect(dialogue.getByRole('button', { name: 'Refuser' })).toBeVisible();
  await expect(dialogue.getByRole('button', { name: 'Accepter' })).toBeVisible();
  await expect(dialogue.getByRole('link', { name: 'Politique de confidentialité', exact: true })).toHaveAttribute('href', '/politique-de-confidentialite/');
  await expect(page.getByRole('button', { name: 'Gestion des témoins' })).toBeVisible();

  const styles = await page.evaluate(() => {
    const pick = (sel) => {
      const el = document.querySelector(sel);
      const s = getComputedStyle(el);
      return {
        bg: s.backgroundColor,
        color: s.color,
        border: s.borderTopWidth,
        weight: s.fontWeight,
        size: s.fontSize,
      };
    };
    const bouton = document.querySelector('.ftr__temoins');
    const fondPied = getComputedStyle(document.querySelector('.ftr')).backgroundColor;
    const texte = document.querySelector('.temoins__texte');
    return {
      refuser: pick('[data-choix="declined"]'),
      accepter: pick('[data-choix="accepted"]'),
      bouton: getComputedStyle(bouton).color,
      fondPied,
      texte: getComputedStyle(texte).color,
      fondTexte: getComputedStyle(texte).backgroundColor,
      panel: getComputedStyle(document.querySelector('.temoins__panel')).backgroundColor,
    };
  });
  expect(styles.refuser).toEqual(styles.accepter);
  const refuser = await boite(dialogue.getByRole('button', { name: 'Refuser' }));
  const accepter = await boite(dialogue.getByRole('button', { name: 'Accepter' }));
  expect(Math.abs(refuser.width - accepter.width)).toBeLessThan(1);
  expect(Math.abs(refuser.height - accepter.height)).toBeLessThan(1);
  expect(contrast(styles.refuser.color, styles.refuser.bg)).toBeGreaterThanOrEqual(4.5);
  expect(contrast(styles.texte, 'rgb(255, 255, 255)')).toBeGreaterThanOrEqual(4.5);
  expect(contrast(styles.bouton, styles.fondPied)).toBeGreaterThanOrEqual(4.5);

  const cta = await boite(page.locator('.hero .btn').first());
  const banniere = await boite(dialogue);
  expect(banniere.height, 'la barre reste courte').toBeLessThanOrEqual(vue === 'telephone' ? 120 : 64);
  expect(seChevauchent(cta, banniere), 'le bouton du héros ne doit pas passer sous la bannière').toBe(false);
  if (vue === 'telephone') {
    const appel = page.locator('.call-sticky');
    await expect(appel).toBeVisible();
    const appelBoite = await boite(appel);
    const titre = await boite(page.locator('h1'));
    expect(seChevauchent(appelBoite, banniere), 'Appeler ne doit pas chevaucher la barre').toBe(false);
    expect(appelBoite.bottom).toBeLessThanOrEqual(banniere.y + 1);
    expect(seChevauchent(titre, banniere), 'le titre ne doit pas passer sous la bannière').toBe(false);
    expect(seChevauchent(titre, appelBoite), 'Appeler ne doit pas couvrir le titre').toBe(false);
    expect(seChevauchent(cta, appelBoite), 'Appeler ne doit pas couvrir le bouton du héros').toBe(false);
  }

  await page.screenshot({ path: join(artifacts, `temoins-fr-${vue}.png`) });

  await page.goto('/contact/?static');
  await pret(page);
  await expect(page.locator('#temoins[open]')).toBeVisible();
  await expect(page.locator('form[action="mailto:info@versacapital.ca"]')).toHaveCount(1);
  const envoyerOuvert = page.locator('.form__submit');
  await envoyerOuvert.scrollIntoViewIfNeeded();
  expect(seChevauchent(await boite(envoyerOuvert), await boite(page.locator('#temoins[open]')))).toBe(false);
  await page.goto('/carrieres/?static');
  await pret(page);
  await expect(page.locator('[data-repli]')).toContainText('jlavoie@groupeversa.ca');
  await expect(page.locator('#temoins[open]')).toBeVisible();

  await page.goto('/?static');
  await pret(page);
  await dialogue.getByRole('button', { name: 'Refuser' }).focus();
  await expect(dialogue.getByRole('button', { name: 'Refuser' })).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(dialogue.getByRole('button', { name: 'Accepter' })).toBeFocused();
  await page.keyboard.press('Shift+Tab');
  await page.keyboard.press('Enter');
  await expect(page.locator('#temoins[open]')).toHaveCount(0);
  const refuse = await page.evaluate((cle) => JSON.parse(localStorage.getItem(cle)), CLE);
  expect(refuse.version).toBe(VERSION);
  expect(refuse.choice).toBe('declined');
  expect(refuse.categories.analytics).toBe(false);
  expect(Number.isNaN(Date.parse(refuse.timestamp))).toBe(false);
  expect(await page.evaluate(() => document.cookie)).toBe('');

  await page.reload();
  await pret(page);
  await expect(page.locator('#temoins[open]')).toHaveCount(0);
  await page.goto('/contact/?static');
  await pret(page);
  await expect(page.locator('#temoins[open]')).toHaveCount(0);
  await expect(page.locator('form[action="mailto:info@versacapital.ca"]')).toHaveCount(1);
  const envoyer = page.locator('.form__submit');
  await envoyer.scrollIntoViewIfNeeded();
  await expect(page.locator('#temoins[open]')).toHaveCount(0);

  await page.getByRole('button', { name: 'Gestion des témoins' }).click();
  await expect(page.locator('#temoins[open]')).toBeVisible();
  await expect(page.locator('#temoins-texte')).toHaveText('Ce site utilise des témoins.');
  await page.locator('#temoins').getByRole('button', { name: 'Accepter' }).click();
  await expect(page.locator('#temoins[open]')).toHaveCount(0);
  const accepte = await page.evaluate((cle) => JSON.parse(localStorage.getItem(cle)), CLE);
  expect(accepte.choice).toBe('accepted');
  expect(accepte.categories.analytics).toBe(true);

  await page.goto('/en/equipment-financing/?static');
  await pret(page);
  await expect(page.locator('#temoins[open]')).toHaveCount(0);
  await expect(page.locator('form[action="mailto:info@versacapital.ca"]')).toHaveCount(1);
  await expect(page.getByRole('button', { name: 'Cookie settings' })).toBeVisible();

  await page.evaluate((cle) => {
    const data = JSON.parse(localStorage.getItem(cle));
    data.version = 0;
    localStorage.setItem(cle, JSON.stringify(data));
  }, CLE);
  await page.goto('/en/?static');
  await pret(page);
  const en = page.locator('#temoins[open]');
  await expect(en).toBeVisible();
  await expect(en.getByRole('heading')).toHaveCount(0);
  await expect(en.locator('#temoins-texte')).toHaveText('This site uses cookies.');
  await expect(en.getByRole('button', { name: 'Decline' })).toBeVisible();
  await expect(en.getByRole('button', { name: 'Accept' })).toBeVisible();
  await expect(en.getByRole('link', { name: 'Privacy policy', exact: true })).toHaveAttribute('href', '/en/privacy-policy/');
  const ctaEn = await boite(page.locator('.hero .btn').first());
  const banniereEn = await boite(en);
  expect(banniereEn.height).toBeLessThanOrEqual(vue === 'telephone' ? 120 : 64);
  expect(seChevauchent(ctaEn, banniereEn)).toBe(false);
  if (vue === 'telephone') {
    const titreEn = await boite(page.locator('h1'));
    const appelEn = await boite(page.locator('.call-sticky'));
    expect(seChevauchent(appelEn, banniereEn), 'Call ne doit pas chevaucher la barre').toBe(false);
    expect(appelEn.bottom).toBeLessThanOrEqual(banniereEn.y + 1);
    expect(seChevauchent(titreEn, banniereEn)).toBe(false);
    expect(seChevauchent(titreEn, appelEn)).toBe(false);
    expect(seChevauchent(ctaEn, appelEn)).toBe(false);
  }
  await page.screenshot({ path: join(artifacts, `temoins-en-${vue}.png`) });
  await page.keyboard.press('Escape');
  await expect(page.locator('#temoins[open]')).toBeVisible();

  const avantChoix = externes.length;
  await en.getByRole('button', { name: 'Decline' }).click();
  await page.waitForTimeout(400);
  expect(externes.slice(avantChoix)).toEqual([]);
  const hotes = [...new Set(externes.map((url) => new URL(url).host))];
  expect(hotes.filter((host) => !/fonts\.(googleapis|gstatic)\.com$/.test(host))).toEqual([]);
});

test('les scripts data-consent ne partent qu’après un accord', async ({ page }) => {
  const demandes = [];
  await page.route('**/*', async (route) => {
    if (route.request().resourceType() !== 'document') return route.fallback();
    const response = await route.fetch();
    const type = response.headers()['content-type'] || '';
    if (!type.includes('text/html')) return route.fulfill({ response });
    let body = await response.text();
    const marqueur = '<script type="text/plain" data-consent="analytics" src="/mesure-test.js"></script>';
    if (!body.includes('data-consent="analytics"')) body = body.replace('</body>', `${marqueur}</body>`);
    return route.fulfill({ response, body });
  });
  await page.route('**/mesure-test.js', (route) => {
    demandes.push(route.request().url());
    return route.fulfill({
      status: 200,
      contentType: 'text/javascript',
      body: 'window.__mesureAudience = (window.__mesureAudience || 0) + 1;',
    });
  });

  await page.goto('/?static');
  await pret(page);
  expect(demandes).toEqual([]);
  expect(await page.evaluate(() => window.__mesureAudience)).toBeUndefined();
  await page.locator('#temoins').getByRole('button', { name: 'Refuser' }).click();
  await page.waitForTimeout(300);
  expect(demandes).toEqual([]);

  await page.evaluate((cle) => localStorage.removeItem(cle), CLE);
  await page.goto('/faq/?static');
  await pret(page);
  expect(demandes).toEqual([]);
  await page.locator('#temoins').getByRole('button', { name: 'Accepter' }).click();
  await page.waitForFunction(() => window.__mesureAudience === 1);
  expect(demandes).toHaveLength(1);

  await page.goto('/a-propos/?static');
  await pret(page);
  await page.waitForFunction(() => window.__mesureAudience === 1);
  expect(demandes).toHaveLength(2);
  await expect(page.locator('#temoins[open]')).toHaveCount(0);

  await page.evaluate((cle) => localStorage.removeItem(cle), CLE);
  await page.goto('/?static');
  await pret(page);
  const avant = demandes.length;
  await page.locator('#temoins').getByRole('button', { name: 'Refuser' }).click();
  await page.goto('/soumission/?static');
  await pret(page);
  expect(demandes).toHaveLength(avant);
  expect(await page.evaluate(() => window.__mesureAudience)).toBeUndefined();
});
