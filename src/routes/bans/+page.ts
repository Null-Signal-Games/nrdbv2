import { create_restriction_lists, load_restriction_cards } from '$lib/restrictions';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = ({ data, fetch }) => ({
	restrictions: data.restrictions.then(async (raw) => {
		const restrictions = create_restriction_lists(raw);
		const cards_by_id = await load_restriction_cards(restrictions, fetch);

		return {
			restrictions,
			cards_by_id
		};
	})
});
