import type { AgendaRatioIntent, IntentOrConnective, NumericField, NumericIntent } from './intents';
import {
	findLongestPhrase,
	findMultiWordVocabPhrase,
	type ComparisonToken,
	type NumberToken,
	type Token
} from './tokenize';
import { NUMERIC_FIELD_MAP, maxWordsIn } from './vocabulary';

export interface TokenIntentMatch {
	intent: IntentOrConnective;
	tokens: Token[];
}

const RE_AGENDA_RATIO = /^(\d+)\/(\d+)s?$/;

function readComparison(token: Token | undefined): ComparisonToken | null {
	return token?.kind === 'comparison' ? token : null;
}

function readNumber(token: Token | undefined): NumberToken | null {
	return token?.kind === 'number' && !token.negated ? token : null;
}

function agendaRatioFromToken(token: Token): AgendaRatioIntent | null {
	const ratio = token.kind === 'word' && !token.negated ? RE_AGENDA_RATIO.exec(token.text) : null;
	return (
		ratio && { kind: 'agenda_ratio', advancement: Number(ratio[1]), points: Number(ratio[2]) }
	);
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

function matchNumericTokens(
	tokens: Token[],
	i: number,
	read: (token: Token | undefined) => ComparisonToken | NumberToken | null
): { tokens: (ComparisonToken | NumberToken)[]; length: number } | null {
	const first = read(tokens[i]);
	if (!first) return null;
	const or = tokens[i + 1];
	const second =
		or?.kind === 'word' && !or.negated && or.text === 'or' ? read(tokens[i + 2]) : null;
	return second ? { tokens: [first, second], length: 3 } : { tokens: [first], length: 1 };
}

function matchNumericIntentsAt(
	tokens: Token[],
	i: number
): { intents: IntentOrConnective[]; length: number } | null {
	const ratio = agendaRatioFromToken(tokens[i]);
	if (ratio) return { intents: [ratio], length: 1 };

	const leading =
		matchNumericTokens(tokens, i, readComparison) ?? matchNumericTokens(tokens, i, readNumber);
	const field = matchNumericField(tokens, i + (leading?.length ?? 0));
	if (!field) return null;
	const matched =
		leading ??
		matchNumericTokens(tokens, i + field.length, readComparison) ??
		matchNumericTokens(tokens, i + field.length, readNumber);
	if (!matched) return null;
	const [first, second] = matched.tokens.map(
		(token): NumericIntent => ({
			kind: 'numeric',
			field: field.name,
			operator: token.kind === 'comparison' ? token.operator : '=',
			value: token.value
		})
	);
	return {
		intents: second ? [first, { kind: 'or' }, second] : [first],
		length: matched.length + field.length
	};
}

export function recognizeNumericIntents(tokens: Token[]): {
	matches: TokenIntentMatch[];
	rest: Token[];
} {
	const matches: TokenIntentMatch[] = [];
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
