import type { CardSlots } from './components/decklist/card_slots';
import type { Decklist, SidesIds } from './types';

export interface DeckDraftData {
	name: string;
	identity_card_id: string;
	side_id: SidesIds;
	card_slots: CardSlots;
}

export const draftFromDeck = ({ attributes }: Decklist): DeckDraftData => {
	const { name, identity_card_id, side_id } = attributes;
	const { [identity_card_id]: _, ...card_slots } = attributes.card_slots;
	return { name, identity_card_id, side_id, card_slots };
};
