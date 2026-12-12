import { error, type RequestEvent } from '@sveltejs/kit';
import type { DeckDraftData } from '$lib/decks';
import type { Decklist, SingleResponse } from '$lib/types';
import { fetch_private } from './private_api';
import { m } from '$lib/paraglide/messages.js';

const deck_path = (id: string) => `/decks/${encodeURIComponent(id)}`;

export const fetchDeck = async (event: RequestEvent, id: string): Promise<Decklist> => {
	const response = await fetch_private(event, deck_path(id));
	if (!response.ok) error(response.status, m.your_deck_could_not_be_loaded());

	const { data }: SingleResponse<Decklist> = await response.json();
	return data;
};

export const createDeck = (event: RequestEvent, draft: DeckDraftData): Promise<Response> =>
	fetch_private(event, '/decks', {
		method: 'POST',
		headers: { 'Content-Type': 'application/vnd.api+json' },
		body: JSON.stringify({
			data: {
				type: 'decks',
				attributes: {
					...draft,
					follows_basic_deckbuilding_rules: true,
					notes: '',
					tags: []
				}
			}
		})
	});
