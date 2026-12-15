import { describe, it, expect } from 'vitest';
import { recognizeNumericIntents } from './numeric';
import { tokenize } from './tokenize';
import type { ComparisonOperator, NumericField, NumericIntent } from './intents';

const numeric = (input: string) => {
	const { matches, rest } = recognizeNumericIntents(tokenize(input));
	return {
		intents: matches.map(({ intent }) => intent),
		rest: rest.map((token) => token.text)
	};
};

const field =
	(name: NumericField) =>
	(operator: ComparisonOperator, value: number): NumericIntent => ({
		kind: 'numeric',
		field: name,
		operator,
		value
	});

const cost = field('cost');
const strength = field('strength');
const trashCost = field('trash_cost');

describe('recognizeNumericIntents', () => {
	it('recognizes comparisons in either order, including multi-word fields', () => {
		expect(numeric('> 5 strength')).toEqual({ intents: [strength('>', 5)], rest: [] });
		expect(numeric('strength = 5')).toEqual({ intents: [strength('=', 5)], rest: [] });
		expect(numeric('rez cost > 5').intents).toEqual([cost('>', 5)]);
		expect(numeric('> 5 rez cost').intents).toEqual([cost('>', 5)]);
	});

	it('recognizes compound OR pairs', () => {
		const pair = [strength('<', 2), { kind: 'or' }, strength('>', 5)];
		expect(numeric('< 2 or > 5 strength').intents).toEqual(pair);
		expect(numeric('strength < 2 or > 5').intents).toEqual(pair);
		expect(numeric('1 or 2 trash').intents).toEqual([
			trashCost('=', 1),
			{ kind: 'or' },
			trashCost('=', 2)
		]);
	});

	it('reads a bare number on either side of a field as equality', () => {
		expect(numeric('0 cost').intents).toEqual([cost('=', 0)]);
		expect(numeric('strength 5')).toEqual({ intents: [strength('=', 5)], rest: [] });
	});

	it('recognizes agenda ratios as whole tokens', () => {
		expect(numeric('5/3s 4/2').intents).toEqual([
			{ kind: 'agenda_ratio', advancement: 5, points: 3 },
			{ kind: 'agenda_ratio', advancement: 4, points: 2 }
		]);
		expect(numeric('x5/3y').intents).toEqual([]);
	});

	it('reads comparisons in input order', () => {
		expect(numeric('cost <= 3 strength >= 4').intents).toEqual([
			cost('<=', 3),
			strength('>=', 4)
		]);
	});

	it('leaves unmatched or incomplete comparisons in rest', () => {
		expect(numeric('> 5 foobar')).toEqual({ intents: [], rest: ['>5', 'foobar'] });
		expect(numeric('strength >')).toEqual({ intents: [], rest: ['strength', '>'] });
		expect(numeric('> 5')).toEqual({ intents: [], rest: ['>5'] });
		expect(numeric('1 or 2 foobar')).toEqual({ intents: [], rest: ['1', 'or', '2', 'foobar'] });
	});

	it('returns the tokens each comparison was read from', () => {
		const { matches, rest } = recognizeNumericIntents(
			tokenize('shaper rez cost < 2 or > 5 ice')
		);
		expect(matches.map(({ tokens }) => tokens.map((token) => token.text))).toEqual(
			Array(3).fill(['rez', 'cost', '<2', 'or', '>5'])
		);
		expect(rest.map((token) => token.text)).toEqual(['shaper', 'ice']);
	});

	it('does not read negated or quoted fields', () => {
		expect(numeric('not strength > 5').intents).toEqual([]);
		expect(numeric('not 3 cost').intents).toEqual([]);
		expect(numeric('"strength" > 5').intents).toEqual([]);
	});

	it('reads a field that is also a one-word vocabulary phrase', () => {
		expect(numeric('trash > 2')).toEqual({ intents: [trashCost('>', 2)], rest: [] });
	});

	it('does not read a field out of a longer phrase', () => {
		expect(numeric('additional cost > 5 strength')).toEqual({
			intents: [strength('>', 5)],
			rest: ['additional', 'cost']
		});
		expect(numeric('> 3 advancement counters')).toEqual({
			intents: [],
			rest: ['>3', 'advancement', 'counters']
		});
	});
});
