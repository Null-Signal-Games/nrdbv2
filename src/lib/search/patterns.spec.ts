import { describe, it, expect } from 'vitest';
import { RE_COMPARISON, RE_OPERATOR, RE_QUOTED_GROUP, RE_QUOTED_TERM } from './patterns';

// Helper: test a regex match and return captured groups (resets lastIndex before use)
function match(re: RegExp, input: string): RegExpExecArray | null {
	re.lastIndex = 0;
	return re.exec(input);
}

function matches(re: RegExp, input: string): boolean {
	re.lastIndex = 0;
	return re.test(input);
}

describe('RE_QUOTED_TERM', () => {
	it('captures a bare quoted phrase with no field prefix', () => {
		const m = match(RE_QUOTED_TERM, '"once per turn"');
		expect(m?.[1]).toBeUndefined();
		expect(m?.[2]).toBe('once per turn');
	});

	it('captures a literal field/operator prefix with its quoted value', () => {
		const m = match(RE_QUOTED_TERM, 'x:"end the run"');
		expect(m?.[1]).toBe('x:');
		expect(m?.[2]).toBe('end the run');
	});

	it('does not include leading grouping punctuation in the field/operator prefix', () => {
		const m = match(RE_QUOTED_TERM, '(x:"tag" or x:"damage")');
		expect(m?.index).toBe(1);
		expect(m?.[0]).toBe('x:"tag"');
		expect(m?.[1]).toBe('x:');
		expect(m?.[2]).toBe('tag');
	});

	it('captures a negation operator prefix', () => {
		const m = match(RE_QUOTED_TERM, 's!"virus"');
		expect(m?.[1]).toBe('s!');
		expect(m?.[2]).toBe('virus');
	});

	it('distinguishes field-quoted from bare quotes in one string (global flag)', () => {
		RE_QUOTED_TERM.lastIndex = 0;
		const results: Array<{ prefix: string | undefined; phrase: string }> = [];
		let m: RegExpExecArray | null;
		const input = 's:"code gate" "bad publicity"';
		while ((m = RE_QUOTED_TERM.exec(input)) !== null) {
			results.push({ prefix: m[1], phrase: m[2] });
		}
		expect(results).toEqual([
			{ prefix: 's:', phrase: 'code gate' },
			{ prefix: undefined, phrase: 'bad publicity' }
		]);
	});

	it('does not match empty quotes', () => expect(matches(RE_QUOTED_TERM, '""')).toBe(false));
	it('does not match unclosed quote', () =>
		expect(matches(RE_QUOTED_TERM, '"unclosed')).toBe(false));
	it('does not match when no quotes present', () =>
		expect(matches(RE_QUOTED_TERM, 'plain text')).toBe(false));
});

describe('RE_QUOTED_GROUP', () => {
	it('matches a parenthesized group containing a quoted phrase', () => {
		expect(match(RE_QUOTED_GROUP, 'ice (x:"tag" or x:"damage") sentry')?.[0]).toBe(
			'(x:"tag" or x:"damage")'
		);
	});

	it('includes a leading negation', () => {
		expect(match(RE_QUOTED_GROUP, '!(x:"tag" or x:"damage")')?.[0]).toBe(
			'!(x:"tag" or x:"damage")'
		);
	});

	it('does not match a group without quotes', () =>
		expect(matches(RE_QUOTED_GROUP, '(f:shaper or f:anarch)')).toBe(false));
});

describe('token shapes', () => {
	it('RE_OPERATOR matches the comparison symbols', () => {
		for (const operator of ['<', '<=', '>', '>=', '=']) {
			expect(matches(RE_OPERATOR, operator)).toBe(true);
		}
		expect(matches(RE_OPERATOR, '==')).toBe(false);
		expect(matches(RE_OPERATOR, '>3')).toBe(false);
	});

	it('RE_COMPARISON captures the operator and number', () => {
		expect(match(RE_COMPARISON, '>=3')?.slice(1)).toEqual(['>=', '3']);
		expect(matches(RE_COMPARISON, '==3')).toBe(false);
		expect(matches(RE_COMPARISON, '>=')).toBe(false);
	});
});
