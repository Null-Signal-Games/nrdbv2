import { describe, it, expect, vi } from 'vitest';
import { goto } from '$app/navigation';
import {
	createHref,
	decklistNav,
	DEFAULT_FORMAT,
	DEFAULT_SIDE,
	readParams,
	writeParams,
	type DecklistCatalog
} from './decklist_params';
import {
	APEX,
	ESA,
	PRECISION_DESIGN,
	RESTORING_HUMANITY,
	ZAHYA
} from '$lib/test/identities.fixture';
import { createMockCard } from '$lib/test/helpers';
import type { Faction, FactionIds } from '../types';

vi.mock('$app/navigation', () => ({ goto: vi.fn() }));

const faction = (id: string): Faction => ({ id }) as unknown as Faction;

const catalog: DecklistCatalog = {
	cards: [
		PRECISION_DESIGN,
		RESTORING_HUMANITY,
		ESA,
		ZAHYA,
		APEX,
		createMockCard('unknown_faction_id', 'Unknown Faction', ['borealis'], {
			side_id: 'runner',
			faction_id: 'not_a_faction' as FactionIds,
			card_type_id: 'runner_identity',
			card_pool_ids: ['standard_2026_vantage_point']
		})
	],
	factions: [
		faction('haas_bioroid'),
		faction('jinteki'),
		faction('anarch'),
		faction('criminal'),
		faction('apex')
	],
	active_card_pool_ids: {
		standard: 'standard_2026_vantage_point',
		eternal: 'eternal'
	}
};

const parse = (query: string) => readParams(new URLSearchParams(query), catalog);

describe('readParams', () => {
	it('falls back to defaults when params are absent', () => {
		expect(parse('')).toEqual({
			side: DEFAULT_SIDE,
			format: DEFAULT_FORMAT,
			factions: [],
			identity: null
		});
	});

	it('falls back to defaults when params are invalid', () => {
		const result = parse('side=bogus&format=nonsense&faction=notreal');

		expect(result.side).toBe(DEFAULT_SIDE);
		expect(result.format).toBe(DEFAULT_FORMAT);
		expect(result.factions).toEqual([]);
	});

	it('reads valid side and format', () => {
		const result = parse('side=runner&format=eternal');

		expect(result.side).toBe('runner');
		expect(result.format).toBe('eternal');
	});

	it('reads the all format', () => {
		expect(parse('side=runner&format=all').format).toBe('all');
	});

	it('drops factions the current format has no identities for', () => {
		expect(parse('side=runner&format=eternal&faction=apex').factions).toEqual(['apex']);
		expect(parse('side=runner&format=standard&faction=apex').factions).toEqual([]);
	});

	it('keeps every faction for the all format', () => {
		expect(parse('side=runner&format=all&faction=apex,anarch').factions).toEqual([
			'apex',
			'anarch'
		]);
	});

	it('drops factions belonging to the other side', () => {
		expect(parse('side=runner&faction=anarch,jinteki').factions).toEqual(['anarch']);
	});

	it('reports a missing or blank identity as null', () => {
		expect(parse('').identity).toBeNull();
		expect(parse('identity=').identity).toBeNull();
	});
});

describe('writeParams', () => {
	it('leaves params the patch does not mention alone', () => {
		const params = new URLSearchParams(
			'side=runner&format=eternal&faction=anarch&name=hoshiko'
		);
		writeParams(params, { format: 'standard' });

		expect(params.get('side')).toBe('runner');
		expect(params.get('faction')).toBe('anarch');
		expect(params.get('name')).toBe('hoshiko');
		expect(params.get('format')).toBe('standard');
	});

	it('leaves a faction the new format cannot satisfy in the url, but out of the result', () => {
		const params = new URLSearchParams('side=runner&format=eternal&faction=apex');
		writeParams(params, { format: 'standard' });

		expect(params.get('faction')).toBe('apex');
		expect(readParams(params, catalog).factions).toEqual([]);

		writeParams(params, { format: 'eternal' });
		expect(readParams(params, catalog).factions).toEqual(['apex']);
	});

	it('writes a faction list as one comma separated param that reads back unchanged', () => {
		const params = new URLSearchParams('side=runner');
		writeParams(params, { factions: ['anarch', 'criminal'] });

		expect(params.get('faction')).toBe('anarch,criminal');
		expect(readParams(params, catalog).factions).toEqual(['anarch', 'criminal']);
	});

	it('removes the faction param when the list is empty', () => {
		const params = new URLSearchParams('faction=anarch');
		writeParams(params, { factions: [] });

		expect(params.has('faction')).toBe(false);
	});

	it('removes the identity param when set to null', () => {
		const params = new URLSearchParams('identity=esa_afontov_eco_insurrectionist');
		writeParams(params, { identity: null });

		expect(params.has('identity')).toBe(false);
	});

	it('leaves the identity alone when the patch omits it', () => {
		const params = new URLSearchParams('identity=esa_afontov_eco_insurrectionist');
		writeParams(params, { format: 'eternal' });

		expect(params.get('identity')).toBe('esa_afontov_eco_insurrectionist');
	});
});

describe('createHref', () => {
	it('keeps the identity in the query, not the path', () => {
		expect(createHref({ identity: 'esa_afontov_eco_insurrectionist' })).toBe(
			'/decklist/create?identity=esa_afontov_eco_insurrectionist'
		);
	});

	it('returns a bare path when the patch is empty', () => {
		expect(createHref({})).toBe('/decklist/create');
	});

	it('preserves picker context alongside the identity', () => {
		const params = new URLSearchParams('side=runner&format=eternal&faction=anarch');

		expect(createHref({ identity: 'esa_afontov_eco_insurrectionist' }, params)).toBe(
			'/decklist/create?side=runner&format=eternal&faction=anarch&identity=esa_afontov_eco_insurrectionist'
		);
	});

	it('drops the identity when cleared, leaving the rest of the context', () => {
		const params = new URLSearchParams('side=runner&identity=esa_afontov_eco_insurrectionist');

		expect(createHref({ identity: null }, params)).toBe('/decklist/create?side=runner');
	});
});

describe('decklistNav', () => {
	it('keeps params set with replaceState, such as the view', () => {
		vi.stubGlobal('location', {
			href: 'http://localhost/decklist/create?side=corp&view=table'
		});

		decklistNav.selectFormat('eternal');

		expect(vi.mocked(goto).mock.lastCall?.[0].toString()).toBe(
			'http://localhost/decklist/create?side=corp&view=table&format=eternal'
		);
		vi.unstubAllGlobals();
	});
});
