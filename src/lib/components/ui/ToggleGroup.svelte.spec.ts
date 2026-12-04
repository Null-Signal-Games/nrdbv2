import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it, vi } from 'vitest';
import ToggleGroup from './ToggleGroup.svelte';

const options = [
	{ value: 'grid', label: 'Grid' },
	{ value: 'table', label: 'Table' }
];

describe('ToggleGroup', () => {
	it('renders selected state, and calls `onselect with the clicked/pressed option', async () => {
		const onselect = vi.fn();
		await render(ToggleGroup, {
			options,
			label: 'Search results',
			selected: 'grid',
			onselect
		});

		const grid = page.getByRole('button', { name: 'Grid' });
		const table = page.getByRole('button', { name: 'Table' });
		await expect.element(grid).toHaveAttribute('aria-pressed', 'true');
		await expect.element(grid).toHaveAttribute('data-id', 'toggle-grid');
		await expect.element(table).toHaveAttribute('aria-pressed', 'false');
		await expect.element(table).toHaveAttribute('data-id', 'toggle-table');

		await userEvent.click(table);
		expect(onselect).toHaveBeenCalledWith('table');
	});

	it('passes the updated selection, and toggled option in multiple mode', async () => {
		const ontoggle = vi.fn();
		await render(ToggleGroup, {
			options,
			label: 'Search filters',
			multiple: true,
			selection: ['grid'],
			ontoggle
		});

		await userEvent.click(page.getByRole('button', { name: 'Table' }));
		expect(ontoggle).toHaveBeenCalledWith(['grid', 'table'], 'table');
	});
});
