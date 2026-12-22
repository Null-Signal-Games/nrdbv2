import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { CardSetRow, CardCycleRow } from '$lib/types';
import { adaptCardCycle, adaptCardSet } from '$lib/db/adapter';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data }) => {
	if (data.sets && data.cycles) {
		return {
			...data,
			sets: data.sets,
			cycles: data.cycles
		};
	}

	const [sets, cycles] = await Promise.all([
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
			ORDER BY cs.position
		`,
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
			ORDER BY cc.position
		`
	]);

	if (!sets.length) {
		throw error(404, m.sets_not_found());
	}

	return {
		...data,
		sets: sets.map(adaptCardSet),
		cycles: cycles.map(adaptCardCycle)
	};
};
