import { FACTIONS_BY_SIDE, NRDB_API_URL } from '$lib/constants';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';
import type {
	Card,
	CollectionResponse,
	Decklist,
	Faction,
	FactionIds,
	SingleResponse
} from '$lib/types';
import { cache_guard } from '$lib/server/guard';
import { m } from '$lib/paraglide/messages.js';

export const load: PageServerLoad = async ({ params, cookies, fetch }) => {
	const cold_data = await cache_guard(cookies, async () => {
		const [faction, cards] = await Promise.all([
			fetch(`${NRDB_API_URL}/factions/${params.slug}`)
				.then((response) => response.json() as Promise<SingleResponse<Faction>>)
				.then((response) => response.data),
			fetch(`${NRDB_API_URL}/cards?filter[faction_id]=${params.slug}&page[size]=1000`)
				.then((response) => response.json() as Promise<CollectionResponse<Card>>)
				.then((response) => response.data)
		]);

		if (!faction) {
			throw error(404, m.faction_not_found());
		}

		return { faction, cards };
	});

	// card_type_id should be a util func
	const card_type_id = FACTIONS_BY_SIDE.corp.includes(params.slug as FactionIds)
		? 'corp_identity'
		: 'runner_identity';

	return {
		...(cold_data ?? {}),
		// https://svelte.dev/docs/kit/load#Streaming-with-promises
		// eslint-disable-next-line no-async-promise-executor
		decklists: new Promise(async (resolve, reject) => {
			try {
				const identities = await fetch(
					`${NRDB_API_URL}/cards?filter[faction_id]=${params.slug}&filter[card_type_id]=${card_type_id}&page[size]=50`
				)
					.then((response) => response.json() as Promise<CollectionResponse<Card>>)
					.then((response) => response.data);

				const decklist_array: {
					identity: Card['id'];
					decklists: Decklist[];
				}[] = [];

				await Promise.all(
					identities.map(async (identity: Card) => {
						const decklists = await fetch(
							`${NRDB_API_URL}/decklists?filter[identity_card_id]=${identity.id}&page[size]=5`
						)
							.then(
								(response) =>
									response.json() as Promise<CollectionResponse<Decklist>>
							)
							.then((response) => response.data);

						decklist_array.push({
							identity: identity.id,
							decklists
						});
					})
				);
				resolve(decklist_array);
			} catch (error) {
				reject(error);
			}
		})
	};
};
