import { loadBuilderCatalog } from '$lib/builder_catalog';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = async ({ data, url }) => {
	if (data.factions && data.cards && data.side_cards && data.active_card_pool_ids) {
		return {
			...data,
			factions: data.factions,
			cards: data.cards,
			side_cards: data.side_cards,
			active_card_pool_ids: data.active_card_pool_ids
		};
	}

	const catalog = await loadBuilderCatalog(url.searchParams.get('identity'));

	return { ...data, ...catalog };
};
