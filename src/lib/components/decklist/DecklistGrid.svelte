<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import { card_types } from '$lib/i18n';
	import type { Card, CardGroup } from '$lib/types';
	import { openCardModal } from '$lib/store';
	import GridStack from './DecklistGridStack.svelte';
	import { buildDeckGridModel } from '$lib/components/decklist/grid';
	import type { CardSlots } from '$lib/model/card_slots';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		readonly groups: readonly CardGroup[];
		readonly cardSlots: CardSlots;
		readonly on_open_card?: (card: Card) => void;
	}

	let { groups, cardSlots, on_open_card = openCardModal }: Props = $props();

	const model = $derived(buildDeckGridModel({ groups, cardSlots }));

	const accessibleName = (card: Card, copies: number): string =>
		`${card.attributes.title}, ${copies} ${copies === 1 ? m.copy() : m.copies()}`;
</script>

<div class="deck-grid">
	{#each model as group (group.type)}
		<section class="deck-grid__group">
			<header class="deck-grid__header">
				<Icon name={group.type} size="sm" />
				<h4>{card_types[group.type]} ({group.totalCopies})</h4>
			</header>

			<ul class="deck-grid__track">
				{#each group.items as item (item.card.id)}
					<li class="deck-grid__cell">
						<button
							type="button"
							class="deck-grid__card"
							aria-haspopup="dialog"
							aria-label={accessibleName(item.card, item.copies)}
							onclick={() => on_open_card(item.card)}
						>
							<GridStack card={item.card} copies={item.copies} />
						</button>
					</li>
				{/each}
			</ul>
		</section>
	{/each}
</div>

<style>
	.deck-grid {
		--grid-card-width: 120px;

		display: grid;
		gap: var(--space-4);
	}

	.deck-grid__group {
		display: grid;
		gap: var(--space-4);
	}

	.deck-grid__header {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.deck-grid__header h4 {
		margin: 0;
	}

	.deck-grid__track {
		display: grid;
		grid-template-columns: repeat(auto-fill, var(--grid-card-width));
		row-gap: var(--space-6);
		column-gap: var(--space-4);
		justify-content: start;
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.deck-grid__cell,
	.deck-grid__card {
		inline-size: var(--grid-card-width);
	}

	.deck-grid__card {
		display: block;
		padding: 0;
		border: 0;
		border-radius: var(--card-radius);
		background: transparent;
		color: inherit;
		cursor: pointer;
	}

	@media (prefers-contrast: no-preference) {
		.deck-grid__card:where(:hover, :focus) :global(.quantity) {
			opacity: 0;
		}
	}

	.deck-grid__card:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: 4px;
	}
</style>
