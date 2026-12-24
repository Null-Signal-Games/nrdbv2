import { NRDB_API_URL } from '$lib/constants';
import { isDeckFormat, type ActiveCardPoolIds } from '$lib/model/deck_formats';
import type { Card, CollectionResponse, Faction, Format } from '$lib/types';

const IDENTITY_TYPES = ['corp_identity', 'runner_identity'] as const;

const SIDE_PAGE_SIZE = 1500;

export const fetchBuilderCatalog = async (fetcher: typeof fetch, identity_id: string | null) => {
	const [factions, formats, ...identityPages] = await Promise.all([
		fetcher(`${NRDB_API_URL}/factions?page[size]=50`)
			.then((response) => response.json() as Promise<CollectionResponse<Faction>>)
			.then((response) => response.data),
		fetcher(`${NRDB_API_URL}/formats?page[size]=50`)
			.then((response) => response.json() as Promise<CollectionResponse<Format>>)
			.then((response) => response.data),
		...IDENTITY_TYPES.map((card_type_id) =>
			fetcher(`${NRDB_API_URL}/cards?filter[card_type_id]=${card_type_id}&page[size]=250`)
				.then((response) => response.json() as Promise<CollectionResponse<Card>>)
				.then((response) => response.data)
		)
	]);

	const active_card_pool_ids: ActiveCardPoolIds = {};
	for (const format of formats) {
		if (!isDeckFormat(format.id)) continue;

		active_card_pool_ids[format.id] = format.attributes.active_card_pool_id;
	}

	const cards = identityPages.flat();
	const identity = identity_id ? cards.find((card) => card.id === identity_id) : undefined;

	const side_cards = identity
		? await fetcher(
				`${NRDB_API_URL}/cards?filter[side_id]=${identity.attributes.side_id}&page[size]=${SIDE_PAGE_SIZE}`
			)
				.then((response) => response.json() as Promise<CollectionResponse<Card>>)
				.then((response) => response.data)
		: [];

	return { factions, cards, side_cards, active_card_pool_ids };
};
