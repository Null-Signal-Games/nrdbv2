import { beforeEach, describe, expect, it, vi } from 'vitest';

const sql = vi.hoisted(() => vi.fn());
vi.mock('./sqlite', () => ({ sql }));
vi.mock('./adapter', () => ({
	adaptCard: (row: { id: string }) => row,
	adaptFaction: (row: { id: string }) => row
}));

import { resolveBuilderCatalog } from './builder_catalog';

const full_catalog = () => ({
	factions: [],
	cards: [],
	side_cards: [],
	active_card_pool_ids: { standard: 'pool' }
});

describe('resolveBuilderCatalog', () => {
	beforeEach(() => {
		sql.mockReset().mockImplementation(async (strings: TemplateStringsArray) => {
			const query = strings.join('');
			if (query.includes('FROM factions')) return [{ id: 'anarch' }];
			if (query.includes('FROM formats'))
				return [{ format_id: 'standard', card_pool_id: 'pool' }];
			if (query.includes('side_id =')) return [{ id: 'card' }];
			return [{ id: 'identity', side_id: 'runner' }];
		});
	});

	it('returns data untouched when every catalog field is present', async () => {
		const data = { deck: 'd1', ...full_catalog() };
		await expect(resolveBuilderCatalog(data, 'identity')).resolves.toBe(data);
		expect(sql).not.toHaveBeenCalled();
	});

	it.each(['factions', 'cards', 'side_cards', 'active_card_pool_ids'] as const)(
		'loads from sqlite when %s is missing',
		async (field) => {
			const data: Record<string, unknown> = { deck: 'd1', ...full_catalog() };
			delete data[field];

			const result = await resolveBuilderCatalog(data, 'identity');

			expect(result).toMatchObject({
				deck: 'd1',
				side_cards: [{ id: 'card' }],
				active_card_pool_ids: { standard: 'pool' }
			});
		}
	);
});
