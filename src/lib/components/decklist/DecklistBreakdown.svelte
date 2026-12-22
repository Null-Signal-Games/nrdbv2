<script lang="ts">
	import type { Card, Decklist } from '$lib/types';
	import { group_cards_by_type, card_quantity } from '$lib/utils';
	import { card_types } from '$lib/i18n';
	import { tooltip } from '$lib/actions';
	import Icon from '$lib/components/ui/Icon.svelte';
	import Influence from '$lib/components/Influence.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { influenceFor } from '$lib/model/deck_stats';

	interface Props {
		decklist: Decklist;
		cards: Card[];
	}

	let { decklist, cards }: Props = $props();

	const groups = $derived(group_cards_by_type(cards));
	const count = $derived(card_quantity(decklist, groups));
	const identity = $derived(
		cards.find((card) => card.id === decklist.attributes.identity_card_id)
	);
</script>

<div class="decklist-breakdown">
	{#each groups as group (group.type)}
		{#if group.type !== 'corp_identity' && group.type !== 'runner_identity'}
			<div>
				<header>
					<Icon name={group.type} />
					<h4>{card_types[group.type]} ({count[group.type]})</h4>
				</header>
				<article>
					<ul>
						{#each group.data as card (card.id)}
							{@const influence = influenceFor(identity!, card)}
							<li>
								<a href={localizeHref(`/card/${card.id}`)} use:tooltip={card}>
									<span class="decklist-breakdown__copies"
										>{decklist.attributes.card_slots[card.id]}&times;</span
									>
									{card.attributes.title}
									{#if influence > 0}
										<Influence
											count={influence *
												decklist.attributes.card_slots[card.id]}
											theme={card.attributes.faction_id}
										/>
									{/if}
								</a>
							</li>
						{/each}
					</ul>
				</article>
			</div>
		{/if}
	{/each}
</div>

<style>
	.decklist-breakdown {
		columns: 2;
		column-gap: var(--space-8);
	}

	.decklist-breakdown > div {
		break-inside: avoid;
		margin-bottom: 1.5rem;
	}

	.decklist-breakdown header {
		display: grid;
		gap: var(--space-2);
		grid-template-columns: auto 1fr;
		align-items: center;
		margin-bottom: 0.5rem;
	}

	.decklist-breakdown ul {
		list-style: none;
		padding: unset;
		margin: unset;
		display: flex;
		flex-direction: column;
		gap: var(--space-1);
	}

	.decklist-breakdown li a {
		display: inline-flex;
		align-items: center;
		gap: var(--space-2);
		text-decoration: none;
	}

	.decklist-breakdown li a:hover {
		text-decoration: underline;
	}

	.decklist-breakdown__copies {
		flex: none;
		inline-size: 2.5ch;
		color: var(--text-muted);
		font-variant-numeric: tabular-nums;
	}

	.decklist-breakdown :global(.influence) {
		font-size: var(--font-size-sm);
	}

	@media (max-width: 480px) {
		.decklist-breakdown {
			columns: 1;
		}
	}
</style>
