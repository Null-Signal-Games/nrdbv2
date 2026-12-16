import { error } from '@sveltejs/kit';
import { NRDB_API_URL } from '$lib/constants';
import { apiParams, readSearch } from '$lib/decklist_search';
import type { CollectionResponse, Decklist } from '$lib/types';
import { m } from '$lib/paraglide/messages.js';
import type { PageLoad } from './$types';

export const load: PageLoad = async ({ fetch, url }) => {
	const search = readSearch(url.searchParams);

	const response = await fetch(`${NRDB_API_URL}/decklists?${apiParams(search, null)}`);

	if (!response.ok) error(response.status, m.netrunnerdb_returned({ status: response.status }));

	const decklists = (await response.json()) as CollectionResponse<Decklist>;

	return {
		search,
		decklists: decklists.data,
		total: decklists.meta.stats.total.count
	};
};
