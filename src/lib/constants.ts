import { m } from '$lib/paraglide/messages.js';
import { localizeHref } from '$lib/paraglide/runtime.js';
import type { CardTypeIds, FactionIds, Formats } from './types';
import type { SearchMode } from './search';

const NRDB_API = 'https://api.netrunnerdb.com/api/v3';
const NRDB_API_PREVIEW = 'https://api-preview.netrunnerdb.com/api/v3';

export const APP_NAME = 'NetrunnerDB';
export const APP_URL = 'https://netrunnerdb.com/';
export const NRDB_IMAGE_URL = 'https://card-images.netrunnerdb.com/v2';
export const NRDB_API_URL = `${NRDB_API}/public`;
export const NRDB_PRIVATE_API_URL = `${NRDB_API_PREVIEW}/private`;
export const NRDB_CLASSIC_URL = 'https://netrunnerdb.com/en';
export const NRDB_SQLITE_NAME = 'netrunnerdb.sqlite3';
export const CURRENT_SQLITE_URL_FILENAME = 'current_sqlite_url';
export const NRDB_CACHE_COOKIE = 'nrdb_cache';
export const SEARCH_LIMIT = 20;

export const SEARCH_MODE_OPTIONS: { value: SearchMode; label: string }[] = [
	{ value: 'interpreted', label: 'Interpreted' },
	{ value: 'literal', label: 'Literal' }
];

export const NAVIGATION_GROUPS = [
	{
		title: 'Browse',
		items: [
			{
				title: m.sets(),
				url: localizeHref('/sets')
			},
			{
				title: m.cycles(),
				url: localizeHref('/cycles')
			},
			{
				title: m.factions(),
				url: localizeHref('/factions')
			},
			{
				title: m.formats(),
				url: localizeHref('/formats')
			},
			{
				title: m.restrictions(),
				url: localizeHref('/restrictions')
			},
			{
				title: m.illustrators(),
				url: localizeHref('/illustrators')
			}
		]
	},
	{
		title: 'Community',
		items: [
			{
				title: m.decklists(),
				url: localizeHref('/decklists')
			},
			{
				title: m.reviews(),
				url: localizeHref('/reviews')
			},
			{
				title: m.rulings(),
				url: localizeHref('/rulings')
			}
		]
	},
	{
		title: 'You',
		items: [
			{
				title: m.my_decks(),
				url: localizeHref('/decks')
			}
		]
	}
];

export const PRIMARY_NAVIGATION = [
	{
		title: m.cards(),
		url: localizeHref('/search')
	},
	{
		title: 'Decks',
		url: localizeHref('/decklists')
	},
	{
		title: 'Build',
		url: localizeHref('/decklist/create')
	}
];

export const CORP_CARD_TYPES: CardTypeIds[] = ['agenda', 'asset', 'ice', 'operation', 'upgrade'];

export const RUNNER_CARD_TYPES: CardTypeIds[] = ['event', 'hardware', 'program', 'resource'];

export const CARD_TYPE_ORDER = {
	runner_identity: 0,
	corp_identity: 1,
	event: 2,
	hardware: 3,
	program: 4,
	resource: 5,
	agenda: 6,
	asset: 7,
	operation: 8,
	upgrade: 9,
	ice: 10
} satisfies Record<CardTypeIds, number>;

export const CARD_TYPES = (
	[
		...CORP_CARD_TYPES,
		...RUNNER_CARD_TYPES,
		'corp_identity',
		'runner_identity'
	] satisfies CardTypeIds[]
).sort();

export const FORMATS: Formats[] = [
	'eternal',
	'ram',
	'snapshot',
	'standard',
	'startup',
	'system_gateway'
];

export const FACTIONS: FactionIds[] = [
	'anarch',
	'criminal',
	'shaper',
	'adam',
	'apex',
	'sunny_lebeau',
	'haas_bioroid',
	'jinteki',
	'nbn',
	'weyland_consortium',
	'neutral_corp',
	'neutral_runner'
];
