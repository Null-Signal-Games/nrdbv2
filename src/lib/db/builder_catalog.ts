import { adaptCard, adaptFaction } from './adapter';
import { sql } from './sqlite';
import { isDeckFormat, type ActiveCardPoolIds } from '$lib/model/deck_formats';
import type { FactionRow, UnifiedCardRow } from '../types';

interface ActiveCardPoolRow {
	format_id: string;
	card_pool_id: string;
}

const loadBuilderCatalog = async (identity_id: string | null) => {
	const [factions, identities, activeCardPoolRows] = await Promise.all([
		sql<FactionRow>`SELECT * FROM factions`,
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE card_type_id IN ('corp_identity', 'runner_identity')`,
		sql<ActiveCardPoolRow>`
			SELECT f.id AS format_id, s.card_pool_id
			FROM formats f
			JOIN snapshots s ON s.id = f.active_snapshot_id
		`
	]);

	const active_card_pool_ids: ActiveCardPoolIds = {};
	for (const row of activeCardPoolRows) {
		if (isDeckFormat(row.format_id)) active_card_pool_ids[row.format_id] = row.card_pool_id;
	}

	if (identities.length === 0) return null;

	const identity = identity_id ? identities.find((row) => row.id === identity_id) : undefined;

	const sideCards = identity
		? await sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE side_id = ${identity.side_id}`
		: [];

	return {
		factions: factions.map(adaptFaction),
		cards: identities.map(adaptCard),
		side_cards: sideCards.map(adaptCard),
		active_card_pool_ids
	};
};

type BuilderCatalog = NonNullable<Awaited<ReturnType<typeof loadBuilderCatalog>>>;

export const resolveBuilderCatalog = async <T extends Partial<BuilderCatalog>>(
	data: T,
	identity_id: string | null
) =>
	data.factions && data.cards && data.side_cards && data.active_card_pool_ids
		? data
		: { ...data, ...(await loadBuilderCatalog(identity_id)) };
