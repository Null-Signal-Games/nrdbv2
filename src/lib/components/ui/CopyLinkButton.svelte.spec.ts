import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import CopyLinkButton from './CopyLinkButton.svelte';

describe('CopyLinkButton', () => {
	const test_url = 'https://netrunnerdb.test/decklist/precision-design-demo';

	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('copies the URL and confirms success', async () => {
		const writeText = vi.fn().mockResolvedValue(undefined);
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		await render(CopyLinkButton, { url: test_url, reset_ms: 250 });

		const button = page.getByRole('button', { name: /Copy link|Copied!/ });
		await expect.element(button).toBeVisible();
		await expect.element(button).toHaveTextContent('Copy link');
		await button.click();

		expect(writeText).toHaveBeenCalledWith(test_url);
		await expect.element(button).toHaveTextContent('Copied!');
		expect(page.getByRole('textbox', { name: 'Shareable link' }).query()).toBeNull();

		await expect.element(button).toHaveTextContent('Copy link');
	});

	it('shows a focused, selectable URL input when clipboard access fails', async () => {
		const writeText = vi.fn().mockRejectedValue(new Error('Permission denied'));
		Object.defineProperty(navigator, 'clipboard', {
			value: { writeText },
			configurable: true
		});

		await render(CopyLinkButton, { url: test_url });

		const button = page.getByRole('button', { name: 'Copy link' });
		await button.click();

		expect(writeText).toHaveBeenCalledWith(test_url);
		await expect.element(button).toHaveTextContent('Copy link');

		const fallback = page.getByRole('textbox', { name: 'Shareable link' });
		await expect.element(fallback).toBeVisible();
		await expect.element(fallback).toHaveValue(test_url);
		await expect.element(fallback).toHaveFocus();

		const input = fallback.element() as HTMLInputElement;
		expect(input.readOnly).toBe(true);
		expect(input.selectionStart).toBe(0);
		expect(input.selectionEnd).toBe(test_url.length);
	});
});
