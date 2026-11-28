import { expect, test } from '@playwright/test';

const localizedContent = {
  en: {
    title: 'SHOW THE WORK PEOPLE TRUST YOU TO DO.',
    contactAction: 'Plan a shoot',
    proof: 'Trust, frame by frame',
  },
  pl: {
    title: 'POKAŻ JAK DZIAŁA TWOJA FIRMA.',
    contactAction: 'Porozmawiajmy o realizacji',
    proof: 'Konkrety, klatka po klatce',
  },
  de: {
    title: 'ZEIGEN SIE DIE ARBEIT FÜR DIE MAN IHNEN VERTRAUT.',
    contactAction: 'Ein Dreh planen',
    proof: 'VERTRAUEN BILD FÜR BILD.',
  },
} as const;

test('Home page makes the offer and project contact action clear in every locale', async ({ page }) => {
  for (const [locale, content] of Object.entries(localizedContent)) {
    await page.goto(`/?lang=${locale}`);

    await expect(page.getByRole('heading', { name: content.title })).toBeVisible();
    await expect(page.getByText(content.proof)).toBeVisible();
    await expect(page.getByRole('link', { name: content.contactAction }).first()).toHaveAttribute(
      'href',
      `?view=contact&lang=${locale}`,
    );
  }
});

test('See selected work scrolls to selected work every time it is clicked', async ({ page }) => {
  await page.goto('/?lang=en');

  const seeSelectedWork = page.getByRole('link', { name: 'See selected work' });
  const selectedWork = page.locator('#selected-work');

  for (let attempt = 1; attempt <= 2; attempt += 1) {
    await seeSelectedWork.click();
    await expect(page).toHaveURL('/?lang=en#selected-work');
    await expect
      .poll(() =>
        selectedWork.evaluate((element) => Math.abs(Math.round(element.getBoundingClientRect().top) - 64)),
      )
      .toBeLessThanOrEqual(2);

    await page.evaluate(() => window.scrollTo({ top: 0, behavior: 'instant' }));
    await expect.poll(() => page.evaluate(() => window.scrollY)).toBe(0);
  }
});

test('selected work cards open their matching project sections', async ({ page }) => {
  const workSections = [
    'machinery-in-motion',
    'process-made-visible',
    'scale-behind-the-work',
  ];

  for (const anchor of workSections) {
    await page.goto('/?lang=en');

    const card = page.locator(`home-view a[href="?view=project&lang=en#${anchor}"]`);
    const title = await card.locator('strong').textContent();
    const imageSource = await card.locator('img').getAttribute('src');

    await card.click();

    await expect(page).toHaveURL(`/?view=project&lang=en#${anchor}`);

    const projectSection = page.locator(`#${anchor}`);
    await expect(projectSection.getByRole('heading')).toHaveText(title ?? '');
    await expect(projectSection.locator('img').first()).toHaveAttribute('src', imageSource ?? '');
  }
});

test('Home page keeps its decision copy inside the mobile viewport', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'mobile-chromium', 'Mobile contract');
  await page.setViewportSize({ width: 320, height: 568 });

  for (const locale of ['en', 'pl', 'de']) {
    await page.goto(`/?lang=${locale}`);

    expect(
      await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth),
      `${locale} home page should not overflow horizontally`,
    ).toBe(true);

    expect(
      await page.locator('home-view h1, home-view p, home-view a').evaluateAll((elements) => {
        return elements
          .filter((element) => element.checkVisibility())
          .map((element) => element.scrollWidth > element.clientWidth)
          .some(Boolean);
      }),
      `${locale} home copy should not overflow`,
    ).toBe(false);

    expect(
      await page.locator('home-view section[class*="hero"]').evaluate((hero) => {
        const actions = hero.querySelector('[class*="actions"]')?.getBoundingClientRect();
        const proofRail = hero.querySelector('[class*="proofRail"]')?.getBoundingClientRect();
        const heroBounds = hero.getBoundingClientRect();

        return (
          heroBounds.height >= window.innerHeight &&
          (!proofRail || Math.round(proofRail.left) === Math.round(heroBounds.left + 20)) &&
          (!actions || !proofRail || proofRail.top - actions.bottom >= 40)
        );
      }),
      `${locale} mobile hero should reserve space for the left-aligned proof rail`,
    ).toBe(true);
  }
});

test('Home page keeps the desktop hero and localized sections inside their bounds', async ({ page }, testInfo) => {
  test.skip(testInfo.project.name !== 'desktop-chromium', 'Desktop contract');

  for (const locale of ['en', 'pl', 'de']) {
    await page.goto(`/?lang=${locale}`);

    expect(
      await page.locator('home-view').evaluate((homeView) => {
        const header = homeView.querySelector('site-header header');
        const hero = homeView.querySelector('section');

        if (!header || !hero) {
          return false;
        }

        return Math.round(hero.getBoundingClientRect().height) === Math.round(window.innerHeight - header.getBoundingClientRect().height);
      }),
      `${locale} hero should fill the viewport below the topbar`,
    ).toBe(true);

    expect(
      await page.locator('home-view section h1, home-view section h2, home-view section p, home-view section a, home-view section strong').evaluateAll((elements) => {
        return elements
          .filter((element) => element.checkVisibility())
          .some((element) => {
            const bounds = element.getBoundingClientRect();
            const section = element.closest('section');
            const sectionBounds = section?.getBoundingClientRect();

            return !sectionBounds || bounds.left < sectionBounds.left || bounds.right > sectionBounds.right;
          });
      }),
      `${locale} desktop copy should remain inside its section`,
    ).toBe(false);

    expect(
      await page.locator('home-view section[class*="hero"]').evaluate((hero) => {
        const content = hero.querySelector('[class*="heroContent"]')?.getBoundingClientRect();
        const proofRail = hero.querySelector('[class*="proofRail"]')?.getBoundingClientRect();

        return !content || !proofRail || content.right <= proofRail.left || content.bottom <= proofRail.top;
      }),
      `${locale} hero copy should not overlap the proof rail`,
    ).toBe(true);

    expect(
      await page.locator('home-view [class*="sectionHeading"]').evaluate((heading) => {
        const title = heading.querySelector('h2')?.getBoundingClientRect();
        const label = heading.querySelector('p:first-child')?.getBoundingClientRect();
        const summary = heading.querySelector('p:last-child')?.getBoundingClientRect();

        const titleDoesNotOverlap = !title || !summary || title.right <= summary.left || title.bottom <= summary.top;
        const labelDoesNotOverlap = !label || !summary || label.right <= summary.left || label.bottom <= summary.top;

        return titleDoesNotOverlap && labelDoesNotOverlap;
      }),
      `${locale} work heading copy should not overlap`,
    ).toBe(true);

    expect(
      await page.locator('home-view [class*="processIntro"]').evaluate((intro) => {
        const title = intro.querySelector('h2')?.getBoundingClientRect();
        const bounds = intro.getBoundingClientRect();

        return !title || title.right <= bounds.right;
      }),
      `${locale} process title should remain inside its column`,
    ).toBe(true);
  }
});
