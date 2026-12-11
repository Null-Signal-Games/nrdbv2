import { getCardsByIds } from '$lib/cards';
import { NRDB_API_URL } from '$lib/constants';
import type { Card, CollectionResponse, Restriction } from '$lib/types';

export type CardView = 'list' | 'grid';

export interface RestrictionList {
	id: string;
	slug: string;
	name: string;
	active: boolean;
	format_id: string;
	date_start: string;
	point_limit: number | null;
	banned_subtypes: string[];
	cards: Record<string, Record<string, number>>;
}

export interface ListedCard {
	id: string;
	values: Record<string, number>;
	card: Card | undefined;
	title: string;
}

export interface VerdictGroup {
	id: string;
	label: string;
	cards: ListedCard[];
}

const VERDICT_RULES: { key: string; label: (value: number) => string }[] = [
	{ key: 'banned', label: () => 'Banned' },
	{ key: 'points', label: (value) => (value === 1 ? '1 Point' : `${value} Points`) },
	{ key: 'restricted', label: () => 'Restricted' },
	{ key: 'global_penalty', label: () => 'Identity Influence Reduction' },
	{ key: 'universal_faction_cost', label: (value) => `${value} Universal Influence` }
];

export function group_by_verdict(cards: ListedCard[]): VerdictGroup[] {
	return VERDICT_RULES.flatMap(({ key, label }) => {
		const groups = new Map<number, ListedCard[]>();

		cards.forEach((card) => {
			const value = card.values[key];
			if (!value) return;

			const group = groups.get(value) ?? [];
			group.push(card);
			groups.set(value, group);
		});

		return Array.from(groups)
			.sort(([a], [b]) => b - a)
			.map(([value, group_cards]) => ({
				id: `${key}-${value}`,
				label: label(value),
				cards: group_cards
			}));
	});
}

export function get_listed_cards(
	restriction: RestrictionList,
	cards_by_id: Record<string, Card | undefined>
): ListedCard[] {
	return Object.entries(restriction.cards)
		.map(([id, values]): ListedCard => {
			const card = cards_by_id[id];
			return { id, values, card, title: card?.attributes.title ?? id };
		})
		.sort((a, b) => a.title.localeCompare(b.title));
}

function card_verdicts(verdicts: Restriction['attributes']['verdicts']) {
	const cards: Record<string, Record<string, number>> = {};

	(['banned', 'restricted', 'global_penalty'] as const).forEach((key) => {
		verdicts[key].forEach((id) => {
			(cards[id] ??= {})[key] = 1;
		});
	});

	(['points', 'universal_faction_cost'] as const).forEach((key) => {
		Object.entries(verdicts[key]).forEach(([id, value]) => {
			(cards[id] ??= {})[key] = value;
		});
	});

	return cards;
}

function slug_for(id: string, date_start: string) {
	const slug = id.replaceAll('_', '-');
	// Normal restriction IDs carry their official YY-MM version. Older IDs do not, so add their effective YY-MM to keep their slugs unique and stable
	if (/\b\d{2}-\d{2}\b/.test(slug)) return slug;
	if (date_start.length < 7) return slug;

	const yy = date_start.slice(2, 4);
	const mm = date_start.slice(5, 7);
	return `${slug}-${yy}-${mm}`;
}

function effective_date(list: RestrictionList) {
	return list.date_start.slice(0, 10);
}

export function restriction_heading(restriction: Pick<RestrictionList, 'name' | 'date_start'>): {
	title: string;
	month: string | null;
} {
	const version = /(.+?)\s+(\d{2,4})[.-](\d{2})$/.exec(restriction.name.trim());

	if (version) {
		const [, title, version_year, version_month] = version;
		const year = version_year.length === 2 ? `20${version_year}` : version_year;
		return { title: title.trim(), month: `${year}-${version_month}` };
	}

	const month = restriction.date_start.length >= 7 ? restriction.date_start.slice(0, 7) : null;

	return { title: restriction.name, month };
}

export function create_restriction_list({ id, attributes }: Restriction): RestrictionList {
	return {
		id,
		slug: slug_for(id, attributes.date_start),
		name: attributes.name.replace(/ \(active\)$/i, '').trim(),
		active: false,
		format_id: attributes.format_id,
		date_start: attributes.date_start,
		point_limit: attributes.point_limit,
		banned_subtypes: attributes.banned_subtypes,
		cards: card_verdicts(attributes.verdicts)
	};
}

export function create_restriction_lists(
	restrictions: Restriction[],
	today = new Date().toISOString().slice(0, 10)
): RestrictionList[] {
	const lists = restrictions
		// The API also stores copies of classic Startup and Sunset lists under Standard.
		.filter(({ attributes }) => {
			if (attributes.format_id !== 'standard') return true;
			const lower = attributes.name.toLowerCase();
			return !lower.startsWith('startup') && !lower.startsWith('sunset');
		})
		.map(create_restriction_list);

	const latest_by_format = new Map<string, RestrictionList>();

	lists.forEach((list) => {
		const date = effective_date(list);
		if (date > today) return;

		const current = latest_by_format.get(list.format_id);
		const current_date = current ? effective_date(current) : '';
		if (!current || date > current_date || (date === current_date && list.id < current.id)) {
			latest_by_format.set(list.format_id, list);
		}
	});

	lists.forEach((list) => {
		list.active = latest_by_format.get(list.format_id) === list;
	});

	return lists;
}

export async function load_restriction_cards(
	restrictions: readonly RestrictionList[],
	fetch: typeof globalThis.fetch
) {
	const card_ids = [...new Set(restrictions.flatMap((list) => Object.keys(list.cards)))];
	const cards_by_id: Record<string, Card | undefined> = {};
	if (card_ids.length === 0) return cards_by_id;

	try {
		const local_cards = await getCardsByIds(card_ids);
		local_cards.forEach((card) => {
			cards_by_id[card.id] = card;
		});
	} catch (error) {
		console.warn('Unable to load restriction cards from the local database', error);
	}

	const missing_ids = card_ids.filter((id) => !cards_by_id[id]);

	if (missing_ids.length > 0) {
		const url = new URL(`${NRDB_API_URL}/cards`);
		url.searchParams.set('filter[id]', missing_ids.join(','));
		url.searchParams.set('page[size]', String(missing_ids.length));

		try {
			const response = await fetch(url);
			if (!response.ok) throw new Error(`HTTP ${response.status}`);
			const collection: CollectionResponse<Card> = await response.json();
			collection.data.forEach((card) => {
				cards_by_id[card.id] = card;
			});
		} catch (error) {
			console.warn('Unable to load missing restriction cards from the API', error);
		}
	}

	return cards_by_id;
}
