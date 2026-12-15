import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it, vi } from 'vitest';
import ToggleGroup from './ToggleGroup.svelte';

const options = [
	{ value: 'grid', label: 'Grid' },
	{ value: 'table', label: 'Table' },
	{ value: 'list', label: 'List' }
];

describe('ToggleGroup', () => {
	it('renders a radio group, and calls `onselect` with the clicked option', async () => {
		const onselect = vi.fn();
		await render(ToggleGroup, {
			options,
			label: 'Search results',
			selected: 'grid',
			onselect
		});

		await expect
			.element(page.getByRole('radiogroup', { name: 'Search results' }))
			.toBeVisible();
		const grid = page.getByRole('radio', { name: 'Grid' });
		const table = page.getByRole('radio', { name: 'Table' });
		await expect.element(grid).toHaveAttribute('aria-checked', 'true');
		await expect.element(grid).toHaveAttribute('data-id', 'toggle-grid');
		await expect.element(table).toHaveAttribute('aria-checked', 'false');
		await expect.element(table).toHaveAttribute('data-id', 'toggle-table');

		await userEvent.click(table);
		expect(onselect).toHaveBeenCalledExactlyOnceWith('table');
	});

	it('moves focus with arrow keys and selects only on Enter or Space', async () => {
		const onselect = vi.fn();
		await render(ToggleGroup, {
			options,
			label: 'Search results',
			selected: 'grid',
			onselect
		});

		const grid = page.getByRole('radio', { name: 'Grid' });
		const table = page.getByRole('radio', { name: 'Table' });
		const list = page.getByRole('radio', { name: 'List' });

		await userEvent.click(grid);
		onselect.mockClear();

		await userEvent.keyboard('{ArrowRight}');
		await expect.element(table).toHaveFocus();
		await userEvent.keyboard('{ArrowDown}');
		await expect.element(list).toHaveFocus();
		expect(onselect).not.toHaveBeenCalled();

		await userEvent.keyboard('{Enter}');
		expect(onselect).toHaveBeenCalledExactlyOnceWith('list');

		await userEvent.keyboard('{ArrowUp}');
		await expect.element(table).toHaveFocus();
		await userEvent.keyboard(' ');
		expect(onselect).toHaveBeenLastCalledWith('table');

		await userEvent.keyboard('{ArrowLeft}');
		await expect.element(grid).toHaveFocus();
	});

	it('keeps one tab stop for the group', async () => {
		await render(ToggleGroup, {
			options,
			label: 'Search results',
			selected: 'table',
			onselect: vi.fn()
		});

		const tab_stops = page
			.getByRole('radio')
			.elements()
			.filter((radio) => radio.getAttribute('tabindex') === '0');
		expect(tab_stops).toHaveLength(1);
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

		await expect
			.element(page.getByRole('button', { name: 'Grid' }))
			.toHaveAttribute('aria-pressed', 'true');
		await userEvent.click(page.getByRole('button', { name: 'Table' }));
		expect(ontoggle).toHaveBeenCalledWith(['grid', 'table'], 'table');

		await userEvent.click(page.getByRole('button', { name: 'Grid' }));
		expect(ontoggle).toHaveBeenLastCalledWith([], 'grid');
	});

	it('disables every option when the group is disabled', async () => {
		await render(ToggleGroup, {
			options,
			label: 'Search filters',
			multiple: true,
			selection: [],
			ontoggle: vi.fn(),
			disabled: true
		});

		for (const { label } of options) {
			await expect.element(page.getByRole('button', { name: label })).toBeDisabled();
		}
	});
});
