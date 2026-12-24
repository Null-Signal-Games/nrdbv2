import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { UnifiedCardRow, CardSetRow } from '$lib/types';
import { adaptCard, adaptCardSet } from '$lib/db/adapter';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ params, data }) => {
	if (data.set && data.cards) {
		return {
			...data,
			set: data.set,
			cards: data.cards
		};
	}

	const [set, cards] = await Promise.all([
		sql<CardSetRow>`
			SELECT
				cs.*,
				(
					SELECT id
					FROM unified_printings
					WHERE card_set_id = cs.id
					ORDER BY id ASC
					LIMIT 1
				) as first_printing_id
			FROM card_sets cs
			WHERE cs.id = ${params.slug}
			LIMIT 1
		`,
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE card_set_ids LIKE '%' || '"' || ${params.slug} || '"' || '%'`
	]);

	if (!set.length) {
		throw error(404, m.set_not_found());
	}

	return {
		...data,
		set: adaptCardSet(set[0]),
		cards: cards.map(adaptCard)
	};
};
