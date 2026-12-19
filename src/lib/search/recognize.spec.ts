import { describe, it, expect, beforeAll } from 'vitest';
import { normalizeInput, extractNumericIntents, recognize, recognizeIntents } from './recognize';
import { tokenize } from './tokenize';
import type {
	NumericIntent,
	AgendaRatioIntent,
	FactionIntent,
	CardTypeIntent,
	IntentOrConnective
} from './intents';
import { populateSubtypeMap } from './vocabulary';
import { SUBTYPE_FIXTURE } from './subtypes.fixture';

beforeAll(() => populateSubtypeMap(SUBTYPE_FIXTURE));

const recognizedIntents = (remainder: string): IntentOrConnective[] =>
	recognizeIntents(remainder).map(({ intent }) => intent);

describe('normalizeInput', () => {
	it('lowercases and trims input', () => {
		expect(normalizeInput('  SHAPER  ')).toBe('shaper');
	});

	it('replaces "greater than or equal to" with >=', () => {
		expect(normalizeInput('strength greater than or equal to 3')).toBe('strength >= 3');
	});

	it('replaces "less than or equal to" with <=', () => {
		expect(normalizeInput('cost less than or equal to 2')).toBe('cost <= 2');
	});

	it('replaces "at least" with >=', () => {
		expect(normalizeInput('at least 4 strength')).toBe('>= 4 strength');
	});

	it('replaces "at most" with <=', () => {
		expect(normalizeInput('at most 2 cost')).toBe('<= 2 cost');
	});

	it('replaces "greater than" with >', () => {
		expect(normalizeInput('strength greater than 5')).toBe('strength > 5');
	});

	it('replaces "more than" with >', () => {
		expect(normalizeInput('more than 3 influence')).toBe('> 3 influence');
	});

	it('replaces "less than" with <', () => {
		expect(normalizeInput('less than 2 cost')).toBe('< 2 cost');
	});

	it('replaces "fewer than" with <', () => {
		expect(normalizeInput('fewer than 3 strength')).toBe('< 3 strength');
	});

	it('converts "N or more" to >=N', () => {
		expect(normalizeInput('2 or more strength')).toBe('>=2 strength');
	});

	it('converts "N or fewer" to <=N', () => {
		expect(normalizeInput('3 or fewer cost')).toBe('<=3 cost');
	});

	it('converts "N or less" to <=N', () => {
		expect(normalizeInput('3 or less cost')).toBe('<=3 cost');
	});

	it('converts "non-X" to "non_X" sentinel', () => {
		expect(normalizeInput('non-shaper')).toBe('non_shaper');
		expect(normalizeInput('non-unique')).toBe('non_unique');
	});

	it('converts "not X" to "non_X" sentinel', () => {
		expect(normalizeInput('not shaper')).toBe('non_shaper');
	});

	it('is idempotent on already-normalized input', () => {
		const input = 'f:shaper t:hardware';
		expect(normalizeInput(input)).toBe(input);
	});

	it('is idempotent on >= output', () => {
		expect(normalizeInput('strength >= 3')).toBe('strength >= 3');
	});

	it('is idempotent on <= output', () => {
		expect(normalizeInput('cost <= 2')).toBe('cost <= 2');
	});

	it('is idempotent on > output', () => {
		expect(normalizeInput('strength > 5')).toBe('strength > 5');
	});

	it('is idempotent on < output', () => {
		expect(normalizeInput('cost < 2')).toBe('cost < 2');
	});

	it('is idempotent on >=N output', () => {
		expect(normalizeInput('>=2 strength')).toBe('>=2 strength');
	});

	it('is idempotent on <=N output', () => {
		expect(normalizeInput('<=3 cost')).toBe('<=3 cost');
	});

	it('is idempotent on non_X output', () => {
		expect(normalizeInput('non_shaper')).toBe('non_shaper');
	});
});

describe('extractNumericIntents', () => {
	it('extracts field at end: OP num field', () => {
		const { intents, remainder } = extractNumericIntents('> 5 strength');
		expect(intents).toHaveLength(1);
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '>',
			value: 5
		});
		expect(remainder.trim()).toBe('');
	});

	it('extracts field at start: field OP num', () => {
		const { intents } = extractNumericIntents('strength > 5');
		expect(intents).toHaveLength(1);
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '>',
			value: 5
		});
	});

	it('extracts multi-word field at start', () => {
		const { intents } = extractNumericIntents('rez cost > 5');
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'cost',
			operator: '>',
			value: 5
		});
	});

	it('extracts compound OR at end: < 2 or > 5 field', () => {
		const { intents } = extractNumericIntents('< 2 or > 5 strength');
		expect(intents).toHaveLength(3);
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '<',
			value: 2
		});
		expect(intents[1]).toMatchObject({ kind: 'or' });
		expect(intents[2]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '>',
			value: 5
		});
	});

	it('extracts compound OR at start: field < 2 or > 5', () => {
		const { intents } = extractNumericIntents('strength < 2 or > 5');
		expect(intents).toHaveLength(3);
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '<',
			value: 2
		});
		expect(intents[1]).toMatchObject({ kind: 'or' });
		expect(intents[2]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'strength',
			operator: '>',
			value: 5
		});
	});

	it('extracts equality OR with field at end: 1 or 2 trash', () => {
		const { intents } = extractNumericIntents('1 or 2 trash');
		expect(intents).toHaveLength(3);
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'trash_cost',
			operator: '=',
			value: 1
		});
		expect(intents[1]).toMatchObject({ kind: 'or' });
		expect(intents[2]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'trash_cost',
			operator: '=',
			value: 2
		});
	});

	it('extracts bare number + field as equality', () => {
		const { intents } = extractNumericIntents('0 cost');
		expect(intents[0]).toMatchObject<NumericIntent>({
			kind: 'numeric',
			field: 'cost',
			operator: '=',
			value: 0
		});
	});

	it('extracts agenda ratio with s suffix', () => {
		const { intents } = extractNumericIntents('5/3s');
		expect(intents[0]).toMatchObject<AgendaRatioIntent>({
			kind: 'agenda_ratio',
			advancement: 5,
			points: 3
		});
	});

	it('extracts agenda ratio without s suffix', () => {
		const { intents } = extractNumericIntents('4/2');
		expect(intents[0]).toMatchObject<AgendaRatioIntent>({
			kind: 'agenda_ratio',
			advancement: 4,
			points: 2
		});
	});

	it('leaves remainder for unrecognized field words', () => {
		const { intents, remainder } = extractNumericIntents('> 5 foobar');
		expect(intents).toHaveLength(0);
		expect(remainder).toContain('foobar');
	});

	it('strips numeric pattern and leaves other tokens in remainder', () => {
		const { intents, remainder } = extractNumericIntents('shaper > 5 strength');
		expect(intents).toHaveLength(1);
		expect(remainder).toContain('shaper');
		expect(remainder).not.toContain('strength');
	});

	it('extracts multiple numeric intents from one string', () => {
		const { intents } = extractNumericIntents('> 5 strength 0 cost');
		expect(intents).toHaveLength(2);
		expect(intents.some((i) => i.kind === 'numeric' && i.field === 'strength')).toBe(true);
		expect(intents.some((i) => i.kind === 'numeric' && i.field === 'cost')).toBe(true);
	});
});

describe('recognizeIntents', () => {
	it('recognizes a single faction and preserves its phrase', () => {
		const matches = recognizeIntents('shaper');
		expect(matches).toHaveLength(1);
		expect(matches[0]).toMatchObject({
			phrase: 'shaper',
			intent: {
				kind: 'faction',
				value: 'shaper',
				negated: false
			} satisfies FactionIntent
		});
	});

	it('recognizes the internal non_ sentinel produced by normalization', () => {
		const intents = recognizedIntents('non_shaper');
		expect(intents[0]).toMatchObject<FactionIntent>({
			kind: 'faction',
			value: 'shaper',
			negated: true
		});
	});

	it('matches multi-word subtype as a single intent', () => {
		const intents = recognizedIntents('code gate');
		expect(intents).toHaveLength(1);
		expect(intents[0]).toMatchObject({ kind: 'subtype', value: 'code gate' });
	});

	it('disambiguates "corp" as side, not subtype', () => {
		const intents = recognizedIntents('corp');
		expect(intents[0]).toMatchObject({ kind: 'side', value: 'corp' });
	});

	it('"runner identity" produces a single card type intent', () => {
		const intents = recognizedIntents('runner identity');
		expect(intents).toHaveLength(1);
		expect(intents[0]).toMatchObject<CardTypeIntent>({
			kind: 'card_type',
			value: 'runner_identity',
			negated: false
		});
	});

	it('"or" produces an or connective', () => {
		const intents = recognizedIntents('shaper or criminal');
		expect(intents[1]).toMatchObject({ kind: 'or' });
	});

	it('drops bare digits silently', () => {
		const intents = recognizedIntents('5');
		expect(intents).toHaveLength(0);
	});

	it('emits freeform intent for unknown words', () => {
		const intents = recognizedIntents('mestnichestvo');
		expect(intents[0]).toMatchObject({
			kind: 'freeform',
			word: 'mestnichestvo'
		});
	});

	it('treats object prototype keys as freeform words', () => {
		expect(recognizedIntents('constructor __proto__')).toEqual([
			{ kind: 'freeform', word: 'constructor' },
			{ kind: 'freeform', word: '__proto__' }
		]);
	});

	it('negates boolean: non_unique is negated', () => {
		const intents = recognizedIntents('non_unique');
		expect(intents[0]).toMatchObject({ kind: 'boolean', field: 'is_unique', negated: true });
	});

	it('positive boolean: unique is not negated', () => {
		const intents = recognizedIntents('unique');
		expect(intents[0]).toMatchObject({ kind: 'boolean', field: 'is_unique', negated: false });
	});

	it('recognizes ids as array-valued card type', () => {
		const intents = recognizedIntents('ids');
		expect(intents[0]).toMatchObject<CardTypeIntent>({
			kind: 'card_type',
			value: ['corp_identity', 'runner_identity'],
			negated: false
		});
	});
});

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
			{ kind: 'freeform', word: '>5' },
			{ kind: 'verbatim', expression: 'x:"tag"' }
		]);
	});
});
