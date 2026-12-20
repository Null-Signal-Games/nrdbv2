import type { Intent, IntentOrConnective } from './intents';
import { findLongestPhrase, type Token } from './tokenize';
import {
	BOOLEAN_MAP,
	CARD_TYPE_MAP,
	CYCLE_MAP,
	FACTION_MAP,
	SET_MAP,
	SIDE_MAP,
	SUBTYPE_MAP,
	TEXT_MAP,
	getMaxPhraseWords
} from './vocabulary';
import { recognizeNumericIntents, type TokenIntentMatch } from './numeric';

export function recognize(tokens: Token[]): TokenIntentMatch[] {
	const { matches, rest } = recognizeNumericIntents(tokens);

	for (let i = 0; i < rest.length;) {
		const token = rest[i];
		const negated = 'negated' in token && token.negated;
		const phrase = findLongestPhrase(rest, i, getMaxPhraseWords(), (text) =>
			intentForPhrase(text, negated)
		);
		const run = phrase?.run ?? [token];
		const intent = phrase?.value ?? intentForUnmatchedToken(token);
		if (intent) matches.push({ intent, tokens: run });
		i += run.length;
	}

	return matches.sort((a, b) => a.tokens[0].start - b.tokens[0].start);
}

function intentForUnmatchedToken(token: Token): IntentOrConnective | null {
	if (token.kind === 'verbatim') return { kind: 'verbatim', expression: token.text };
	if (token.kind !== 'word' || /^\d+$/.test(token.text)) return null;
	if (token.text === 'or') return { kind: 'or' };
	return { kind: 'freeform', word: token.text };
}

// The lookup order is text > boolean > faction > card type > subtype > set > cycle > side.
// Side phrases are single words and come last, so "corp identity" stays a card type.
function intentForPhrase(phrase: string, negated: boolean): Intent | undefined {
	const phrases = TEXT_MAP.get(phrase);
	if (phrases !== undefined) return { kind: 'text', phrases };

	const field = BOOLEAN_MAP.get(phrase);
	if (field !== undefined) return { kind: 'boolean', field, negated };

	const faction = FACTION_MAP.get(phrase);
	if (faction !== undefined) return { kind: 'faction', value: faction, negated };

	const cardType = CARD_TYPE_MAP.get(phrase);
	if (cardType !== undefined) return { kind: 'card_type', value: cardType, negated };

	const subtype = SUBTYPE_MAP.get(phrase);
	if (subtype !== undefined) return { kind: 'subtype', value: subtype, negated };

	const set = SET_MAP.get(phrase);
	if (set !== undefined) return { kind: 'set', value: set, negated };

	const cycle = CYCLE_MAP.get(phrase);
	if (cycle !== undefined) return { kind: 'cycle', value: cycle, negated };

	const side = SIDE_MAP.get(phrase);
	if (side !== undefined) return { kind: 'side', value: side, negated };

	return undefined;
}
