import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { CardCycleRow } from '$lib/types';
import { adaptCardCycle } from '$lib/db/adapter';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data }) => {
	if (data.cycles) {
		return {
			...data,
			cycles: data.cycles
		};
	}

	const cycles = await sql<CardCycleRow>`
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
	`;

	if (!cycles.length) {
		throw error(404, m.cycles_not_found());
	}

	return {
		...data,
		cycles: cycles.map(adaptCardCycle)
	};
};
