import { describe, it, expect /* vi */ } from 'vitest';
import {
	export_format,
	group_cards_by_type,
	match_decklist_text_urls,
	parse_decklist_url,
	/* print, download_file, */ validate_markdown
} from './utils';
import { CARNIVORE, CONDUIT, COOKBOOK, SURE_GAMBLE } from './cards.fixture';
import { createMockCard, create_mock_deck } from './test-helpers';
import { APP_URL } from '$lib/constants';
import type { FileFormat, Set as CardSet } from './types';
// import { format } from './paraglide/messages';

describe('group_cards_by_type', () => {
	it('orders groups by the canonical card type order, not input order', () => {
		const groups = group_cards_by_type([COOKBOOK, CONDUIT, CARNIVORE, SURE_GAMBLE]);

		expect(groups.map((group) => group.type)).toEqual([
			'event',
			'hardware',
			'program',
			'resource'
		]);
	});
});

describe('export_format', async () => {
	const decklist = await create_mock_deck();
	const data_formatted = (format: FileFormat) => export_format(decklist, format, []);

	it('should export decklist in JSON format', () => {
		const result = JSON.stringify(data_formatted('json'), null, 2);
		expect(() => JSON.parse(result)).not.toThrow();
	});

	it('should export decklist in Markdown format', () => {
		const result = data_formatted('md');
		expect(validate_markdown(result as string)).toBe(true);
	});

	it('should export decklist in plain text format', () => {
		const identity = createMockCard('identity-1', 'Test Identity', ['core'], {
			card_type_id: 'corp_identity',
			faction_id: 'jinteki',
			influence_limit: 15,
			minimum_deck_size: 45,
			card_set_ids: ['honor_and_profit'],
			card_set_names: ['Honor and Profit']
		});

		const agenda = createMockCard('agenda-1', 'Test Agenda', ['core'], {
			card_type_id: 'agenda',
			faction_id: 'jinteki',
			agenda_points: 2,
			card_set_ids: ['system_gateway', 'core_set'],
			card_set_names: ['System Gateway', 'Core Set']
		});

		const ice = createMockCard('ice-1', 'Test Ice', ['core'], {
			card_type_id: 'ice',
			faction_id: 'weyland_consortium',
			influence_cost: 1,
			card_set_ids: ['double_time'],
			card_set_names: ['Double Time']
		});

		const set = (id: string, name: string, date_release: string) =>
			({ id, type: 'card_sets', attributes: { name, date_release } }) as CardSet;
		const sets = [
			set('core_set', 'Core Set', '2012-09-06'),
			set('double_time', 'Double Time', '2013-12-06'),
			set('honor_and_profit', 'Honor and Profit', '2014-05-02'),
			set('system_gateway', 'System Gateway', '2021-03-15')
		];

		const decklist = {
			id: 'deck-1',
			type: 'decklists',
			attributes: {
				name: 'Test Deck',
				identity_card_id: 'identity-1',
				card_slots: { 'agenda-1': 3, 'ice-1': 2 },
				num_cards: 5,
				influence_spent: 0
			}
		};

		const result = export_format(decklist, 'txt', [identity, agenda, ice], sets);

		expect(result).toBe(
			[
				// `${APP_URL}decklist/deck-1`,
				'Test Deck',
				'Identity: Test Identity (Honor and Profit)',
				'',
				'Agenda (3)',
				'3x Test Agenda (Core Set)',
				'',
				'Ice (2)',
				'2x Test Ice (Double Time) ••',
				'',
				'2 influence spent (max 15, available 13)',
				'6 agenda points (between 20 and 21)',
				'5 cards (min 45)',
				'Cards up to Honor and Profit'
			].join('\n')
		);
	});

	it('should export decklist in Jinteki.net format', () => {
		const identity = createMockCard('identity-1', 'Test Identity', ['core'], {
			card_type_id: 'corp_identity',
			latest_printing_id: '05003'
		});

		const agenda = createMockCard('agenda-1', 'Test Agenda', ['core'], {
			card_type_id: 'agenda'
		});

		const ice = createMockCard('ice-1', 'Test Ice', ['core'], {
			card_type_id: 'ice'
		});

		const decklist = {
			id: 'deck-1',
			type: 'decklists',
			attributes: {
				name: 'Test Deck',
				identity_card_id: 'identity-1',
				card_slots: { 'agenda-1': 3, 'ice-1': 2 },
				num_cards: 5,
				influence_spent: 0
			}
		};

		const result = export_format(decklist, 'jinteki.net', [identity, agenda, ice]);

		expect(result).toBe(
			[
				';; identity-code: 05003',
				';; title: Test Deck',
				`;; notes: ${APP_URL}decklist/deck-1`,
				'',
				'3 Test Agenda',
				'2 Test Ice'
			].join('\n')
		);
	});
});

/*
describe('download_file', () => {
    it('downloads a file with .json extension', () => {
        // Mock anchor element
        const mockClick = vi.fn();
        const mockAnchor = {
            set href(val) { this._href = val; },
            get href() { return this._href; },
            set download(val) { this._download = val; },
            get download() { return this._download; },
            click: mockClick,
            style: {},
        };
        const createElementSpy = vi.spyOn(document, 'createElement').mockImplementation((tag) => {
            if (tag === 'a') return mockAnchor;
            // @ts-ignore
            return document.createElement.original ? document.createElement.original(tag) : document.createElement(tag);
        });
        // Mock appendChild and removeChild
        const appendChildSpy = vi.spyOn(document.body, 'appendChild').mockImplementation(() => {});
        const removeChildSpy = vi.spyOn(document.body, 'removeChild').mockImplementation(() => {});
        // Mock URL.createObjectURL
        const createObjectURLSpy = vi.spyOn(URL, 'createObjectURL').mockImplementation(() => 'blob:url');

        download_file('data', 'filename', 'json');

        expect(mockAnchor.download).toBe('filename.json');
        expect(mockClick).toHaveBeenCalled();

        // Restore mocks
        createElementSpy.mockRestore();
        appendChildSpy.mockRestore();
        removeChildSpy.mockRestore();
        createObjectURLSpy.mockRestore();
    });
});
*/

describe('parse_decklist_url', () => {
	it('matches /decklist/:id', () => {
		expect(parse_decklist_url('/decklist/1234')).toBe('1234');
	});

	it('matches /decklist/:id with a trailing slash', () => {
		expect(parse_decklist_url('/decklist/1234/')).toBe('1234');
	});

	it('matches locale-prefixed decklist paths', () => {
		expect(parse_decklist_url('/en/decklist/1234')).toBe('1234');
		expect(parse_decklist_url('/de/decklist/1234')).toBe('1234');
	});

	it('matches absolute URLs, ignoring query and hash', () => {
		expect(parse_decklist_url('https://netrunnerdb.com/decklist/1234')).toBe('1234');
		expect(parse_decklist_url('https://netrunnerdb.com/de/decklist/1234?x=1#y')).toBe('1234');
	});

	it('matches classic URLs with a trailing slug', () => {
		expect(
			parse_decklist_url(
				'https://netrunnerdb.com/en/decklist/d4e61fda-0f30-4783-9320-513bc12ff190/proco-noco'
			)
		).toBe('d4e61fda-0f30-4783-9320-513bc12ff190');
	});

	it('ignores URLs on other hostnames', () => {
		expect(parse_decklist_url('https://example.com/decklist/1234')).toBeNull();
		expect(parse_decklist_url('https://netrunnerdb.com.evil.com/decklist/1234')).toBeNull();
	});

	it('ignores non-decklist URLs and reserved route segments', () => {
		expect(parse_decklist_url('/decklists')).toBeNull();
		expect(parse_decklist_url('/decklists/1234')).toBeNull();
		expect(parse_decklist_url('/card/1234')).toBeNull();
		expect(parse_decklist_url('/profile/1234')).toBeNull();
		expect(parse_decklist_url('/decklist/create')).toBeNull();
	});

	it('ignores unknown locale prefixes and invalid URLs', () => {
		expect(parse_decklist_url('/xx/decklist/1234')).toBeNull();
		expect(parse_decklist_url('')).toBeNull();
		expect(parse_decklist_url('http://[')).toBeNull();
	});
});

describe('match_decklist_text_urls', () => {
	it('finds bare decklist URLs inside prose, ignoring surrounding punctuation', () => {
		const text =
			'Inspired by the ProCo NoCo deck (https://netrunnerdb.com/en/decklist/d4e61fda-0f30-4783-9320-513bc12ff190/proco-noco), I could not say no!';

		expect(match_decklist_text_urls(text)).toEqual([
			{
				url: 'https://netrunnerdb.com/en/decklist/d4e61fda-0f30-4783-9320-513bc12ff190/proco-noco',
				decklist_id: 'd4e61fda-0f30-4783-9320-513bc12ff190',
				index: 33
			}
		]);
	});

	it('finds URLs and trims sentence punctuation', () => {
		const text =
			'Building on https://netrunnerdb.com/decklist/4ef35b23-5966-41a0-a22c-735541d4f3b4.';

		expect(match_decklist_text_urls(text)).toEqual([
			{
				url: 'https://netrunnerdb.com/decklist/4ef35b23-5966-41a0-a22c-735541d4f3b4',
				decklist_id: '4ef35b23-5966-41a0-a22c-735541d4f3b4',
				index: 12
			}
		]);
	});

	it('finds multiple URLs with correct indices', () => {
		const text =
			'https://netrunnerdb.com/decklist/first-deck and https://netrunnerdb.com/de/decklist/second-deck';

		const matches = match_decklist_text_urls(text);

		expect(matches.map((match) => match.decklist_id)).toEqual(['first-deck', 'second-deck']);
		expect(text.slice(matches[0].index, matches[0].index + matches[0].url.length)).toBe(
			'https://netrunnerdb.com/decklist/first-deck'
		);
		expect(text.slice(matches[1].index, matches[1].index + matches[1].url.length)).toBe(
			'https://netrunnerdb.com/de/decklist/second-deck'
		);
	});

	it('ignores internal URLs that are not decklists', () => {
		expect(
			match_decklist_text_urls('See https://netrunnerdb.com/card/sure_gamble for details.')
		).toEqual([]);
	});
});
