import { sql } from '$lib/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { FactionRow } from '$lib/types';
import { adaptFaction } from '$lib/adapter';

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
		throw error(404, `Factions not found`);
	}

	return {
		...data,
		factions: factions.map(adaptFaction)
	};
};
