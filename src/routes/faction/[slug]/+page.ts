import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { FactionRow, UnifiedCardRow } from '$lib/types';
import { adaptCard, adaptFaction } from '$lib/db/adapter';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data, params }) => {
	if (data.faction && data.cards) {
		return {
			...data,
			identities: data.cards.filter((card) =>
				card.attributes.card_type_id?.toLowerCase().endsWith('_identity')
			),
			faction: data.faction,
			cards: data.cards
		};
	}

	const [identities, faction, cards] = await Promise.all([
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE faction_id = ${params.slug} AND (card_type_id IS NOT NULL AND LOWER(card_type_id) LIKE '%_identity')`,
		sql<FactionRow>`SELECT * FROM factions WHERE id = ${params.slug} LIMIT 1`,
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE faction_id = ${params.slug} AND card_type_id NOT IN ('identity')`
	]);

	if (!faction.length) {
		throw error(404, m.faction_not_found());
	}

	return {
		...data,
		identities: identities.map(adaptCard),
		faction: adaptFaction(faction[0]),
		cards: cards.map(adaptCard)
	};
};
