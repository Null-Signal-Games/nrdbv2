import { error, type RequestEvent } from '@sveltejs/kit';
import type { DeckDraftData } from '$lib/model/decks';
import type { Decklist, SingleResponse } from '$lib/types';
import { fetch_private } from './private_api';
import { m } from '$lib/paraglide/messages.js';

const headers = { 'Content-Type': 'application/vnd.api+json' };

const deck_path = (id: string) => `/decks/${encodeURIComponent(id)}`;

export const fetchDeck = async (event: RequestEvent, id: string): Promise<Decklist> => {
	const response = await fetch_private(event, deck_path(id));
	if (!response.ok) error(response.status, m.your_deck_could_not_be_loaded());

	const { data }: SingleResponse<Decklist> = await response.json();
	return data;
};

export const readDraft = async (request: Request): Promise<DeckDraftData> => {
	const { name, identity_card_id, side_id, card_slots } = JSON.parse(
		String((await request.formData()).get('draft'))
	);
	return {
		name: (typeof name === 'string' && name.trim()) || 'Untitled deck',
		identity_card_id,
		side_id,
		card_slots
	};
};

export const createDeck = (event: RequestEvent, draft: DeckDraftData): Promise<Response> =>
	fetch_private(event, '/decks', {
		method: 'POST',
		headers,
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

export const updateDeck = (
	event: RequestEvent,
	id: string,
	draft: DeckDraftData
): Promise<Response> =>
	fetch_private(event, deck_path(id), {
		method: 'PATCH',
		headers,
		body: JSON.stringify({
			data: {
				id,
				type: 'decks',
				attributes: {
					...draft,
					follows_basic_deckbuilding_rules: true,
					card_slots: { ...draft.card_slots, [draft.identity_card_id]: 1 }
				}
			}
		})
	});
