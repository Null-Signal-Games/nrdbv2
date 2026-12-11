import { describe, expect, it } from 'vitest';
import { privateDeck } from '../stories/decklist.fixture';
import { draftFromDeck } from './decks';

describe('draftFromDeck', () => {
	it('takes the identity out of the card slots', () => {
		expect(draftFromDeck(privateDeck)).toEqual({
			name: 'Brutal Efficiency',
			identity_card_id: 'haas_bioroid_precision_design',
			side_id: 'corp',
			card_slots: { hedge_fund: 3, predictive_planogram: 2, seamless_launch: 3 }
		});
	});
});
