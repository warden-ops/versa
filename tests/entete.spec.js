import { test, expect } from '@playwright/test';
import { mkdirSync, writeFileSync } from 'node:fs';

const vues = [
  { id: '390', width: 390, height: 844 },
  { id: '1280', width: 1280, height: 800 },
];

const pages = [
  { id: 'fr-accueil', path: '/', menu: 'Produits offerts', appel: 'Appeler' },
  { id: 'en-accueil', path: '/en/', menu: 'Products', appel: 'Call' },
  { id: 'service', path: '/financement-equipements/', menu: 'Produits offerts', appel: 'Appeler' },
];

async function etat(page) {
  return page.evaluate(() => {
    const hdr = document.querySelector('[data-hdr]');
    const r = hdr.getBoundingClientRect();
    const call = document.querySelector('.call-sticky');
    const c = call.getBoundingClientRect();
    const cs = getComputedStyle(call);
    const style = getComputedStyle(hdr);
    const props = style.transitionProperty.split(',').map((s) => s.trim());
    const durs = style.transitionDuration.split(',').map((s) => s.trim());
    const i = props.indexOf('transform');
    const h1 = document.querySelector('h1');
    const grid = document.querySelector('.hero__grid');
    const milieu = { x: c.left + c.width / 2, y: c.top + c.height / 2 };
    const hit = document.elementFromPoint(milieu.x, milieu.y);
    return {
      hidden: hdr.classList.contains('is-hidden'),
      top: r.top,
      bottom: r.bottom,
      height: r.height,
      scrollY: window.scrollY,
      maxScroll: document.documentElement.scrollHeight - window.innerHeight,
      bodyPad: getComputedStyle(document.body).paddingTop,
      bodyPadBottom: getComputedStyle(document.body).paddingBottom,
      heroPad: getComputedStyle(grid).paddingTop,
      h1Vue: h1.getBoundingClientRect().top,
      servicesTop: document.querySelector('.services').offsetTop,
      transformDur: i >= 0 ? durs[i] : null,
      call: {
        display: cs.display,
        top: c.top,
        bottom: c.bottom,
        right: c.right,
        width: c.width,
        href: call.getAttribute('href'),
        text: call.textContent.trim(),
        dessus: !!(hit && hit.closest('.call-sticky')),
      },
    };
  });
}

async function aller(page, y) {
  await page.evaluate((top) => window.scrollTo(0, top), y);
  await page.evaluate(() => new Promise((resolve) => {
    requestAnimationFrame(() => requestAnimationFrame(resolve));
  }));
}

function visible(e) {
  return e.hidden === false && e.top > -2 && e.top < 20 && e.bottom > 40;
}

function horsEcran(e) {
  return e.hidden === true && e.bottom <= 1;
}

test.describe('en-tête au défilement', () => {
  test.beforeEach(({ }, testInfo) => {
    test.skip(testInfo.project.name !== 'ordi', 'les viewports sont fixés dans le test');
  });

  test('se cache en descendant, revient en montant, reste avec le menu', async ({ page }) => {
    test.setTimeout(180_000);
    mkdirSync('/opt/cursor/artifacts', { recursive: true });
    const rapport = [];

    for (const vue of vues) {
      await page.setViewportSize({ width: vue.width, height: vue.height });
      for (const cible of pages) {
        await page.goto(cible.path);
        await page.waitForFunction(() => window.__ready === true);
        await page.evaluate(() => document.fonts.ready);
        const depart = await etat(page);
        await page.waitForTimeout(350);
        const stable = await etat(page);
        expect(depart.scrollY, `${cible.id} ${vue.id} départ`).toBe(0);
        expect(depart.hidden, `${cible.id} ${vue.id} visible au chargement`).toBe(false);
        expect(stable.hidden).toBe(false);
        expect(stable.bodyPad).toBe(depart.bodyPad);
        expect(stable.bodyPadBottom).toBe(depart.bodyPadBottom);
        expect(stable.heroPad).toBe(depart.heroPad);
        expect(stable.top).toBeGreaterThan(-2);
        expect(stable.transformDur, `${cible.id} transition`).toBe('0.2s');
        expect(depart.maxScroll, `${cible.id} trop courte`).toBeGreaterThan(700);

        await page.screenshot({ path: `/opt/cursor/artifacts/entete-${cible.id}-${vue.id}-avant.png` });

        await aller(page, 60);
        await expect.poll(async () => visible(await etat(page)), { message: `${cible.id} ${vue.id} reste visible sous 80px` }).toBe(true);

        await aller(page, 0);
        await aller(page, 600);
        const pendant = await etat(page);
        await expect.poll(async () => horsEcran(await etat(page)), { message: `${cible.id} ${vue.id} hors écran après 600px` }).toBe(true);
        const cache = await etat(page);
        expect(Math.abs(cache.h1Vue - pendant.h1Vue), `${cible.id} ${vue.id} le contenu ne saute pas`).toBeLessThan(1);
        expect(cache.bodyPad).toBe(depart.bodyPad);
        expect(cache.bodyPadBottom).toBe(depart.bodyPadBottom);
        expect(cache.heroPad).toBe(depart.heroPad);
        expect(cache.servicesTop).toBe(depart.servicesTop);
        expect(cache.scrollY).toBeGreaterThanOrEqual(600);
        await page.screenshot({ path: `/opt/cursor/artifacts/entete-${cible.id}-${vue.id}-apres.png` });

        if (vue.width < 900) {
          expect(cache.call.display).not.toBe('none');
          expect(cache.call.href).toBe('tel:+18335083772');
          expect(cache.call.text).toBe(cible.appel);
          expect(cache.call.width).toBeGreaterThan(40);
          expect(cache.call.bottom).toBeLessThanOrEqual(vue.height + 1);
          expect(cache.call.top).toBeGreaterThan(vue.height - 120);
          expect(cache.call.dessus, `${cible.id} bouton d'appel au-dessus`).toBe(true);
          expect(Math.abs(cache.call.top - depart.call.top)).toBeLessThan(2);
          expect(Math.abs(cache.call.right - depart.call.right)).toBeLessThan(2);
        } else {
          expect(cache.call.display).toBe('none');
          expect(depart.call.display).toBe('none');
        }

        await aller(page, 500);
        await expect.poll(async () => visible(await etat(page)), { message: `${cible.id} ${vue.id} visible en remontant de 100px` }).toBe(true);
        const remonte = await etat(page);
        expect(remonte.scrollY).toBeGreaterThanOrEqual(500);
        expect(remonte.scrollY).toBeLessThan(520);
        if (vue.id === '390') {
          await page.screenshot({ path: `/opt/cursor/artifacts/entete-${cible.id}-390-remontee.png` });
        }

        await aller(page, 504);
        const seuil = await etat(page);
        expect(seuil.hidden, `${cible.id} ${vue.id} seuil anti-jitter`).toBe(false);
        expect(seuil.bottom).toBeGreaterThan(40);

        await page.locator('header').getByRole('button', { name: cible.menu, exact: true }).click();
        await expect(page.locator('.nav-drop__menu')).toBeVisible();
        await aller(page, 700);
        await expect.poll(async () => {
          const e = await etat(page);
          return visible(e) && e.scrollY >= 600;
        }, { message: `${cible.id} ${vue.id} reste visible menu ouvert` }).toBe(true);
        await expect(page.locator('.nav-drop__btn')).toHaveAttribute('aria-expanded', 'true');
        const menu = await etat(page);
        if (vue.width < 900) {
          expect(menu.call.display).not.toBe('none');
          expect(menu.call.dessus, `${cible.id} appel visible menu ouvert`).toBe(true);
          expect(menu.call.href).toBe('tel:+18335083772');
        }
        await page.screenshot({ path: `/opt/cursor/artifacts/entete-${cible.id}-${vue.id}-menu.png` });

        rapport.push({
          page: cible.id,
          vue: `${vue.width}x${vue.height}`,
          hauteurEntete: Math.round(depart.height),
          transition: depart.transformDur,
          cacheBottom: Math.round(cache.bottom),
          remonteeTop: Math.round(remonte.top),
          menuTop: Math.round(menu.top),
          appel: menu.call.text,
          bodyPad: cache.bodyPad,
          heroPad: cache.heroPad,
        });
      }
    }

    writeFileSync('/opt/cursor/artifacts/entete-resultats.json', JSON.stringify(rapport, null, 2));
  });

  test('prefers-reduced-motion cache sans animer', async ({ browser }) => {
    const context = await browser.newContext({
      viewport: { width: 390, height: 844 },
      reducedMotion: 'reduce',
    });
    const page = await context.newPage();
    await page.goto('/');
    await page.waitForFunction(() => window.__ready === true);
    const avant = await etat(page);
    expect(avant.hidden).toBe(false);
    expect(avant.transformDur).toBeNull();
    await page.evaluate(() => new Promise((resolve) => {
      window.scrollTo(0, 600);
      requestAnimationFrame(() => requestAnimationFrame(resolve));
    }));
    const cache = await etat(page);
    expect(horsEcran(cache), JSON.stringify({ bottom: cache.bottom, hidden: cache.hidden, dur: cache.transformDur })).toBe(true);
    expect(cache.call.display).not.toBe('none');
    expect(cache.call.href).toBe('tel:+18335083772');
    expect(cache.call.dessus).toBe(true);
    expect(cache.bodyPad).toBe(avant.bodyPad);
    expect(cache.heroPad).toBe(avant.heroPad);
    await page.screenshot({ path: '/opt/cursor/artifacts/entete-fr-accueil-390-reduit.png' });
    await context.close();
  });
});
