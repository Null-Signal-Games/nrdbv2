import { test, expect } from './helpers/fixtures';
import type { Page } from '@playwright/test';
import { localeSelect } from './helpers/navigation';
import { availableLocales, buildLocalePath } from './helpers/i18n';
import { factions } from '../src/lib/paraglide/messages.js';

const pageTitle = (page: Page) => page.locator('[data-id="page-header"] h1');
const storedLocale = (page: Page) => page.evaluate(() => localStorage.getItem('PARAGLIDE_LOCALE'));

test.describe('Locale selector', () => {
	test('Locale selector is visible', async ({ page }) => {
		await page.goto('/sets');
		await expect(localeSelect(page)).toBeVisible();
	});

	test('Every locale maps to its URL prefix', async ({ page }) => {
		await page.goto('/sets');

		for (const locale of [...availableLocales].reverse()) {
			await localeSelect(page).selectOption(locale);
			await expect(page).toHaveURL(buildLocalePath('/sets', locale));
		}
	});

	test('Changing locale back to en removes the URL prefix', async ({ page }) => {
		await page.goto('/sets');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/sets');

		await localeSelect(page).selectOption('en');
		await expect(page).toHaveURL('/sets');
	});

	test('Locale selector reflects the active locale after navigation', async ({ page }) => {
		await page.goto('/sets');
		await expect(localeSelect(page)).toHaveValue('en');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/sets');
		await expect(localeSelect(page)).toHaveValue('de');
	});

	test('Changing locale stores the locale in localStorage', async ({ page }) => {
		await page.goto('/sets');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/sets');
		await expect.poll(() => storedLocale(page)).toBe('de');
	});

	test('Changing locale keeps the current route', async ({ page }) => {
		await page.goto('/factions');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/factions');
	});

	test('Changing locale keeps the query string', async ({ page }) => {
		await page.goto('/search?q=archive');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/search?q=archive');
	});

	test('html lang matches the selected locale', async ({ page }) => {
		await page.goto('/sets');
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/sets');
		await expect(page.locator('html')).toHaveAttribute('lang', 'de');

		await localeSelect(page).selectOption('en');
		await expect(page).toHaveURL('/sets');
		await expect(page.locator('html')).toHaveAttribute('lang', 'en');
	});

	test('Page copy matches the selected locale', async ({ page }) => {
		await page.goto('/factions');

		await expect(pageTitle(page)).toHaveText(factions({}, { locale: 'en' }));
		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/factions');
		await expect(pageTitle(page)).toHaveText(factions({}, { locale: 'de' }));
	});

	test('In-app links keep the locale prefix', async ({ page }) => {
		await page.goto('/sets');

		await localeSelect(page).selectOption('de');
		await expect(page).toHaveURL('/de/sets');

		await page.locator('a[href="/de/decklists"]').first().click();
		await expect(page).toHaveURL('/de/decklists');
	});
});

test.describe('Direct locale URLs', () => {
	test('Cold load of a prefixed URL renders in that locale', async ({ page }) => {
		await page.goto('/de/sets');

		await expect(page).toHaveURL('/de/sets');
		await expect(page.locator('html')).toHaveAttribute('lang', 'de');
		await expect(localeSelect(page)).toHaveValue('de');
	});
});
