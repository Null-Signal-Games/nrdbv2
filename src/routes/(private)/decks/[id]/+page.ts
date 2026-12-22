import { error } from '@sveltejs/kit';
import { loadDeckCards } from '$lib/db/deck_cards';
import type { PageLoad } from './$types';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data }) => {
	if (data.cards && data.sets) return { ...data, cards: data.cards, sets: data.sets };

	const local = await loadDeckCards(Object.keys(data.deck.attributes.card_slots));
	if (!local) error(503, m.the_card_database_is_still_loading());

	return { ...data, ...local };
};
