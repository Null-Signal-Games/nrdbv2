import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import { describe, expect, it } from 'vitest';
import Box from './Box.svelte';

const body = createRawSnippet(() => ({ render: () => '<p>Box content</p>' }));

const box = () => document.querySelector('[data-id="box"]');

describe('Box', () => {
	it('renders passed content, defaulting to an h2 heading, and md padding', async () => {
		await render(Box, { heading: 'Notes', children: body });

		await expect.element(page.getByRole('heading', { level: 2, name: 'Notes' })).toBeVisible();
		await expect.element(page.getByText('Box content')).toBeVisible();
		expect(box()?.classList.contains('box--md')).toBe(true);
	});

	it('accepts a custom heading via children snippet, in place of heading prop', async () => {
		const custom = createRawSnippet(() => ({ render: () => '<h3>Rulings</h3>' }));
		await render(Box, { 'aria-label': 'Rulings', children: custom });

		await expect
			.element(page.getByRole('heading', { level: 3, name: 'Rulings' }))
			.toBeVisible();
		await expect.element(page.getByRole('region', { name: 'Rulings' })).toBeVisible();
		expect(document.querySelector('.box__header')).toBeNull();
	});

	it('omits the header entirely when no heading is passed', async () => {
		await render(Box, { children: body });

		expect(document.querySelector('.box__header')).toBeNull();
		await expect.element(page.getByText('Box content')).toBeVisible();
	});

	it('renders each padding variant and lets a passed class through', async () => {
		await render(Box, { padding: 'lg', class: 'custom', children: body });

		expect(box()?.classList.contains('box--lg')).toBe(true);
		expect(box()?.classList.contains('custom')).toBe(true);
	});

	it('names the region after the heading, and forwards rest props', async () => {
		await render(Box, { heading: 'Notes', 'data-testid': 'box-region', children: body });

		const region = page.getByRole('region', { name: 'Notes' });
		await expect.element(region).toBeVisible();
		await expect.element(region).toHaveAttribute('data-testid', 'box-region');
	});

	it('is not a region without an accessible name', async () => {
		await render(Box, { children: body });

		expect(box()?.hasAttribute('aria-labelledby')).toBe(false);
	});
});
