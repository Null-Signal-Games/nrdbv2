import { describe, expect, it } from 'vitest';
import {
	apiParams,
	emptySearch,
	readSearch,
	searchedSide,
	searchHref,
	selectSide,
	setCard,
	type DecklistSearch
} from './decklist_search';
import type { DecklistCatalog } from './identities';
import { createMockCard } from './test-helpers';
import type { Faction, FactionIds, SidesIds } from './types';

const faction = (id: FactionIds, side_id: SidesIds): Faction =>
	({ id, attributes: { side_id } }) as unknown as Faction;

const identity = (id: string, faction_id: FactionIds, side_id: SidesIds) =>
	createMockCard(id, id, ['core'], { faction_id, side_id, card_type_id: `${side_id}_identity` });

const catalog: DecklistCatalog = {
	factions: [
		faction('haas_bioroid', 'corp'),
		faction('jinteki', 'corp'),
		faction('shaper', 'runner'),
		faction('anarch', 'runner')
	],
	cards: [
		identity('hb_1', 'haas_bioroid', 'corp'),
		identity('jin_1', 'jinteki', 'corp'),
		identity('sha_1', 'shaper', 'runner')
	],
	active_card_pool_ids: {}
};

const search = (overrides: Partial<DecklistSearch> = {}): DecklistSearch => ({
	...emptySearch(),
	...overrides
});

describe('readSearch and searchHref', () => {
	it('round-trips every field', () => {
		const href =
			'/decklists?side=corp&faction=shaper%2Canarch&with=a%2Cb&without=c&author=zh&name=bugs&page=3';
		const parsed = readSearch(new URL(href, 'https://x').searchParams);

		expect(parsed).toEqual({
			side: 'corp',
			factions: ['shaper', 'anarch'],
			with: ['a', 'b'],
			without: ['c'],
			author: 'zh',
			name: 'bugs',
			page: 3
		});
		expect(searchHref(parsed)).toBe(href);
	});

	it('drops unknown and empty values', () => {
		const parsed = readSearch(new URLSearchParams('side=both&page=-2&with=,&author=%20'));

		expect(parsed).toEqual(emptySearch());
		expect(searchHref(parsed)).toBe('/decklists');
	});
});

describe('selectSide', () => {
	it('clears the side when selecting it again', () => {
		const result = selectSide(
			search({ side: 'runner', factions: ['shaper'] }),
			'runner',
			catalog
		);

		expect(result).toMatchObject({ side: null, factions: ['shaper'] });
	});

	it('drops the other side and resets the page', () => {
		const result = selectSide(
			search({
				factions: ['shaper', 'jinteki'],
				with: ['sha_1', 'hedge_fund', 'jin_1'],
				page: 5
			}),
			'corp',
			catalog
		);

		expect(result).toEqual(
			search({ side: 'corp', factions: ['jinteki'], with: ['hedge_fund', 'jin_1'] })
		);
	});

	it('drops the other side factions without a catalog', () => {
		const result = selectSide(
			search({ factions: ['shaper', 'jinteki'], with: ['sha_1'] }),
			'corp',
			null
		);

		expect(result).toEqual(search({ side: 'corp', factions: ['jinteki'], with: ['sha_1'] }));
	});
});

describe('searchedSide', () => {
	it('uses the side, else the single side of the factions', () => {
		expect(searchedSide(search({ side: 'corp', factions: ['shaper'] }), catalog)).toBe('corp');
		expect(searchedSide(search({ factions: ['anarch'] }), catalog)).toBe('runner');
		expect(searchedSide(search({ factions: ['shaper', 'jinteki'] }), catalog)).toBeNull();
		expect(searchedSide(search(), catalog)).toBeNull();
	});
});

describe('setCard', () => {
	it('moves a card between with and without', () => {
		const withCard = setCard(search(), 'a', 'with');
		const withoutCard = setCard(withCard, 'a', 'without');

		expect(withCard).toMatchObject({ with: ['a'], without: [] });
		expect(withoutCard).toMatchObject({ with: [], without: ['a'] });
		expect(setCard(withoutCard, 'a', null)).toMatchObject({ with: [], without: [] });
	});
});

describe('apiParams', () => {
	const filters = (value: DecklistSearch, catalogOverride: DecklistCatalog | null = catalog) =>
		Object.fromEntries(
			[...apiParams(value, catalogOverride)].filter(([key]) => key.startsWith('filter'))
		);

	it('pages newest first', () => {
		expect(Object.fromEntries(apiParams(search({ page: 2 }), catalog))).toEqual({
			'page[size]': '20',
			'page[number]': '2',
			sort: '-created_at'
		});
	});

	it('uses factions before the side', () => {
		expect(filters(search({ side: 'corp' }))).toEqual({ 'filter[side_id]': 'corp' });
		expect(filters(search({ side: 'corp', factions: ['jinteki', 'shaper'] }))).toEqual({
			'filter[faction_id]': 'jinteki,shaper'
		});
	});

	it('maps identities, cards, exclusions, author and name', () => {
		expect(
			filters(
				search({
					with: ['sha_1', 'hb_1', 'a', 'b'],
					without: ['c'],
					author: 'zh',
					name: 'bugs'
				})
			)
		).toEqual({
			'filter[identity_card_id]': 'sha_1,hb_1',
			'filter[card_id]': 'a,b',
			'filter[exclude_card_id]': 'c',
			'filter[user_id][match]': 'zh',
			'filter[name][match]': 'bugs'
		});
	});

	it('treats every card as a plain card without a catalog', () => {
		expect(filters(search({ with: ['sha_1', 'a'] }), null)).toEqual({
			'filter[card_id]': 'sha_1,a'
		});
	});
});
