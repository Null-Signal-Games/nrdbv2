import { describe, expect, it, vi } from 'vitest';
import { NRDB_CACHE_COOKIE } from '$lib/constants';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { privateDeck as deck } from '../../../../../stories/decklist.fixture';
import { load } from './+page.server';
import type { PageServerLoad } from './$types';

vi.mock('$lib/server/builder_catalog', () => ({ fetchBuilderCatalog: vi.fn() }));

const response = (data: unknown, status = 200) =>
	new Response(JSON.stringify({ data }), { status });

const event = (fetcher: typeof fetch) =>
	({
		fetch: fetcher,
		cookies: {
			get: (name: string) => (name === NRDB_CACHE_COOKIE ? '1' : undefined)
		},
		locals: { auth: async () => ({ accessToken: 'test-token' }) },
		params: { id: deck.id }
	}) as unknown as Parameters<PageServerLoad>[0];

describe('edit deck', () => {
	it('loads the deck and leaves the cards to the local database when it is cached', async () => {
		const fetcher = vi.fn().mockResolvedValueOnce(response(deck));
		expect(await load(event(fetcher))).toEqual({ deck });
		expect(fetcher).toHaveBeenCalledOnce();
	});

	it('loads the deck and the builder catalog when nothing is cached', async () => {
		const catalog = { factions: [], cards: [], side_cards: [], active_card_pool_ids: {} };
		vi.mocked(fetchBuilderCatalog).mockResolvedValueOnce(catalog);
		const fetcher = vi.fn().mockResolvedValueOnce(response(deck));
		const uncached = event(fetcher);
		vi.spyOn(uncached.cookies, 'get').mockReturnValue(undefined);

		expect(await load(uncached)).toEqual({ deck, ...catalog });
		expect(fetchBuilderCatalog).toHaveBeenCalledWith(fetcher, deck.attributes.identity_card_id);
	});

	it('passes through a 404 from the API', async () => {
		const fetcher = vi.fn().mockResolvedValue(new Response('', { status: 404 }));
		await expect(load(event(fetcher))).rejects.toMatchObject({ status: 404 });
	});
});
