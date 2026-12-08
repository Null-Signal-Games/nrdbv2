<script lang="ts">
	import type { Snippet } from 'svelte';
	import { tooltip } from '$lib/actions';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import { m } from '$lib/paraglide/messages';
	import { localizeHref } from '$lib/paraglide/runtime';
	import {
		group_by_verdict,
		type CardView,
		type ListedCard,
		type RestrictionList
	} from '$lib/restrictions';
	import { openCardModal } from '$lib/store';
	import { format_date } from '$lib/utils';

	interface Props {
		restriction: RestrictionList;
		cards: ListedCard[];
		view: CardView;
		actions?: Snippet;
	}

	let { restriction, cards, view, actions }: Props = $props();

	const sides = [
		{ id: 'corp', label: m.corp() },
		{ id: 'runner', label: m.runner() },
		{ id: undefined, label: 'Cards with unavailable details' }
	];
</script>

<div class="list-meta">
	<div class="list-meta-details">
		{#if restriction.date_start}
			<span>
				Effective <time datetime={restriction.date_start}>
					{format_date(restriction.date_start, { timeZone: 'UTC' })}
				</time>
			</span>
		{/if}
		{#if restriction.point_limit !== null}
			<span>{restriction.point_limit}-point deck limit</span>
		{/if}
	</div>
	{@render actions?.()}
</div>

<div class="sides" class:sides--columns={view === 'list'}>
	{#each sides as side (side.id)}
		{@const groups = group_by_verdict(
			cards.filter(({ card }) => card?.attributes.side_id === side.id)
		)}
		{#if groups.length > 0}
			<section>
				<h2>{side.label}</h2>
				{#each groups as group (group.id)}
					<div class="verdict-group">
						<h3>{group.label}</h3>
						<ul class="card-list" class:card-grid={view === 'grid'} role="list">
							{#each group.cards as { id, card, title } (id)}
								<li>
									{#if card && view === 'grid'}
										<button
											type="button"
											class="card-button"
											aria-label={title}
											aria-haspopup="dialog"
											onclick={() => openCardModal(card)}
										>
											{#if card.attributes.printing_ids?.length}
												<CardImage {card} href={null} />
											{:else}
												{title}
											{/if}
										</button>
									{:else if card}
										<a
											href={localizeHref(`/card/${card.id}`)}
											use:tooltip={card}>{title}</a
										>
									{:else}
										<span>Card {id}</span>
									{/if}
								</li>
							{/each}
						</ul>
					</div>
				{/each}
			</section>
		{/if}
	{/each}
</div>

<style>
	.list-meta {
		display: flex;
		flex-wrap: wrap;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-2) var(--space-4);
		color: var(--text-muted);
		font-size: var(--font-size-sm);
	}

	.list-meta-details {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-1) var(--space-4);
	}

	.list-meta:not(:empty) {
		margin-bottom: var(--space-4);
	}

	.sides {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-6);
	}

	.sides--columns {
		grid-template-columns: repeat(2, minmax(0, 1fr));
	}

	.sides h2 {
		font-size: var(--font-size-xl);
	}

	.verdict-group {
		margin-top: var(--space-3);
		container-type: inline-size;
	}

	.verdict-group h3 {
		margin-bottom: var(--space-1);
		color: var(--text-muted);
		font-size: var(--font-size-base);
	}

	.card-list {
		margin: 0;
		padding: 0;
		overflow-wrap: anywhere;
	}

	.card-list:not(.card-grid) {
		list-style: disc;
		padding-inline-start: var(--space-4);
	}

	.card-list:not(.card-grid) li {
		break-inside: avoid;
		margin-bottom: var(--space-1);
	}

	@container (width > 32rem) {
		.card-list:not(.card-grid) {
			columns: 2;
			column-gap: var(--space-6);
		}
	}

	.card-grid {
		--card-grid-min: 8rem;

		list-style: none;
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(min(100%, var(--card-grid-min)), 1fr));
		gap: var(--space-4);
		align-items: start;
		margin-top: var(--space-2);
	}

	.card-button {
		display: block;
		width: 100%;
		min-height: 2.75rem;
		padding: 0;
		border: 0;
		border-radius: var(--card-radius);
		background: transparent;
		color: inherit;
		font: inherit;
		cursor: pointer;
	}

	.card-button:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 3px;
	}

	@media (max-width: 40rem) {
		.sides--columns {
			grid-template-columns: minmax(0, 1fr);
		}

		.card-grid {
			--card-grid-min: 7rem;
		}
	}
</style>
