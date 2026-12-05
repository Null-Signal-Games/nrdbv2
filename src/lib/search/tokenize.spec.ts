import { describe, it, expect } from 'vitest';
import { findLongestPhrase, tokenize, type Token } from './tokenize';

const texts = (input: string) => tokenize(input).map((token) => token.text);
const source = (input: string, token: Token) => input.slice(token.start, token.end);

describe('tokenize - words', () => {
	it('lowercases words and records where each came from', () => {
		const input = '  SHAPER   Consoles ';
		const tokens = tokenize(input);
		expect(tokens.map((token) => token.text)).toEqual(['shaper', 'consoles']);
		expect(tokens.map((token) => source(input, token))).toEqual(['SHAPER', 'Consoles']);
	});

	it('classifies bare numbers with their numeric value', () => {
		expect(tokenize('0 cost 12')).toMatchObject([
			{ kind: 'number', text: '0', value: 0, negated: false },
			{ kind: 'word', text: 'cost', negated: false },
			{ kind: 'number', text: '12', value: 12, negated: false }
		]);
	});

	it('splits trailing punctuation and marks standalone punctuation', () => {
		const input = 'shaper, ... a.b';
		const tokens = tokenize(input);
		expect(tokens).toMatchObject([
			{ kind: 'word', text: 'shaper' },
			{ kind: 'punctuation', text: ',' },
			{ kind: 'punctuation', text: '...' },
			{ kind: 'word', text: 'a.b' }
		]);
		expect(source(input, tokens[1])).toBe(',');
	});
});

describe('tokenize - comparisons', () => {
	it('merges a comparison into one token covering its source span', () => {
		const spaced = 'cost >= 3';
		const [, spacedComparison] = tokenize(spaced);
		expect(spacedComparison.text).toBe('>=3');
		expect(source(spaced, spacedComparison)).toBe('>= 3');

		const equals = 'cost = 3';
		const [, equalsComparison] = tokenize(equals);
		expect(equalsComparison.text).toBe('=3');
		expect(source(equals, equalsComparison)).toBe('= 3');

		const prefixed = 'cost greater than or equal to 3';
		const [, prefixedComparison] = tokenize(prefixed);
		expect(prefixedComparison.text).toBe('>=3');
		expect(source(prefixed, prefixedComparison)).toBe('greater than or equal to 3');

		const suffixed = '2 or more strength';
		const [suffixedComparison] = tokenize(suffixed);
		expect(suffixedComparison.text).toBe('>=2');
		expect(source(suffixed, suffixedComparison)).toBe('2 or more');
	});

	it('classifies comparisons with their operator and value', () => {
		expect(tokenize('cost >=03')).toMatchObject([
			{ kind: 'word', text: 'cost' },
			{ kind: 'comparison', text: '>=3', operator: '>=', value: 3 }
		]);
		expect(tokenize('2 or more')).toMatchObject([
			{ kind: 'comparison', text: '>=2', operator: '>=', value: 2 }
		]);
	});

	it('leaves a comparison operator alone without a plain number after it', () => {
		const input = 'cost greater than or equal to';
		const [, operator] = tokenize(input);
		expect(operator).toMatchObject({ kind: 'word', text: '>=' });
		expect(source(input, operator)).toBe('greater than or equal to');

		expect(texts('strength >')).toEqual(['strength', '>']);
		expect(texts('strength > "5"')).toEqual(['strength', '>', '"5"']);
		expect(texts('> not 5 strength')).toEqual(['>', '5', 'strength']);
	});

	it('leaves "or more" alone without a number in front', () => {
		expect(texts('shaper or more')).toEqual(['shaper', 'or', 'more']);
	});
});

describe('tokenize - negation', () => {
	it('folds "not" into the next word or number only', () => {
		const input = 'not code gates';
		const tokens = tokenize(input);
		expect(tokens).toMatchObject([
			{ text: 'code', negated: true },
			{ text: 'gates', negated: false }
		]);
		expect(source(input, tokens[0])).toBe('not code');

		expect(tokenize('not 3 cost')).toMatchObject([
			{ kind: 'number', text: '3', value: 3, negated: true },
			{ kind: 'word', text: 'cost', negated: false }
		]);
	});

	it('folds "non-" into the word', () => {
		const input = 'ice non-shaper';
		const [, faction] = tokenize(input);
		expect(faction).toMatchObject({ text: 'shaper', negated: true });
		expect(source(input, faction)).toBe('non-shaper');
	});

	it('leaves "non", a bare "non-" and a trailing "not" as words', () => {
		expect(tokenize('non shaper non- shaper not')).toMatchObject([
			{ text: 'non', negated: false },
			{ text: 'shaper', negated: false },
			{ text: 'non-', negated: false },
			{ text: 'shaper', negated: false },
			{ text: 'not', negated: false }
		]);
	});

	it('does not negate a comparison or quoted syntax', () => {
		expect(tokenize('not more than 3')).toMatchObject([
			{ text: 'not', negated: false },
			{ kind: 'comparison', text: '>3' }
		]);
		expect(tokenize('not "end the run"')).toMatchObject([
			{ text: 'not', negated: false },
			{ kind: 'verbatim', text: '"end the run"' }
		]);
	});

	it('does not cancel "non-" with "not"', () => {
		expect(tokenize('not non-shaper')).toMatchObject([{ text: 'non-shaper', negated: true }]);
	});
});

describe('tokenize - quoted literal syntax', () => {
	it('keeps a quoted field term as typed and lowercases a bare quoted phrase', () => {
		expect(tokenize('x:"End the Run" "Sure Gamble"')).toMatchObject([
			{ kind: 'verbatim', text: 'x:"End the Run"' },
			{ kind: 'verbatim', text: '"sure gamble"' }
		]);
	});

	it('keeps a parenthesized group with quotes whole', () => {
		expect(texts('!(x:"tag" or x:"damage") ice')).toEqual(['!(x:"tag" or x:"damage")', 'ice']);

		const input = 'ice (x:"tag" or x:"damage")';
		const [, group] = tokenize(input);
		expect(group.kind).toBe('verbatim');
		expect(source(input, group)).toBe('(x:"tag" or x:"damage")');
	});

	it('keeps tokens in input order around quoted syntax', () => {
		const input = 'ice x:"tag" or "net damage" sentry';
		const tokens = tokenize(input);
		expect(tokens.map((token) => token.text)).toEqual([
			'ice',
			'x:"tag"',
			'or',
			'"net damage"',
			'sentry'
		]);
		expect(source(input, tokens[3])).toBe('"net damage"');
	});
});

describe('findLongestPhrase', () => {
	const lookup = (phrase: string) =>
		({ 'code gate': 'two', code: 'one', '23 seconds': 'set' })[phrase] as string | undefined;

	it('prefers the longest phrase starting at the position', () => {
		const tokens = tokenize('ice code gate');
		expect(findLongestPhrase(tokens, 1, 3, lookup)).toEqual({
			value: 'two',
			run: tokens.slice(1, 3)
		});
	});

	it('matches phrases that include numbers', () => {
		expect(findLongestPhrase(tokenize('23 seconds'), 0, 3, lookup)?.value).toBe('set');
	});

	it('does not build a phrase across verbatim or punctuation tokens', () => {
		const tokens = tokenize('a "b" c');
		const anyPhrase = (phrase: string) => phrase;
		expect(findLongestPhrase(tokens, 0, 3, anyPhrase)?.run).toEqual(tokens.slice(0, 1));
		expect(findLongestPhrase(tokens, 1, 3, anyPhrase)).toBeNull();

		const punctuated = tokenize('a, b');
		expect(findLongestPhrase(punctuated, 0, 3, anyPhrase)?.run).toEqual(punctuated.slice(0, 1));
	});

	it('allows a negated first word but not a negated later one', () => {
		expect(findLongestPhrase(tokenize('not code gate'), 0, 3, lookup)?.value).toBe('two');
		expect(findLongestPhrase(tokenize('code not gate'), 0, 3, lookup)?.value).toBe('one');
	});
});
