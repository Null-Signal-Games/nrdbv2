import { describe, expect, it, vi } from 'vitest';
import { NRDB_CACHE_COOKIE } from '$lib/constants';
import { draftFromDeck } from '$lib/decks';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { privateDeck as deck } from '../../../../../stories/decklist.fixture';
import { actions, load } from './+page.server';
import type { PageServerLoad, RequestEvent } from './$types';

vi.mock('$lib/server/builder_catalog', () => ({ fetchBuilderCatalog: vi.fn() }));

const response = (data: unknown, status = 200) =>
	new Response(JSON.stringify({ data }), { status });

const event = (fetcher: typeof fetch, body?: FormData) =>
	({
		fetch: fetcher,
		cookies: {
			get: (name: string) => (name === NRDB_CACHE_COOKIE ? '1' : undefined)
		},
		locals: { auth: async () => ({ accessToken: 'test-token' }) },
		params: { id: deck.id },
		request: new Request('http://localhost/', { method: 'POST', body })
	}) as unknown as Parameters<PageServerLoad>[0] & RequestEvent;

const draft_form = (draft: unknown) => {
	const form = new FormData();
	form.set('draft', JSON.stringify(draft));
	return form;
};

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

	it('saves the posted draft and returns to the deck', async () => {
		const fetcher = vi.fn().mockResolvedValueOnce(response(deck));
		const draft = { ...draftFromDeck(deck), name: 'Renamed' };

		await expect(actions.save(event(fetcher, draft_form(draft)))).rejects.toMatchObject({
			status: 303,
			location: `/decks/${deck.id}`
		});

		const [url, init] = fetcher.mock.calls[0];
		expect(new URL(url).pathname).toBe(`/api/v3/private/decks/${deck.id}`);
		expect(init.method).toBe('PATCH');
		const { attributes } = JSON.parse(init.body).data;
		expect(attributes.name).toBe('Renamed');
		expect(attributes.card_slots).toEqual(deck.attributes.card_slots);
	});

	it('refuses a draft it cannot read without calling the API', async () => {
		const fetcher = vi.fn();
		const form = new FormData();
		form.set('draft', '{');
		expect(await actions.save(event(fetcher, form))).toMatchObject({ status: 400 });
		expect(fetcher).not.toHaveBeenCalled();
	});

	it('reports the status when the API refuses the save', async () => {
		const fetcher = vi.fn().mockResolvedValueOnce(response(null, 422));
		expect(await actions.save(event(fetcher, draft_form(draftFromDeck(deck))))).toMatchObject({
			status: 422
		});
	});
});
