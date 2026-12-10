<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import type { Card as TCard, CardGroup, Decklist, Set as TSet } from '$lib/types';
	import { card_quantity, group_cards_by_type } from '$lib/utils';
	import { card_types } from '$lib/i18n';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { normalizeQueryParams, readQueryParams, setQueryParams } from '$lib/query_params';
	import Table from '$lib/components/Table.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import ToggleGroup from '$lib/components/ui/ToggleGroup.svelte';
	import DecklistBreakdown from './Breakdown.svelte';
	import Grid from './Grid.svelte';
	import DeckStats from './DeckStats.svelte';
	import { computeDeckStats } from './deck_stats';
	import { m } from '$lib/paraglide/messages.js';
	import { DECK_DETAILS_TABS, type DeckDetailsTabId } from './decklist_tabs';

	const default_tab = DECK_DETAILS_TABS[0].value;

	interface Props {
		identity: TCard;
		decklist: Decklist;
		cards: TCard[];
		sets: TSet[];
		active_tab?: DeckDetailsTabId;
	}

	let {
		identity,
		decklist,
		cards,
		sets,
		active_tab = $bindable<DeckDetailsTabId>(default_tab)
	}: Props = $props();

	const select_tab = (value: DeckDetailsTabId) => {
		const url = new URL(location.href);
		setQueryParams(url.searchParams, value, default_tab);
		if (url.href !== location.href) replaceState(url, page.state);
		active_tab = value;
	};

	afterNavigate(async ({ complete }) => {
		// On hydration, the callback can run before the router is ready to write URLs.
		await complete;
		const url = new URL(location.href);
		active_tab = readQueryParams(url.searchParams, DECK_DETAILS_TABS) ?? default_tab;
		if (normalizeQueryParams(url.searchParams, DECK_DETAILS_TABS))
			replaceState(url, page.state);
	});

	const grouped_cards: CardGroup[] = $derived(group_cards_by_type(cards));
	const count = $derived(card_quantity(decklist, grouped_cards));
	const stats = $derived(computeDeckStats(identity, cards, decklist.attributes.card_slots));

	// TODO(review): Ensure packs are unique and sorted by release date, and anything else useful
	interface PackUsage {
		set: TSet;
		cards: (TCard & { quantity: number })[];
		total: number;
	}

	const cards_by_pack: PackUsage[] = $derived(
		sets
			.map((set) => {
				const set_cards = cards
					.filter((card) => card.attributes.card_set_ids.includes(set.id))
					.map((card) => ({
						...card,
						quantity: decklist.attributes.card_slots[card.id] || 0
					}));

				return {
					set,
					cards: set_cards,
					total: set_cards.reduce((sum, card) => sum + card.quantity, 0)
				};
			})
			.filter((pack) => pack.cards.length > 0)
	);

	const tab_labels: Record<DeckDetailsTabId, string> = {
		classic: m.classic_layout(),
		visual: m.visual_layout(),
		table: m.table_layout(),
		legality: m.legality(),
		rotation: m.rotation(),
		packs: m.packs()
	};

	// labels are resolved per render, not at module scope, so SSR honours the request locale
	const tabs = DECK_DETAILS_TABS.map((tab) => ({
		value: tab.value,
		label: tab_labels[tab.value]
	}));
</script>

<div class="wrapper">
	<div class="decklist__summary">
		<DeckStats {stats} />
	</div>

	<ToggleGroup
		options={tabs}
		label={m.decklist_views()}
		as_tabs
		id_prefix="decklist-view"
		selected={active_tab}
		onselect={select_tab}
	/>

	<div
		class="panel"
		role="tabpanel"
		id="decklist-view-panel-classic"
		aria-labelledby="decklist-view-tab-classic"
		tabindex="0"
		hidden={active_tab !== 'classic'}
	>
		<DecklistBreakdown {decklist} {cards} />
	</div>

	<div
		class="panel panel--visual"
		role="tabpanel"
		id="decklist-view-panel-visual"
		aria-labelledby="decklist-view-tab-visual"
		tabindex="0"
		hidden={active_tab !== 'visual'}
	>
		<Grid groups={grouped_cards} cardSlots={decklist.attributes.card_slots} />
	</div>

	<div
		class="panel"
		role="tabpanel"
		id="decklist-view-panel-table"
		aria-labelledby="decklist-view-tab-table"
		tabindex="0"
		hidden={active_tab !== 'table'}
	>
		{#each grouped_cards as group (group.type)}
			<div class="group">
				<div class="icon-text">
					<Icon name={group.type} />
					<h3>
						{card_types[group.type]} ({count[group.type]})
					</h3>
				</div>
				<Table {decklist} cards={group.data} />
			</div>
		{/each}
	</div>

	<div
		class="panel"
		role="tabpanel"
		id="decklist-view-panel-legality"
		aria-labelledby="decklist-view-tab-legality"
		tabindex="0"
		hidden={active_tab !== 'legality'}
	>
		<h2>{m.legality()}</h2>
		<!-- TODO: get decklists legality(s) -->
	</div>

	<div
		class="panel"
		role="tabpanel"
		id="decklist-view-panel-rotation"
		aria-labelledby="decklist-view-tab-rotation"
		tabindex="0"
		hidden={active_tab !== 'rotation'}
	>
		<h2>{m.rotation()}</h2>
		<!-- TODO: get decklists rotation(s) -->
	</div>

	<div
		class="panel"
		role="tabpanel"
		id="decklist-view-panel-packs"
		aria-labelledby="decklist-view-tab-packs"
		tabindex="0"
		hidden={active_tab !== 'packs'}
	>
		<h2>{m.packs()}</h2>
		{#if cards_by_pack.length > 0}
			<div class="packs">
				{#each cards_by_pack as pack (pack.set.id)}
					<article class="pack">
						<a class="pack__heading" href={localizeHref(`/sets/${pack.set.id}`)}>
							<h3>{pack.set.attributes.name}</h3>
							<p>{pack.total} {m.cards()}</p>
						</a>

						<div class="pack__cards">
							{#each pack.cards as card (card.id)}
								<div class="pack__card">
									<CardImage {card} loading="lazy" />
									{#if card.quantity > 1}
										<span class="pack__quantity">&times;{card.quantity}</span>
									{/if}
								</div>
							{/each}
						</div>
					</article>
				{/each}
			</div>
		{:else}
			<p>{m.no_packs_found()}</p>
		{/if}
	</div>
</div>

<style>
	.wrapper {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-4);
	}

	.panel {
		display: grid;
		gap: var(--space-8);
	}

	/* `display: grid` above would otherwise override the UA `[hidden]` style */
	.panel[hidden] {
		display: none;
	}

	.panel--visual {
		min-inline-size: 0;
	}

	.decklist__summary {
		padding-block-end: 0.75rem;
		border-block-end: 1px solid var(--border);
	}

	.group {
		display: grid;
		gap: var(--space-4);
	}

	.packs {
		display: grid;
		gap: var(--space-4);
		grid-template-columns: repeat(3, 1fr);
	}

	.pack {
		display: grid;
		align-content: start;
		gap: var(--space-4);
		padding: 1rem;
		border: 1px solid var(--border);
		background: var(--foreground);
		border-radius: 0.75rem;
	}

	.pack__heading {
		display: grid;
		gap: var(--space-1);
		color: inherit;
		text-decoration: none;
	}

	.pack__heading h3,
	.pack__heading p {
		margin: 0;
	}

	.pack__heading p {
		color: var(--text-muted);
	}

	.pack__cards {
		display: grid;
		gap: var(--space-2);
		grid-template-columns: repeat(3, minmax(0, 1fr));
	}

	.pack__card {
		position: relative;
		display: inline-flex;
	}

	.pack__quantity {
		position: absolute;
		inset-block-end: 0.25rem;
		inset-inline-end: 0.25rem;
		padding: 0.125rem 0.375rem;
		border-radius: 0.375rem;
		background: color-mix(in oklab, var(--foreground) 85%, transparent);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-medium);
	}

	@media (max-width: 936px) {
		.packs {
			grid-template-columns: 1fr;
		}
	}
</style>
