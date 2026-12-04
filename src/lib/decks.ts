import type { CardSlots } from './components/decklist/card_slots';
import type { SidesIds } from './types';

export interface DeckDraftData {
	name: string;
	identity_card_id: string;
	side_id: SidesIds;
	card_slots: CardSlots;
}
