import { resolveBuilderCatalog } from '$lib/db/builder_catalog';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = ({ data }) =>
	resolveBuilderCatalog(data, data.deck.attributes.identity_card_id);
