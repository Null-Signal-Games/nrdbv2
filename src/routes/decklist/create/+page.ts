import { resolveBuilderCatalog } from '$lib/db/builder_catalog';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = ({ data, url }) =>
	resolveBuilderCatalog(data, url.searchParams.get('identity'));
