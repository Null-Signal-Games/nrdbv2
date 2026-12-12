import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import Share from './Share.svelte';

describe('Share', () => {
	const test_url = 'https://netrunnerdb.test/decklist/1234';

	afterEach(() => {
		vi.restoreAllMocks();
		Reflect.deleteProperty(navigator, 'share');
		Reflect.deleteProperty(navigator, 'clipboard');
	});

	it('shares via navigator.share() when supported', async () => {
		const share_spy = vi.fn().mockResolvedValue(undefined);

		Object.defineProperty(navigator, 'share', {
			value: share_spy,
			configurable: true
		});

		await render(Share, {
			title: 'A decklist title',
			text: 'Decklist by Steve Cambridge',
			url: test_url
		});

		const button = page.getByRole('button', { name: 'Share' });
		await expect.element(button).toBeVisible();
		await button.click();

		expect(share_spy).toHaveBeenCalledWith({
			title: 'A decklist title',
			text: 'Decklist by Steve Cambridge',
			url: test_url
		});
		expect(page.getByRole('button', { name: 'Copy link' }).query()).toBeNull();
	});

	it('falls back to the copy button when sharing is unsupported', async () => {
		Object.defineProperty(navigator, 'share', {
			value: undefined,
			configurable: true
		});
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		await render(Share, {
			title: 'A decklist title',
			url: test_url,
			reset_ms: 250
		});

		const button = page.getByRole('button', { name: /Copy link|Copied!/ });
		await expect.element(button).toBeVisible();
		await button.click();

		expect(writeText).toHaveBeenCalledWith(test_url);
		await expect.element(button).toHaveTextContent('Copied!');
		expect(page.getByRole('button', { name: 'Share' }).query()).toBeNull();
	});
});
