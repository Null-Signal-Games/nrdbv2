import { NRDB_API_URL } from '$lib/constants';
import { m } from '$lib/paraglide/messages.js';
import type { Decklist } from '$lib/types';

const decklist_cache = new Map<string, Promise<Decklist | null>>();

export const fetchDecklist = (id: string): Promise<Decklist | null> => {
	const cached = decklist_cache.get(id);
	if (cached) return cached;

	const request = fetch(`${NRDB_API_URL}/decklists?filter[id]=${id}`)
		.then(async (response) => {
			if (!response.ok) throw new Error(m.netrunnerdb_returned({ status: response.status }));

			const body = await response.json();

			return (body.data[0] as Decklist | undefined) ?? null;
		})
		.catch((error: unknown) => {
			// don't cache failures, so a later hover can retry
			decklist_cache.delete(id);
			throw error;
		});

	decklist_cache.set(id, request);

	return request;
};
