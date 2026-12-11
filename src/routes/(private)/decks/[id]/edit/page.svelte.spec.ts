import { page } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it, vi } from 'vitest';
import { privateDeck as deck, cards } from '../../../../../stories/decklist.fixture';
import EditDeck from './+page.svelte';

vi.mock('$lib/sqlite', () => ({ sql: vi.fn().mockResolvedValue([]) }));
vi.mock('$lib/printings', () => ({ getPrintingById: vi.fn().mockResolvedValue(null) }));

const render_edit = () =>
	render(EditDeck, {
		form: null,
		data: {
			locale: 'en' as const,
			session: null,
			deck,
			cards: [],
			factions: [],
			side_cards: cards,
			active_card_pool_ids: {}
		}
	});

describe('edit deck', () => {
	it('starts from the saved deck', async () => {
		await render_edit();

		await expect
			.element(page.getByRole('textbox', { name: 'Deck name' }))
			.toHaveValue('Brutal Efficiency');
		await expect
			.element(page.getByRole('button', { name: 'Hedge Fund, 3 copies' }))
			.toBeVisible();
		await expect.element(page.getByRole('button', { name: 'Sign in to save' })).toBeVisible();
	});
});
