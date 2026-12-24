import { describe, it, expect, beforeAll } from 'vitest';
import { recognize } from './recognize';
import { tokenize } from './tokenize';
import { populateSubtypeMap } from './vocabulary';
import { SUBTYPE_FIXTURE } from '$lib/test/subtypes.fixture';

beforeAll(() => populateSubtypeMap(SUBTYPE_FIXTURE));

describe('recognize', () => {
	const intents = (input: string) => recognize(tokenize(input)).map(({ intent }) => intent);

	it('returns numeric and phrase intents in input order', () => {
		expect(intents('shaper or 3 cost icebreaker').map(({ kind }) => kind)).toEqual([
			'faction',
			'or',
			'numeric',
			'subtype'
		]);
	});

	it('returns the tokens each phrase was read from', () => {
		const matches = recognize(tokenize('shaper code gate'));
		expect(matches.map(({ tokens }) => tokens.map(({ text }) => text))).toEqual([
			['shaper'],
			['code', 'gate']
		]);
	});

	it('negates a phrase when its first token is negated', () => {
		expect(intents('not code gate shaper')).toMatchObject([
			{ kind: 'subtype', value: 'code gate', negated: true },
			{ kind: 'faction', value: 'shaper', negated: false }
		]);
	});

	it('reads "trash" as a cost next to a number and as an ability otherwise', () => {
		expect(intents('2 trash')).toMatchObject([{ kind: 'numeric', field: 'trash_cost' }]);
		expect(intents('trash')).toMatchObject([{ kind: 'boolean', field: 'trash_ability' }]);
	});

	it('handles unmatched tokens by kind', () => {
		expect(intents('foo, or > 5 x:"tag" 7')).toEqual([
			{ kind: 'freeform', word: 'foo' },
			{ kind: 'or' },
			{ kind: 'verbatim', expression: 'x:"tag"' }
		]);
		expect(intents('non-5')).toEqual([]);
	});
});
