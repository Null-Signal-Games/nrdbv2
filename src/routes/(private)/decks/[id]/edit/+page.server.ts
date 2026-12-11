import { cache_guard } from '$lib/server/guard';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { fetchDeck } from '$lib/server/decks';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const deck = await fetchDeck(event, event.params.id);

	const catalog = await cache_guard(event.cookies, () =>
		fetchBuilderCatalog(event.fetch, deck.attributes.identity_card_id)
	);

	return { deck, ...(catalog ?? {}) };
};
