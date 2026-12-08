import { describe, expect, it, vi } from 'vitest';
import { NRDB_API_URL, NRDB_CACHE_COOKIE } from '$lib/constants';
import type { Card, Decklist } from '$lib/types';
import { cards, decklist, secondDecklist } from '../stories/decklist.fixture';
import type { PageServerLoad } from './$types';
import { load } from './+page.server';

interface HomePageData {
	decklist_of_the_week: Promise<{
		identity: Card;
		decklist: Decklist;
		cards: Card[];
	}>;
	decklists: Promise<Array<{ decklist: Decklist; cards?: Card[] }>>;
}

const jsonResponse = (data: unknown): Response =>
	new Response(JSON.stringify({ data }), {
		headers: { 'content-type': 'application/json' }
	});

const latestDecklists = [decklist, secondDecklist];
const latestCardsUrl = new URL(`${NRDB_API_URL}/cards`);
latestCardsUrl.searchParams.set(
	'filter[decklist_id]',
	latestDecklists.map(({ id }) => id).join(',')
);
latestCardsUrl.searchParams.set('page[size]', '1000');

const firstDecklistCardsUrl = new URL(`${NRDB_API_URL}/cards`);
firstDecklistCardsUrl.searchParams.set('filter[decklist_id]', decklist.id);
firstDecklistCardsUrl.searchParams.set('page[size]', '1000');

async function loadHomePage(hasLocalDatabase: boolean, cardsResponse?: Response) {
	const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
		const url = String(input);

		if (url === `${NRDB_API_URL}/decklists?page[size]=10`) {
			return jsonResponse(latestDecklists);
		}
		if (url === String(firstDecklistCardsUrl) || url === String(latestCardsUrl)) {
			return cardsResponse ?? jsonResponse(cards);
		}

		throw new Error(`Unexpected request: ${url}`);
	});
	const getCookie = vi.fn((name: string) =>
		name === NRDB_CACHE_COOKIE && hasLocalDatabase ? '1' : undefined
	);
	const event = {
		fetch: fetchMock,
		cookies: { get: getCookie }
	} as unknown as Parameters<PageServerLoad>[0];

	const result = (await load(event)) as HomePageData;
	return { result, fetchMock };
}

describe('home page decklist tiles', () => {
	it('trusts the local database when its cache cookie is set', async () => {
		const { result, fetchMock } = await loadHomePage(true);
		const [decklist_of_the_week, decklist_tiles] = await Promise.all([
			result.decklist_of_the_week,
			result.decklists
		]);

		expect(decklist_of_the_week).toEqual({ identity: cards[0], decklist, cards });
		expect(decklist_tiles).toEqual([{ decklist }, { decklist: secondDecklist }]);
		expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
			`${NRDB_API_URL}/decklists?page[size]=10`,
			String(firstDecklistCardsUrl)
		]);
	});

	it('hydrates cards from the API when no local database is known', async () => {
		const { result, fetchMock } = await loadHomePage(false);
		const [decklist_of_the_week, decklist_tiles] = await Promise.all([
			result.decklist_of_the_week,
			result.decklists
		]);

		expect(decklist_of_the_week).toEqual({ identity: cards[0], decklist, cards });
		expect(decklist_tiles).toEqual([
			{ decklist, cards },
			{ decklist: secondDecklist, cards: cards.slice(0, 2) }
		]);
		expect(fetchMock.mock.calls.map(([input]) => String(input))).toEqual([
			`${NRDB_API_URL}/decklists?page[size]=10`,
			String(latestCardsUrl)
		]);
	});

	it('falls back to local database for tiles when the shared cold cards fetch fails', async () => {
		const consoleErrorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});

		try {
			const { result, fetchMock } = await loadHomePage(
				false,
				new Response('Internal Server Error', { status: 500 })
			);
			const [, decklist_tiles] = await Promise.all([
				expect(result.decklist_of_the_week).rejects.toThrow(
					'Cards request failed with status 500'
				),
				result.decklists
			]);

			expect(decklist_tiles).toEqual([{ decklist }, { decklist: secondDecklist }]);
			expect(fetchMock).toHaveBeenCalledTimes(2);
		} finally {
			consoleErrorSpy.mockRestore();
		}
	});
});
