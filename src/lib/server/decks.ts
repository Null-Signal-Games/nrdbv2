import type { RequestEvent } from '@sveltejs/kit';
import type { DeckDraftData } from '$lib/decks';
import { fetch_private } from './private_api';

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
