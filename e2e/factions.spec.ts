import { test, expect } from './helpers/fixtures';
import { FACTIONS } from '../src/lib/constants';

test.describe('/factions', () => {
	test('All factions present', async ({ page }) => {
		await page.goto(`/factions`);

		for (const faction of FACTIONS) {
			const faction_link = page.locator(`#main a[href="/faction/${faction}"]`);
			await expect(faction_link).toBeVisible();
		}
	});

	for (const faction of FACTIONS) {
		test(`Navigate to ${faction}`, async ({ page }) => {
			await page.goto(`/factions`);
			const faction_link = page.locator(`#main a[href="/faction/${faction}"]`);
			await faction_link.click();
			await page.waitForURL(`/faction/${faction}`, { waitUntil: 'commit' });
		});
	}
});
