<script lang="ts">
	import type { Card } from '$lib/types';
	import { m } from '$lib/paraglide/messages.js';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import { isIdentity, type CardSlots } from '$lib/model/card_slots';

	interface Props {
		readonly cards: readonly Card[];
		readonly deck: CardSlots;
		readonly identity: Card['id'];
		readonly on_open_card: (card: Card) => void;
		readonly on_set_quantity: (card: Card, quantity: number) => void;
		readonly on_select_identity: (card: Card) => void;
	}

	let { cards, deck, identity, on_open_card, on_set_quantity, on_select_identity }: Props =
		$props();
</script>

<ul class="card-grid">
	{#each cards as card (card.id)}
		{@const quantity = deck[card.id] ?? 0}
		<li class="card-grid__cell">
			<button
				type="button"
				class="card-grid__card"
				aria-haspopup="dialog"
				aria-label={card.attributes.title}
				onclick={() => on_open_card(card)}
			>
				<CardImage {card} href={null} />
			</button>

			{#if isIdentity(card)}
				{#if card.id === identity}
					<span class="card-grid__badge">{m.selected()}</span>
				{:else}
					<div class="card-grid__controls">
						<button type="button" onclick={() => on_select_identity(card)}>
							{m.select()}
						</button>
					</div>
				{/if}
			{:else}
				{#if quantity > 0}
					<span class="card-grid__badge" aria-hidden="true">{quantity}</span>
				{/if}
				<div
					class="card-grid__controls"
					role="group"
					aria-label={m.copies_of_card({ title: card.attributes.title })}
				>
					<button
						type="button"
						aria-label={m.remove_copy()}
						aria-disabled={quantity === 0}
						onclick={() => on_set_quantity(card, quantity - 1)}
					>
						−
					</button>
					<span class="card-grid__count">{quantity}</span>
					<button
						type="button"
						aria-label={m.add_copy()}
						aria-disabled={quantity >= card.attributes.deck_limit}
						onclick={() => on_set_quantity(card, quantity + 1)}
					>
						+
					</button>
				</div>
			{/if}
		</li>
	{/each}
</ul>

<style>
	.card-grid {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(8rem, 1fr));
		gap: var(--space-4);
		margin: 0;
		padding: 0;
		list-style: none;
	}

	.card-grid__cell {
		position: relative;
	}

	.card-grid__card {
		display: block;
		inline-size: 100%;
		padding: 0;
		border: 0;
		border-radius: var(--card-radius);
		background: transparent;
		cursor: pointer;
	}

	.card-grid__card:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}

	.card-grid__badge,
	.card-grid__controls {
		position: absolute;
		inset-block-start: 50%;
		inset-inline-start: 50%;
		display: flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		min-inline-size: 2rem;
		block-size: 2rem;
		color: #fff;
		font-weight: var(--font-weight-semibold);
		font-variant-numeric: tabular-nums;
		translate: -50% -50%;
		pointer-events: none;
	}

	.card-grid__badge {
		padding-inline: 0.5rem;
		background: rgb(0 0 0 / 60%);
	}

	.card-grid__badge:has(+ .card-grid__controls) {
		display: none;
	}

	.card-grid__controls {
		background: rgb(0 0 0 / 80%);

		button {
			min-inline-size: 2rem;
			block-size: 100%;
			padding: 0 0.5rem;
			border: 0;
			color: inherit;
			font: inherit;
			background: transparent;
			cursor: pointer;
			pointer-events: auto;

			&:hover:not([aria-disabled='true']) {
				background: rgb(255 255 255 / 22%);
			}

			&:focus-visible {
				outline: 2px solid #fff;
				outline-offset: -2px;
			}

			&[aria-disabled='true'] {
				opacity: 0.3;
				cursor: default;
			}
		}
	}

	.card-grid__count {
		inline-size: 2rem;
		text-align: center;
	}

	@media (hover: hover) {
		.card-grid__cell:not(:hover, :has(:focus-visible)) {
			.card-grid__controls {
				opacity: 0;

				button {
					pointer-events: none;
				}
			}

			.card-grid__badge {
				display: flex;
			}
		}
	}
</style>
