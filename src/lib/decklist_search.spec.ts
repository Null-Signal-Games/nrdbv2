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
		const result = selectSide(search({ side: 'runner', factions: ['shaper'] }), 'runner');

		expect(result).toMatchObject({ side: null, factions: ['shaper'] });
	});

	it('drops the other side and resets the page', () => {
		const result = selectSide(
			search({
				factions: ['shaper', 'jinteki'],
				with: ['sha_1', 'hedge_fund', 'jin_1'],
				page: 5
			}),
			'corp'
		);

		expect(result).toEqual(
			search({
				side: 'corp',
				factions: ['jinteki'],
				with: ['sha_1', 'hedge_fund', 'jin_1']
			})
		);
	});
});

describe('searchedSide', () => {
	it('uses the side, else the single side of the factions', () => {
		expect(searchedSide(search({ side: 'corp', factions: ['shaper'] }))).toBe('corp');
		expect(searchedSide(search({ factions: ['anarch'] }))).toBe('runner');
		expect(searchedSide(search({ factions: ['shaper', 'jinteki'] }))).toBeNull();
		expect(searchedSide(search())).toBeNull();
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
	const filters = (value: DecklistSearch) =>
		Object.fromEntries([...apiParams(value)].filter(([key]) => key.startsWith('filter')));

	it('pages newest first', () => {
		expect(Object.fromEntries(apiParams(search({ page: 2 })))).toEqual({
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

	it('maps cards, exclusions, author and name', () => {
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
			'filter[card_id]': 'sha_1,hb_1,a,b',
			'filter[exclude_card_id]': 'c',
			'filter[user_id][match]': 'zh',
			'filter[name][match]': 'bugs'
		});
	});
});
