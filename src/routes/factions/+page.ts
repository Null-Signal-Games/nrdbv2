import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import { m } from '$lib/paraglide/messages.js';
import type { PageLoad } from './$types';
import type { FactionRow } from '$lib/types';
import { adaptFaction } from '$lib/db/adapter';

export const ssr = false;

export const load: PageLoad = async ({ data }) => {
	if (data.factions) {
		return {
			...data,
			factions: data.factions
		};
	}

	const factions = await sql<FactionRow>`SELECT * FROM factions`;

	if (!factions.length) {
		throw error(404, m.factions_not_found());
	}

	return {
		...data,
		factions: factions.map(adaptFaction)
	};
};
