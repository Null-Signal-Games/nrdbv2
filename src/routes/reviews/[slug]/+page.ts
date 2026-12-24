import { adaptCard } from '$lib/db/adapter';
import { sql } from '$lib/db/sqlite';
import type { UnifiedCardRow } from '$lib/types';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data, params }) => {
	if (data.card) {
		return {
			...data,
			card: data.card
		};
	}

	const cards =
		await sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE id = ${params.slug} LIMIT 1`;
	const card = cards[0] ? adaptCard(cards[0]) : undefined;

	if (!card) {
		throw error(404, m.card_not_found());
	}

	return {
		...data,
		card
	};
};
