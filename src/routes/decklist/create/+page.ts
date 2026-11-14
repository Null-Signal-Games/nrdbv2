import { loadBuilderCatalog } from '$lib/builder_catalog';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = async ({ data, url }) => {
	const catalog = await loadBuilderCatalog(url.searchParams.get('identity'));

	return { ...data, ...catalog };
};
