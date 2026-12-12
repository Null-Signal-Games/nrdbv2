import { error } from '@sveltejs/kit';
import { NRDB_API_URL } from '$lib/constants';
import { fetch_card_sets } from '$lib/server/card_sets';
import { cache_guard } from '$lib/server/guard';
import { fetchDeck } from '$lib/server/decks';
import type { PageServerLoad } from './$types';
import type { Card, CollectionResponse, Decklist } from '$lib/types';
import { m } from '$lib/paraglide/messages.js';

export const load: PageServerLoad = async (event) => {
	const deck = await fetchDeck(event, event.params.id);

	const deck_cards = await cache_guard(event.cookies, () => fetch_deck_cards(event.fetch, deck));

	return { deck, ...deck_cards };
};

const fetch_deck_cards = async (fetcher: typeof fetch, deck: Decklist) => {
	const cards_url = new URL(`${NRDB_API_URL}/cards`);
	cards_url.searchParams.set('filter[id]', Object.keys(deck.attributes.card_slots).join(','));
	cards_url.searchParams.set('page[size]', '1000');

	const cards_response = await fetcher(cards_url);
	if (!cards_response.ok) {
		console.error(`Cards request for saved deck failed with status ${cards_response.status}`);
		error(502, m.the_cards_in_your_deck_could_not_be_loaded());
	}

	const { data: cards }: CollectionResponse<Card> = await cards_response.json();

	return { cards, sets: await fetch_card_sets(fetcher, cards) };
};
