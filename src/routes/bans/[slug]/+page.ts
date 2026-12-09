import { create_restriction_list, load_restriction_cards } from '$lib/restrictions';
import type { PageLoad } from './$types';

export const ssr = false;

export const load: PageLoad = ({ data, fetch }) => ({
	restriction: data.restriction.then(async (raw) => {
		const restriction = create_restriction_list(raw);
		const cards_by_id = await load_restriction_cards([restriction], fetch);

		return {
			restriction,
			cards_by_id
		};
	})
});
