import type { Card, CardGroup, Decklist, FileFormat, Set as CardSet } from '$lib/types';

import { APP_URL, CARD_TYPE_ORDER, NRDB_API_URL } from '$lib/constants';
import { card_types } from '$lib/i18n';
import { locales } from '$lib/paraglide/runtime';
import { computeDeckStats, influenceFor } from '$lib/components/decklist/deck_stats';

export const isCurrentPath = (pathname: string, url: string): boolean => {
	const normalize = (path: string) => path.replace(/\/$/, '') || '/';

	return normalize(pathname) === normalize(url);
};

const APEX_DOMAIN = new URL(APP_URL).hostname;

export const parse_decklist_url = (href: string): string | null => {
	if (!href) return null;

	try {
		const url = new URL(href, APP_URL);
		if (url.hostname !== APEX_DOMAIN) return null;

		const segments = url.pathname.split('/').filter(Boolean);
		if (locales.includes(segments[0] as (typeof locales)[number])) segments.shift();

		const [route, id] = segments;

		if (route !== 'decklist' || !id || id === 'create') return null;

		return decodeURIComponent(id);
	} catch {
		return null;
	}
};

const inline_nrdb_url_pattern = new RegExp(`https?:\\/\\/${APEX_DOMAIN}\\/[^\\s<>"'()]+`, 'gi');

export interface DecklistTextUrl {
	url: string;
	decklist_id: string;
	index: number;
}

export const match_decklist_text_urls = (text: string): DecklistTextUrl[] => {
	const matches: DecklistTextUrl[] = [];

	for (const match of text.matchAll(inline_nrdb_url_pattern)) {
		// Trim trailing punctuation that belongs to the sentence, not the URL
		const url = match[0].replace(/[.,;:!?]+$/, '');
		const decklist_id = parse_decklist_url(url);

		if (decklist_id) {
			matches.push({ url, decklist_id, index: match.index ?? 0 });
		}
	}

	return matches;
};

export const fetch_published_databases = (): Promise<string | null> => {
	return fetch(`${NRDB_API_URL}/published_databases`)
		.then((dbResponse) => {
			if (!dbResponse.ok) {
				console.log(`Failed to fetch published databases: ${dbResponse.status}`);
				return null;
			}
			return dbResponse.json();
		})
		.then((dbJson) => {
			if (!dbJson?.data || dbJson.data.length !== 1 || !dbJson.data[0].attributes?.url) {
				console.log(
					'Could not find a valid database URL in the published_databases response'
				);
				return null;
			}
			return dbJson.data[0].attributes.url;
		})
		.catch((err) => {
			console.error('Error fetching published databases:', err);
			return null;
		});
};

export const group_cards_by_type = (cards: Card[]): CardGroup[] => {
	const groups: CardGroup[] = cards.reduce((accumulator: CardGroup[], card: Card) => {
		if (!card?.attributes?.card_type_id) {
			return accumulator;
		}

		const type_id = card.attributes.card_type_id;

		const existing = accumulator.find((item) => item.type === type_id);

		if (!existing) {
			accumulator.push({ type: type_id, data: [card] });
		} else {
			existing.data.push(card);
		}

		return accumulator;
	}, []);

	return groups.sort(
		(left: CardGroup, right: CardGroup) =>
			CARD_TYPE_ORDER[left.type] - CARD_TYPE_ORDER[right.type]
	);
};

export const card_quantity = (decklist: Decklist, cards: CardGroup[]) => {
	return cards.reduce((accumulator: Record<string, number>, group: CardGroup) => {
		accumulator[group.type] = group.data
			.map((card: Card & { quantity?: number }) => {
				card.quantity = decklist.attributes.card_slots[card.id] || 0;
				return card;
			})
			.reduce(
				(sum: number, card: Card & { quantity?: number }) => sum + (card.quantity || 0),
				0
			);
		return accumulator;
	}, {});
};

export const format_date = (iso: string, options?: Intl.DateTimeFormatOptions) => {
	const date: Date = new Date(iso);
	const locale = navigator.language || 'en-US';

	return date.toLocaleDateString(locale, {
		year: 'numeric',
		month: 'long',
		day: 'numeric',
		// hour: 'numeric',
		// minute: 'numeric',
		// second: 'numeric'
		...options
	});
};

export const print = () => {
	window.print();
};

export const share = async (config: ShareData) => {
	try {
		await navigator.share({
			title: config.title,
			text: config.text,
			url: config.url
		});
	} catch (err) {
		console.error('Error sharing:', err);
	}
};

export const content_type: Record<FileFormat, string> = {
	json: 'application/json',
	txt: 'text/plain',
	md: 'text/markdown',
	'jinteki.net': 'text/plain'
};

export const validate_markdown = (data: string): boolean => {
	if (typeof data !== 'string') return false;

	const patterns = [
		/^\s{0,3}#{1,6} /m, // headings
		/```[\s\S]*?```/, // code blocks
		/^\s*([-*+] |\d+\. )/m, // lists
		/\*\*[^*]+\*\*/, // bold
		/\*[^*]+\*/, // italic
		/\[[^\]]+\]\([^)]+\)/, // links
		/^\s*> /m // blockquote
	];

	return patterns.some((re) => re.test(data));
};

// Decklist to Markdown formatter
const format_to_markdown = (data: Decklist, allCards: Card[]) => {
	// Only handle Decklist type
	if (!data || !data.attributes || !data.attributes.card_slots) {
		return 'Invalid decklist data';
	}
	const decklist = data;
	// Helper: Get card by id
	function getCardById(id: string) {
		return allCards.find((card) => card.id === id);
	}
	// Helper: Get set name by card
	function getSetName(card?: Card) {
		if (!card || !card.attributes.card_set_names || !card.attributes.card_set_names.length)
			return '';
		return card.attributes.card_set_names[card.attributes.card_set_names.length - 1];
	}
	// Helper: Get card type display name
	function getCardTypeDisplay(type: string) {
		return type.replace(/_/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());
	}
	// Helper: Get influence dots
	function getInfluenceDots(card?: Card, quantity: number = 0) {
		if (!card || !card.attributes.influence_cost) return '';
		return '●'.repeat(card.attributes.influence_cost * quantity);
	}
	// Helper: Get card link
	function getCardLink(card: Card) {
		return `https://netrunnerdb.com/en/card/${card.id}`;
	}
	// Helper: Get identity card
	function getIdentity(decklist: Decklist) {
		return getCardById(decklist.attributes.identity_card_id);
	}
	// Helper: Group cards by type
	function groupDeckCardsByType(decklist: Decklist) {
		const slots = decklist.attributes.card_slots;
		const cardsInDeck = Object.keys(slots)
			.map((id) => getCardById(id))
			.filter(Boolean);
		const groups: Partial<Record<string, Card[]>> = {};
		for (const card of cardsInDeck) {
			if (!card) continue;
			const type = card.attributes.card_type_id;
			if (!groups[type]) groups[type] = [];
			groups[type].push(card);
		}
		return groups;
	}
	const identity = getIdentity(decklist);
	const deckName = decklist.attributes.name;
	const deckTitle = `## ${deckName}`;
	const deckSubtitle = identity
		? `[${identity.attributes.title}](${getCardLink(identity)}) _(Core Set)_`
		: '';
	// Group cards by type
	const groups = groupDeckCardsByType(decklist);
	// Order of types for display
	const typeOrder = [
		'event',
		'hardware',
		'resource',
		'program',
		'agenda',
		'asset',
		'ice',
		'operation',
		'upgrade'
	];
	// Build markdown for each group
	const groupSections = [];
	for (const type of typeOrder) {
		if (!groups[type] || !groups[type].length) continue;
		// Sort cards alphabetically
		const cardsSorted = groups[type]
			.slice()
			.sort((a: Card, b: Card) => a.attributes.title.localeCompare(b.attributes.title));
		// Get total count for this type
		const total = cardsSorted.reduce(
			(sum: number, card: Card) => sum + (decklist.attributes.card_slots[card.id] || 0),
			0
		);
		let section = `### ${getCardTypeDisplay(type)} (${total})`;
		for (const card of cardsSorted) {
			const qty = decklist.attributes.card_slots[card.id] || 0;
			const setName = getSetName(card);
			const dots = getInfluenceDots(card, qty);
			section += `\n* ${qty}x [${card.attributes.title}](${getCardLink(card)}) _(${setName})_ ${dots}`;
		}
		groupSections.push(section);
	}
	// Influence, card count, etc.
	const influence = decklist.attributes.influence_spent;
	const minCards =
		identity && identity.attributes.minimum_deck_size
			? identity.attributes.minimum_deck_size
			: 0;
	const numCards = decklist.attributes.num_cards;
	const influenceLine = `${influence} influence spent (max ${influence}, available 0)`;
	const cardCountLine = `${numCards} cards (min ${minCards})`;
	// TODO: Cards up to set/cycle (not enough info here)
	const upToLine = `Cards up to ???`;
	// Decklist link (if available)
	const decklistLink = decklist.id
		? `Decklist [published on NetrunnerDB](https://netrunnerdb.com/en/decklist/${decklist.id}/${encodeURIComponent(deckName.replace(/\s+/g, '-').toLowerCase())}).`
		: '';
	return [
		deckTitle,
		'',
		deckSubtitle,
		'',
		...groupSections,
		'',
		influenceLine + '  ',
		cardCountLine + '  ',
		upToLine + '  ',
		'',
		decklistLink
	]
		.filter(Boolean)
		.join('\n');
};

const format_to_text = (
	decklist: Decklist,
	groups: CardGroup[],
	cards: Card[] = [],
	sets: CardSet[] = []
) => {
	if (!decklist || !decklist.attributes) {
		return 'Invalid decklist data';
	}

	function get_set_name(card: Card) {
		if (!card.attributes.card_set_names || !card.attributes.card_set_names.length) return '';

		return card.attributes.card_set_names[card.attributes.card_set_names.length - 1];
	}

	const count = card_quantity(decklist, groups);
	const identity = groups.find((group) => group.type.endsWith('_identity'))?.data[0];
	const lines = [
		// `${APP_URL}decklist/${decklist.id}`, // If we wanted to add the decklist URL at some point
		decklist.attributes.name
	];

	if (identity) {
		lines.push(`Identity: ${identity.attributes.title} (${get_set_name(identity)})`);
	}

	for (const group of groups) {
		if (group.type.endsWith('_identity')) continue;
		lines.push('', `${card_types[group.type]} (${count[group.type]})`);

		for (const card of group.data) {
			const quantity = decklist.attributes.card_slots[card.id] || 0;
			const influence = identity ? influenceFor(identity, card) * quantity : 0;
			const dots = influence > 0 ? ` ${'•'.repeat(influence)}` : '';
			lines.push(`${quantity}x ${card.attributes.title} (${get_set_name(card)})${dots}`);
		}
	}

	// Summary footer: influence, agenda points (corp), card count and legality
	if (identity) {
		const stats = computeDeckStats(identity, cards, decklist.attributes.card_slots);

		lines.push(
			'',
			stats.influence_limit === null
				? `${stats.influence_spent} influence spent`
				: `${stats.influence_spent} influence spent (max ${stats.influence_limit}, available ${stats.influence_limit - stats.influence_spent})`
		);

		if (stats.agenda_point_range) {
			const { min, max } = stats.agenda_point_range;
			lines.push(`${stats.agenda_points} agenda points (between ${min} and ${max})`);
		}

		lines.push(
			stats.minimum_deck_size === null
				? `${stats.card_count} cards`
				: `${stats.card_count} cards (min ${stats.minimum_deck_size})`
		);

		// `card_set_ids` is ordered to newest printing first, so the last array item is the original set
		const original_set_ids = new Set(
			cards
				.filter(
					(card) => card.id === identity.id || decklist.attributes.card_slots[card.id] > 0
				)
				.map((card) => card.attributes.card_set_ids?.at(-1))
				.filter(Boolean)
		);

		const latest_set = sets
			.filter((set) => original_set_ids.has(set.id))
			.sort((left, right) =>
				right.attributes.date_release.localeCompare(left.attributes.date_release)
			)[0];

		if (latest_set) {
			lines.push(`Cards up to ${latest_set.attributes.name}`);
		}
	}

	return lines.join('\n');
};

const format_to_jintekinet = (decklist: Decklist, groups: CardGroup[]) => {
	if (!decklist || !decklist.attributes) {
		return 'Invalid decklist data';
	}

	const identity = groups.find((group) => group.type.endsWith('_identity'))?.data[0];
	const lines = [
		`;; identity-code: ${identity?.attributes.latest_printing_id ?? ''}`,
		`;; title: ${decklist.attributes.name}`,
		`;; notes: ${APP_URL}decklist/${decklist.id}`,
		''
	];

	for (const group of groups) {
		if (group.type.endsWith('_identity')) continue;

		for (const card of group.data) {
			lines.push(`${decklist.attributes.card_slots[card.id] || 0} ${card.attributes.title}`);
		}
	}

	return lines.join('\n');
};

export const export_format = (
	data: object | object[],
	format: FileFormat,
	cards: Card[] = [],
	sets: CardSet[] = []
): unknown => {
	switch (format) {
		case 'json':
			return data;
		case 'txt':
			return format_to_text(data as Decklist, group_cards_by_type(cards), cards, sets);
		case 'md':
			return format_to_markdown(data as Decklist, cards);
		case 'jinteki.net':
			return format_to_jintekinet(data as Decklist, group_cards_by_type(cards));
	}
};

/**
 *
 * @param data string - you will need to format the data before passing it in using JSON.stringify() or similar
 * @param name string - name of the file without extension
 * @param extension - file extension, must be one of the FileFormat types
 */
export const download_file = (data: string, name: string, extension: FileFormat) => {
	const blob = new Blob([data], { type: content_type[extension] });
	const url = URL.createObjectURL(blob);
	const a = document.createElement('a');

	// Assign the URL to the anchor element and trigger a click to start the download
	a.href = url;
	a.download = `${name}.${extension}`;
	a.click();

	// Clean-up the URL object and remove the anchor element
	URL.revokeObjectURL(url);
	a.remove();
};
