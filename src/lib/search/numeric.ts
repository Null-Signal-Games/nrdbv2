import type { IntentOrConnective, NumericField, NumericIntent } from './intents';
import {
	findLongestPhrase,
	findMultiWordVocabPhrase,
	type ComparisonToken,
	type Token
} from './tokenize';
import { NUMERIC_FIELD_MAP, maxWordsIn } from './vocabulary';

export interface NumericMatch {
	intent: IntentOrConnective;
	tokens: Token[];
}

const MAX_FIELD_WORDS = maxWordsIn(NUMERIC_FIELD_MAP);

function matchNumericField(
	tokens: Token[],
	i: number
): { name: NumericField; length: number } | null {
	const token = tokens[i];
	if (token?.kind !== 'word' || token.negated || findMultiWordVocabPhrase(tokens, i)) {
		return null;
	}
	const phrase = findLongestPhrase(tokens, i, MAX_FIELD_WORDS, (text) =>
		NUMERIC_FIELD_MAP.get(text)
	);
	return phrase && { name: phrase.value, length: phrase.run.length };
}

function makeNumericIntent(
	field: NumericField,
	{ operator, value }: ComparisonToken
): NumericIntent {
	return { kind: 'numeric', field, operator, value };
}

function matchNumericIntentsAt(
	tokens: Token[],
	i: number
): { intents: IntentOrConnective[]; length: number } | null {
	const token = tokens[i];
	if (token.kind === 'comparison') {
		const field = matchNumericField(tokens, i + 1);
		return field
			? { intents: [makeNumericIntent(field.name, token)], length: 1 + field.length }
			: null;
	}

	const field = matchNumericField(tokens, i);
	if (field) {
		const trailing = tokens[i + field.length];
		if (trailing?.kind === 'comparison') {
			return { intents: [makeNumericIntent(field.name, trailing)], length: field.length + 1 };
		}
	}

	return null;
}

export function recognizeNumericIntents(tokens: Token[]): {
	matches: NumericMatch[];
	rest: Token[];
} {
	const matches: NumericMatch[] = [];
	const rest: Token[] = [];

	for (let i = 0; i < tokens.length;) {
		const phrase = findMultiWordVocabPhrase(tokens, i);
		if (phrase) {
			rest.push(...phrase);
			i += phrase.length;
			continue;
		}
		const match = matchNumericIntentsAt(tokens, i);
		if (match) {
			const run = tokens.slice(i, i + match.length);
			matches.push(...match.intents.map((intent) => ({ intent, tokens: run })));
			i += match.length;
		} else {
			rest.push(tokens[i++]);
		}
	}

	return { matches, rest };
}
