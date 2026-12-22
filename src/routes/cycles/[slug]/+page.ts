import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import { m } from '$lib/paraglide/messages.js';
import type { PageLoad } from './$types';
import type { UnifiedCardRow, CardCycleRow } from '$lib/types';
import { adaptCard, adaptCardCycle } from '$lib/db/adapter';

export const ssr = false;

export const load: PageLoad = async ({ data, params }) => {
	if (data.cycle && data.cards) {
		return {
			...data,
			cycle: data.cycle,
			cards: data.cards
		};
	}

	const [cycle, cards] = await Promise.all([
		sql<CardCycleRow>`
			SELECT
				cc.*,
				(
					SELECT json_group_array(id)
					FROM card_sets
					WHERE card_cycle_id = cc.id
				) as card_set_ids,
				(
					SELECT id
					FROM unified_printings
					WHERE card_cycle_id = cc.id
					ORDER BY id ASC
					LIMIT 1
				) as first_printing_id
			FROM card_cycles cc
			WHERE cc.id = ${params.slug}
		`,
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE card_cycle_ids LIKE '%' || '"' || ${params.slug} || '"' || '%'`
	]);

	if (!cycle.length) {
		throw error(404, m.cycle_not_found());
	}

	return {
		...data,
		cycle: adaptCardCycle(cycle[0]),
		cards: cards.map(adaptCard)
	};
};
