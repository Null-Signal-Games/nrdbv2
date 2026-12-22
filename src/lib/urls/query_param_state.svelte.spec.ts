import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const { afterNavigate, replaceState, page } = vi.hoisted(() => ({
	afterNavigate: vi.fn(),
	replaceState: vi.fn(),
	page: { url: new URL('http://localhost/'), state: {} }
}));

vi.mock('$app/navigation', () => ({ afterNavigate, replaceState }));
vi.mock('$app/state', () => ({ page }));

import { queryParamState } from './query_param_state.svelte';

const OPTIONS = [{ value: 'build' }, { value: 'notes' }] as const;
const initial_url = location.href;

const set_url = (path: string) => {
	history.replaceState(null, '', path);
	page.url = new URL(location.href);
};

const replaced_params = () => (replaceState.mock.lastCall?.[0] as URL | undefined)?.searchParams;

describe('queryParamState', () => {
	beforeEach(() => {
		vi.clearAllMocks();
		set_url('/decklist/create');
	});

	afterEach(() => history.replaceState(null, '', initial_url));

	it('reads the initial value and falls back to the first option', () => {
		expect(queryParamState(OPTIONS).value).toBe('build');

		set_url('/decklist/create?tab=bogus');
		expect(queryParamState(OPTIONS).value).toBe('build');

		set_url('/decklist/create?tab=notes');
		expect(queryParamState(OPTIONS).value).toBe('notes');
	});

	it('updates the URL when changing value, skips no-ops, and respects parameter name', () => {
		const view = queryParamState([{ value: 'grid' }, { value: 'table' }] as const, 'view');

		view.value = 'grid';
		expect(replaceState).not.toHaveBeenCalled();

		view.value = 'table';
		expect(view.value).toBe('table');
		expect(replaced_params()?.get('view')).toBe('table');

		set_url('/decklist/create?view=table');
		view.value = 'grid';
		expect(replaced_params()?.has('view')).toBe(false);
	});

	it('re-reads and normalizes the URL after navigation', async () => {
		const tab = queryParamState(OPTIONS);
		const on_navigate = afterNavigate.mock.lastCall?.[0];

		set_url('/decklist/create?tab=notes');
		await on_navigate({ complete: Promise.resolve() });
		expect(tab.value).toBe('notes');
		expect(replaceState).not.toHaveBeenCalled();

		set_url('/decklist/create?tab=bogus');
		await on_navigate({ complete: Promise.resolve() });
		expect(tab.value).toBe('build');
		expect(replaced_params()?.has('tab')).toBe(false);
	});
});
