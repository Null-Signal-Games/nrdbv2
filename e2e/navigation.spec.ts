import { test, expect } from './helpers/fixtures';
import { isMac } from './helpers/platform';
import {
	navigationLogo,
	localeSelect,
	themeSelect,
	searchInput,
	searchDropdown,
	interpretedSearchToggle,
	literalSearchToggle,
	waitForSearchDatabase
} from './helpers/navigation';

test.describe('Navigation', () => {
	test('Logo navigates to home', async ({ page }) => {
		await page.goto('/sets');

		await expect(navigationLogo(page)).toBeVisible();
		await expect(navigationLogo(page)).toHaveAttribute('href', '/');

		await navigationLogo(page).click();
		await page.waitForURL('/', { waitUntil: 'commit' });
	});

	test('Logo href reflects selected locale', async ({ page }) => {
		await page.goto('/');

		// Changing locale fully reloads the page, and the assertions below need the new document
		// (and the locale select to be hydrated), so wait for `load` rather than `commit`

		// Check `de` locale
		await localeSelect(page).selectOption('de');
		await page.waitForURL('/de');
		await expect(navigationLogo(page)).toHaveAttribute('href', '/de/');

		// Check `en` locale
		await localeSelect(page).selectOption('en');
		await page.waitForURL('/');
		await expect(navigationLogo(page)).toHaveAttribute('href', '/');
	});
});

test.describe('Theme toggle', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/');
	});

	test('Theme select is visible with light and dark options', async ({ page }) => {
		const select = themeSelect(page);
		await expect(select).toBeVisible();
		await expect(select.locator('option[value="light"]')).toBeAttached();
		await expect(select.locator('option[value="dark"]')).toBeAttached();
	});

	test('Selecting light sets data-theme and localStorage to light', async ({ page }) => {
		await themeSelect(page).selectOption('light');
		const { dataTheme, lsTheme } = await page.evaluate(() => ({
			dataTheme: document.documentElement.getAttribute('data-theme'),
			lsTheme: localStorage.getItem('theme')
		}));
		expect(dataTheme).toBe('light');
		expect(lsTheme).toBe('light');
	});

	test('Selecting dark sets data-theme and localStorage to dark', async ({ page }) => {
		await themeSelect(page).selectOption('dark');
		const { dataTheme, lsTheme } = await page.evaluate(() => ({
			dataTheme: document.documentElement.getAttribute('data-theme'),
			lsTheme: localStorage.getItem('theme')
		}));
		expect(dataTheme).toBe('dark');
		expect(lsTheme).toBe('dark');
	});

	test('Switching theme changes both data-theme and localStorage', async ({ page }) => {
		await themeSelect(page).selectOption('light');
		await themeSelect(page).selectOption('dark');
		const { dataTheme, lsTheme } = await page.evaluate(() => ({
			dataTheme: document.documentElement.getAttribute('data-theme'),
			lsTheme: localStorage.getItem('theme')
		}));
		expect(dataTheme).toBe('dark');
		expect(lsTheme).toBe('dark');
	});

	test('Cold load with dark system preference: prefers-color-scheme is dark', async ({
		browser
	}) => {
		const context = await browser.newContext({ colorScheme: 'dark' });
		const page = await context.newPage();
		await page.goto('/');

		// App uses CSS light-dark() — no data-theme set on cold load
		const dataTheme = await page.evaluate(() =>
			document.documentElement.getAttribute('data-theme')
		);
		expect(dataTheme).toBeNull();

		// System preference is correctly emulated
		const isDark = await page.evaluate(
			() => window.matchMedia('(prefers-color-scheme: dark)').matches
		);
		expect(isDark).toBe(true);

		await context.close();
	});

	test('Cold load with light system preference: prefers-color-scheme is light', async ({
		browser
	}) => {
		const context = await browser.newContext({ colorScheme: 'light' });
		const page = await context.newPage();
		await page.goto('/');

		const dataTheme = await page.evaluate(() =>
			document.documentElement.getAttribute('data-theme')
		);
		expect(dataTheme).toBeNull();

		const isLight = await page.evaluate(
			() => window.matchMedia('(prefers-color-scheme: light)').matches
		);
		expect(isLight).toBe(true);

		await context.close();
	});
});

test.describe('Search input', () => {
	test.beforeEach(async ({ page }) => {
		await page.goto('/sets');
	});

	test('Search input is in the homepage body, and in the navigation elsewhere', async ({
		page
	}) => {
		await expect(page.locator('.navigation').locator(searchInput(page))).toBeVisible();

		await page.goto('/');
		await expect(page.locator('main').locator(searchInput(page))).toBeVisible();
		await expect(page.locator('.navigation').locator(searchInput(page))).toHaveCount(0);
	});

	test('Typing opens the search dropdown', async ({ page }) => {
		await searchInput(page).fill('archive');
		await expect(searchDropdown(page)).toBeVisible();
	});

	test('Dropdown shows interpreted toggle pressed by default', async ({ page }) => {
		await searchInput(page).fill('archive');

		await expect(searchDropdown(page)).toBeVisible();
		await expect(interpretedSearchToggle(page)).toBeVisible();
		await expect(interpretedSearchToggle(page)).toHaveAttribute('aria-checked', 'true');
	});

	test('Dropdown shows card results', async ({ page }) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('Sure Gamble');
		await expect(searchDropdown(page)).toBeVisible();
		await expect(searchDropdown(page).locator('.card-grid-item a').first()).toBeVisible();
	});

	test('Switching to literal reruns the current query with one card grid visible', async ({
		page
	}) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('f:shaper s:console');
		await expect(searchDropdown(page)).toBeVisible();
		await expect(searchDropdown(page).locator('.card-grid')).toHaveCount(1);

		await literalSearchToggle(page).click();

		await expect(literalSearchToggle(page)).toHaveAttribute('aria-checked', 'true');
		await expect(searchDropdown(page).locator('.card-grid')).toHaveCount(1);
		await expect(searchDropdown(page).locator('.card-grid-item a').first()).toBeVisible();
	});

	test('Focusing the empty input shows the filters without results', async ({ page }) => {
		await searchInput(page).click();
		await expect(searchDropdown(page)).toBeVisible();
		await expect(interpretedSearchToggle(page)).toBeVisible();
		await expect(searchDropdown(page).locator('.card-grid')).toHaveCount(0);
	});

	test('Escape closes the dropdown and unfocuses the input', async ({ page }) => {
		await searchInput(page).fill('archive');
		await expect(searchDropdown(page)).toBeVisible();
		await page.keyboard.press('Escape');
		await expect(searchDropdown(page)).not.toBeVisible();
		await expect(searchInput(page)).not.toBeFocused();
	});

	test('Escape from a filter toggle closes the dropdown and unfocuses it', async ({ page }) => {
		await searchInput(page).click();
		await interpretedSearchToggle(page).focus();
		await page.keyboard.press('Escape');
		await expect(searchDropdown(page)).not.toBeVisible();
		await expect(page.locator('.search-input-root :focus')).toHaveCount(0);
	});

	test('Clicking a card result navigates to card page', async ({ page }) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('Sure Gamble');
		await expect(searchDropdown(page)).toBeVisible();
		const firstResult = searchDropdown(page).locator('.card-grid-item a').first();
		await expect(firstResult).toBeVisible();
		await firstResult.click();
		await expect(page).toHaveURL(/\/card\//);
	});

	test('Dropdown closes after navigating to a card', async ({ page }) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('Sure Gamble');
		await searchDropdown(page).locator('.card-grid-item a').first().click();
		await expect(page).toHaveURL(/\/card\//);
		await expect(searchDropdown(page)).not.toBeVisible();
	});

	test('Enter with a single card result opens the card modal over the dropdown', async ({
		page
	}) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('Sure Gamble');
		await expect(searchDropdown(page).locator('.card-grid-item')).toHaveCount(1);
		await searchInput(page).press('Enter');

		await expect(page.getByRole('dialog', { name: 'Sure Gamble' })).toBeVisible();
		await expect(page).toHaveURL(/\/sets$/);
		await expect(searchDropdown(page)).toBeVisible();

		await page.keyboard.press('Escape');
		await expect(page.locator('.card-modal')).toHaveCount(0);
		await expect(searchDropdown(page)).toBeVisible();
	});

	test('Enter with several card results goes to the search page', async ({ page }) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('t:event');
		await expect(searchDropdown(page).locator('.card-grid-item').nth(1)).toBeVisible();
		await searchInput(page).press('Enter');

		await expect(page).toHaveURL(/\/search\?q=t%3Aevent/);
		await expect(page.locator('.card-modal')).toHaveCount(0);
	});

	test('Cmd/Ctrl+K focuses the search input', async ({ page }) => {
		await expect(searchInput(page)).toBeVisible();
		await page.keyboard.press((await isMac(page)) ? 'Meta+k' : 'Control+k');
		await expect(searchInput(page)).toBeFocused();
		await expect(searchDropdown(page)).toBeVisible();
	});

	test('Clearing search query hides the results', async ({ page }) => {
		await searchInput(page).fill('abc');
		await expect(searchDropdown(page).locator('.card-grid')).toHaveCount(1);
		await searchInput(page).fill('');
		await expect(searchDropdown(page)).toBeVisible();
		await expect(searchDropdown(page).locator('.card-grid')).toHaveCount(0);
	});

	test('No results: unsearchable query hides card grid', async ({ page }) => {
		await searchInput(page).fill('abcdefghijklmnopqrstuvwxyz1234567890');
		const items = page.locator('.search-dropdown .card-grid-item');
		await expect(items).toHaveCount(0);
	});

	test('Invalid literal syntax clears card results without showing an error', async ({
		page
	}) => {
		await waitForSearchDatabase(page);
		await searchInput(page).fill('Sure Gamble');
		await expect(searchDropdown(page).locator('.card-grid-item a').first()).toBeVisible();

		await literalSearchToggle(page).click();
		await searchInput(page).fill('zzz:foo');

		await expect(literalSearchToggle(page)).toHaveAttribute('aria-checked', 'true');
		await expect(searchDropdown(page).locator('.card-grid-item')).toHaveCount(0);
		await expect(searchDropdown(page)).not.toContainText(/Unknown keyword|Failed to load/i);
	});
});
