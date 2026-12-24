import { describe, it, expect, beforeAll } from 'vitest';
import { SUBTYPE_MAP, populateSubtypeMap } from './vocabulary';
import { SUBTYPE_FIXTURE } from '$lib/test/subtypes.fixture';

beforeAll(() => populateSubtypeMap(SUBTYPE_FIXTURE));

describe('SUBTYPE_MAP', () => {
	it('maps multi-word subtypes to their name', () => {
		expect(SUBTYPE_MAP.get('code gate')).toBe('code gate');
		expect(SUBTYPE_MAP.get('code gates')).toBe('code gate');
		expect(SUBTYPE_MAP.get('security protocol')).toBe('security protocol');
	});

	it('maps hyphenated variants', () => {
		expect(SUBTYPE_MAP.get('consumer-grade')).toBe('consumer-grade');
		expect(SUBTYPE_MAP.get('consumer grade')).toBe('consumer-grade');
	});

	it('maps grey/gray ops variants to the same value', () => {
		expect(SUBTYPE_MAP.get('grey ops')).toBe('gray ops');
		expect(SUBTYPE_MAP.get('gray ops')).toBe('gray ops');
	});

	it('maps plural forms to the singular name', () => {
		expect(SUBTYPE_MAP.get('barriers')).toBe('barrier');
		expect(SUBTYPE_MAP.get('consoles')).toBe('console');
		expect(SUBTYPE_MAP.get('icebreakers')).toBe('icebreaker');
	});

	it('excludes subtype names that collide with side keywords', () => {
		expect(SUBTYPE_MAP.get('corp')).toBeUndefined();
		expect(SUBTYPE_MAP.get('corporation')).toBeUndefined();
	});
});
