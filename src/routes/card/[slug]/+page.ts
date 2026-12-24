import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import { m } from '$lib/paraglide/messages.js';
import type { PageLoad } from './$types';
import type { UnifiedCardRow, UnifiedPrintingRow } from '$lib/types';
import { adaptCard, adaptPrinting } from '$lib/db/adapter';
import { getCardNeighbors } from '$lib/db/cards';

export const ssr = false;

export const load: PageLoad = async ({ data, params }) => {
	if (data.card && data.printings) {
		return {
			...data,
			card: data.card,
			card_next: undefined,
			card_prev: undefined,
			printings: data.printings
		};
	}

	const slug: string = params.slug.toLowerCase();

	const id_regex = /^\d+$/;
	let printing_id: string | null = null;

	// If the slug is a printing ID, we need to find the corresponding card ID (string, i.e. `nightmare_archive`)
	if (id_regex.test(slug)) {
		const printing =
			await sql<UnifiedPrintingRow>`SELECT * FROM unified_printings WHERE id = ${slug} LIMIT 1`;
		printing_id = printing.length ? printing[0].card_id : null;
	}

	const card_id = printing_id ?? slug;

	const [card, { prev: card_prev, next: card_next }, printings] = await Promise.all([
		sql<UnifiedCardRow>`SELECT * FROM unified_cards WHERE id = ${card_id} LIMIT 1`,
		getCardNeighbors(card_id),
		sql<UnifiedPrintingRow>`SELECT * FROM unified_printings WHERE card_id = ${card_id}`
	]);

	if (!card.length) {
		throw error(404, m.card_not_found());
	}

	return {
		...data,
		card: adaptCard(card[0]),
		card_next,
		card_prev,
		printings: printings.map(adaptPrinting)
	};
};
