import { adaptCard } from '$lib/db/adapter';
import type { Card } from '$lib/types/api';
import { sql } from '$lib/db/sqlite';
import type { UnifiedCardRow } from '$lib/types/sqlite';

export async function getCardsByIds(cardIds: readonly string[]): Promise<Card[]> {
	if (cardIds.length === 0) return [];

	const placeholders = cardIds.map(() => '?').join(', ');
	const rows = (await sql(
		`SELECT * FROM unified_cards WHERE id IN (${placeholders})`,
		...cardIds
	)) as UnifiedCardRow[];

	return rows.map(adaptCard);
}

export async function getCardNeighbors(cardId: string): Promise<{ prev?: Card; next?: Card }> {
	const [prev, next] = await Promise.all([
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE id < ${cardId} ORDER BY id DESC LIMIT 1`,
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE id > ${cardId} ORDER BY id ASC LIMIT 1`
	]);

	return {
		prev: prev.length ? adaptCard(prev[0]) : undefined,
		next: next.length ? adaptCard(next[0]) : undefined
	};
}
