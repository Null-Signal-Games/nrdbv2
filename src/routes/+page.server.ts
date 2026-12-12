import { NRDB_API_URL } from '$lib/constants';
import { cache_guard } from '$lib/server/guard';
import type { PageServerLoad } from './$types';
import type { Card, CollectionResponse, Decklist } from '$lib/types';
import { m } from '$lib/paraglide/messages.js';

const cards_for_decklist = (decklist: Decklist, cards_by_id: Map<string, Card>): Card[] =>
	Object.keys(decklist.attributes.card_slots)
		.map((id) => cards_by_id.get(id))
		.filter((card): card is Card => card !== undefined);

export const load: PageServerLoad = async ({ cookies, fetch }) => {
	const fetch_cards = async (decklist_ids: string[]): Promise<Card[]> => {
		const url = new URL(`${NRDB_API_URL}/cards`);
		url.searchParams.set('filter[decklist_id]', decklist_ids.join(','));
		url.searchParams.set('page[size]', '1000');

		const response = await fetch(url);
		if (!response.ok) {
			throw new Error(`Cards request failed with status ${response.status}`);
		}

		const json: CollectionResponse<Card> = await response.json();
		return json.data ?? [];
	};

	const decklists_promise = fetch(`${NRDB_API_URL}/decklists?page[size]=10`)
		.then((response) => {
			if (!response.ok) {
				throw new Error(`Decklists request failed with status ${response.status}`);
			}
			return response.json() as Promise<CollectionResponse<Decklist>>;
		})
		.then((json) => json.data ?? []);

	let cold_cards_promise: Promise<Map<string, Card> | undefined> | undefined;
	const get_cold_cards = (decklists: Decklist[]) =>
		(cold_cards_promise ??= cache_guard(cookies, async () => {
			const cards = await fetch_cards(decklists.map((decklist) => decklist.id));
			return new Map(cards.map((card) => [card.id, card]));
		}));

	return {
		// https://svelte.dev/docs/kit/load#Streaming-with-promises
		decklist_of_the_week: (async () => {
			const decklists = await decklists_promise;
			const first_decklist = decklists[0];
			if (!first_decklist) throw new Error(m.no_decklists_found());

			const cards_by_id = await get_cold_cards(decklists);
			const cards = cards_by_id
				? cards_for_decklist(first_decklist, cards_by_id)
				: await fetch_cards([first_decklist.id]);
			const identity = cards.find(
				(card) => card.id === first_decklist.attributes.identity_card_id
			);

			if (!identity) throw new Error(m.incomplete_decklist_of_the_week_data());

			return { identity, decklist: first_decklist, cards };
		})(),
		// https://svelte.dev/docs/kit/load#Streaming-with-promises
		decklists: (async () => {
			const decklists = await decklists_promise;
			if (decklists.length === 0) return [];

			try {
				const cards_by_id = await get_cold_cards(decklists);
				if (!cards_by_id) return decklists.map((decklist) => ({ decklist }));

				return decklists.map((decklist) => ({
					decklist,
					cards: cards_for_decklist(decklist, cards_by_id)
				}));
			} catch (error) {
				console.error(
					'Failed to load cards for decklist tiles; falling back to the local database:',
					error
				);
				return decklists.map((decklist) => ({ decklist }));
			}
		})()
	};
};
