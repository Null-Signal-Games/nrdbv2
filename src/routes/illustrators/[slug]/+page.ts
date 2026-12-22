import { sql } from '$lib/db/sqlite';
import { error } from '@sveltejs/kit';
import type { PageLoad } from './$types';
import type { UnifiedPrintingRow } from '$lib/types';
import { adaptPrinting } from '$lib/db/adapter';
import { m } from '$lib/paraglide/messages.js';

export const ssr = false;

export const load: PageLoad = async ({ data, params }) => {
	if (data.printings) {
		return {
			...data,
			printings: data.printings
		};
	}

	const printings =
		await sql<UnifiedPrintingRow>`SELECT * FROM unified_printings WHERE illustrator_ids LIKE '%' || '"' || ${params.slug} || '"' || '%'`;

	if (!printings.length) {
		throw error(404, m.illustrator_not_found());
	}

	return {
		...data,
		printings: printings.map(adaptPrinting)
	};
};
