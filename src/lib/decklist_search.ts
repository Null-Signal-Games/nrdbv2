import type { DecklistCatalog } from './identities';
import type { Card, FactionIds, SidesIds } from './types';

export const PAGE_SIZE = 20;

const DECKLISTS_PATH = '/decklists';

export interface DecklistSearch {
	side: SidesIds | null;
	factions: FactionIds[];
	with: Card['id'][];
	without: Card['id'][];
	author: string;
	name: string;
	page: number;
}

const list = (params: URLSearchParams, key: string): string[] =>
	params.get(key)?.split(',').filter(Boolean) ?? [];

export const readSearch = (params: URLSearchParams): DecklistSearch => {
	const side = params.get('side');

	return {
		side: side === 'corp' || side === 'runner' ? side : null,
		factions: list(params, 'faction') as FactionIds[],
		with: list(params, 'with'),
		without: list(params, 'without'),
		author: params.get('author')?.trim() ?? '',
		name: params.get('name')?.trim() ?? '',
		page: Math.max(1, Math.floor(Number(params.get('page'))) || 1)
	};
};

export const emptySearch = (): DecklistSearch => readSearch(new URLSearchParams());

export const searchHref = (search: DecklistSearch): string => {
	const params = new URLSearchParams();
	const set = (key: string, value: string) => {
		if (value) params.set(key, value);
	};

	set('side', search.side ?? '');
	set('faction', search.factions.join(','));
	set('with', search.with.join(','));
	set('without', search.without.join(','));
	set('author', search.author);
	set('name', search.name);
	if (search.page > 1) set('page', String(search.page));

	const query = params.toString();

	return query ? `${DECKLISTS_PATH}?${query}` : DECKLISTS_PATH;
};

const factionSide = (catalog: DecklistCatalog, faction: FactionIds): SidesIds | undefined =>
	catalog.factions.find((candidate) => candidate.id === faction)?.attributes.side_id;

const toggle = <T>(values: T[], value: T, active: boolean): T[] => {
	const others = values.filter((item) => item !== value);
	return active ? [...others, value] : others;
};

export const selectSide = (
	search: DecklistSearch,
	side: SidesIds,
	catalog: DecklistCatalog | null
): DecklistSearch => {
	if (search.side === side) return { ...search, side: null, page: 1 };

	if (!catalog) return { ...search, side, page: 1 };

	const offSide = new Set(
		[...catalog.factions, ...catalog.cards]
			.filter((entry) => entry.attributes.side_id !== side)
			.map((entry) => entry.id)
	);

	return {
		...search,
		side,
		factions: search.factions.filter((faction) => !offSide.has(faction)),
		with: search.with.filter((id) => !offSide.has(id)),
		page: 1
	};
};

export const searchedSide = (search: DecklistSearch, catalog: DecklistCatalog): SidesIds | null => {
	if (search.side) return search.side;

	const sides = new Set(
		search.factions.map((faction) => factionSide(catalog, faction)).filter(Boolean)
	);

	return sides.size === 1 ? ([...sides][0] ?? null) : null;
};

export const apiParams = (
	search: DecklistSearch,
	catalog: DecklistCatalog | null
): URLSearchParams => {
	const params = new URLSearchParams({
		'page[size]': String(PAGE_SIZE),
		'page[number]': String(search.page),
		sort: '-created_at'
	});

	if (search.factions.length > 0) {
		params.set('filter[faction_id]', search.factions.join(','));
	} else if (search.side) {
		params.set('filter[side_id]', search.side);
	}

	const identityIds = new Set(catalog?.cards.map((card) => card.id));
	const identityCards = search.with.filter((id) => identityIds.has(id));
	const otherCards = search.with.filter((id) => !identityIds.has(id));

	if (identityCards.length > 0) params.set('filter[identity_card_id]', identityCards.join(','));
	if (otherCards.length > 0) params.set('filter[card_id]', otherCards.join(','));

	if (search.without.length > 0) params.set('filter[exclude_card_id]', search.without.join(','));

	if (search.author) params.set('filter[user_id][match]', search.author);
	if (search.name) params.set('filter[name][match]', search.name);

	return params;
};

export const setCard = (
	search: DecklistSearch,
	id: Card['id'],
	mode: 'with' | 'without' | null
): DecklistSearch => ({
	...search,
	with: toggle(search.with, id, mode === 'with'),
	without: toggle(search.without, id, mode === 'without'),
	page: 1
});
