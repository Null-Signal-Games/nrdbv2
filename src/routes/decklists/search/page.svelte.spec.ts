import { page as browserPage, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { SvelteURL } from 'svelte/reactivity';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { SURE_GAMBLE } from '$lib/test/cards.fixture';
import { NRDB_API_URL } from '$lib/constants';
import { db_ready } from '$lib/store';
import type { Card } from '$lib/types';
import { decklist, cards as decklistCards } from '$lib/test/decklist.fixture';
import SearchPage from './+page.svelte';

const { mockUrl, getCardsByIdsMock } = vi.hoisted(() => ({
	mockUrl: { current: null as SvelteURL | null },
	getCardsByIdsMock: vi.fn()
}));

vi.mock('$app/state', () => ({
	page: {
		get url() {
			return mockUrl.current!;
		}
	}
}));

vi.mock('$lib/db/cards', () => ({
	getCardsByIds: getCardsByIdsMock
}));

const jsonResponse = (body: unknown, status = 200) =>
	new Response(JSON.stringify(body), {
		status,
		headers: { 'content-type': 'application/json' }
	});

describe('/decklists/search', () => {
	let fetchMock: ReturnType<typeof vi.fn>;

	beforeEach(() => {
		mockUrl.current = new SvelteURL('http://localhost/decklists/search');
		getCardsByIdsMock.mockReset();
		getCardsByIdsMock.mockImplementation(async (ids: readonly string[]) =>
			[SURE_GAMBLE, ...decklistCards].filter((card) => ids.includes(card.id))
		);
		db_ready.set(true);

		fetchMock = vi.fn().mockResolvedValue(jsonResponse({ data: [decklist] }));
		vi.stubGlobal('fetch', fetchMock);
	});

	afterEach(() => {
		vi.unstubAllGlobals();
	});

	it('does not search automatically when opened without query parameters', async () => {
		await render(SearchPage);

		expect(fetchMock).not.toHaveBeenCalled();
	});

	it('prefills the card filter and runs the search from ?cards[]=<id>', async () => {
		mockUrl.current!.search = '?cards[]=sure_gamble';

		await render(SearchPage);

		await expect.element(browserPage.getByText('Sure Gamble')).toBeVisible();
		await expect.element(browserPage.getByText(decklist.attributes.name)).toBeVisible();

		expect(fetchMock).toHaveBeenCalledTimes(1);
		const request = String(fetchMock.mock.calls[0][0]);
		expect(request).toMatch(`${NRDB_API_URL}/decklists?`);
		expect(new URL(request).searchParams.get('filter[card_id]')).toBe('sure_gamble');
	});

	it('includes the prefilled card when submitting the search form', async () => {
		mockUrl.current!.search = '?cards[]=sure_gamble';

		await render(SearchPage);

		await expect.element(browserPage.getByText('Sure Gamble')).toBeVisible();
		await expect.element(browserPage.getByText(decklist.attributes.name)).toBeVisible();

		await userEvent.click(browserPage.getByRole('button', { name: 'Search' }));

		await vi.waitFor(() => expect(fetchMock).toHaveBeenCalledTimes(2));
		const requestUrl = new URL(String(fetchMock.mock.calls[1][0]));
		expect(requestUrl.searchParams.get('filter[card_id]')).toBe('sure_gamble');
	});

	it('shows the card id until getCardsByIds resolves its title', async () => {
		const pending = Promise.withResolvers<Card[]>();
		getCardsByIdsMock.mockReturnValueOnce(pending.promise);
		mockUrl.current!.search = '?cards[]=sure_gamble';

		await render(SearchPage);

		await expect.element(browserPage.getByText('sure_gamble')).toBeVisible();

		pending.resolve([SURE_GAMBLE]);
		await expect.element(browserPage.getByText('Sure Gamble')).toBeVisible();
	});
});
