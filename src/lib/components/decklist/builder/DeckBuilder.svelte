<script lang="ts">
	import type { SidesIds, FactionIds, CardTypeIds, Card as TCard, CardGroup } from '$lib/types';
	import { card_types, faction_name, format_toggle_options } from '$lib/i18n';
	import { CORP_CARD_TYPES, RUNNER_CARD_TYPES } from '$lib/constants';
	import type { ActiveCardPoolIds, DeckFormat } from '$lib/model/deck_formats';
	import { collectFactionsInActiveCardPool } from '$lib/model/identities';
	import { group_cards_by_type } from '$lib/utils';
	import { searchCards } from '$lib/search';
	import { interpret } from '$lib/search/interpret';
	import { collectActiveFilters, toggleFilterInInput } from '$lib/search/filters';
	import { onDestroy } from 'svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { closeCardModal, openCardModal } from '$lib/store';
	import Icon from '$lib/components/ui/Icon.svelte';
	import GhostText from '$lib/components/ui/GhostText.svelte';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import ToggleGroup, { type ToggleOption } from '$lib/components/ui/ToggleGroup.svelte';
	import Toolbar, {
		type TGroup as ToolbarGroup,
		type Option as ToolbarOption
	} from '$lib/components/ui/Toolbar.svelte';
	import DeckBuilderSearchResults from './DeckBuilderSearchResults.svelte';
	import DeckBuilderCardGrid from './DeckBuilderCardGrid.svelte';
	import DeckBuilderCardQuantity from './DeckBuilderCardQuantity.svelte';
	import IdentitySelect from './IdentitySelect.svelte';
	import Grid from '$lib/components/decklist/DecklistGrid.svelte';
	import DeckStats from '$lib/components/decklist/DeckStats.svelte';
	import { isIdentity, setCardSlot, type CardSlots } from '$lib/model/card_slots';
	import { computeDeckStats } from '$lib/model/deck_stats';
	import {
		BUILDER_TABS,
		BUILDER_VIEWS,
		type BuilderTab,
		type BuilderView
	} from '$lib/components/decklist/decklist_tabs';

	interface Props {
		identity: TCard;
		side_cards: TCard[];
		active_card_pool_ids: ActiveCardPoolIds;
		format: DeckFormat;
		on_select_format: (format: DeckFormat) => void;
		on_select_identity: (identity: TCard['id']) => void;
		deck?: CardSlots;
		active_tab?: BuilderTab;
		view?: BuilderView;
	}

	let {
		identity,
		side_cards,
		active_card_pool_ids,
		format,
		on_select_format,
		on_select_identity,
		deck = $bindable({}),
		active_tab = $bindable(BUILDER_TABS[0].value),
		view = $bindable(BUILDER_VIEWS[0].value)
	}: Props = $props();

	const view_options: ToggleOption<BuilderView>[] = [
		{ value: 'grid', label: m.grid() },
		{ value: 'table', label: m.table() }
	];

	let status_message = $state('');

	let search_input = $state('');
	const tab_labels: Record<BuilderTab, string> = {
		build: m.build(),
		notes: m.notes(),
		check: m.check(),
		history: m.history(),
		collection: m.collection(),
		settings: m.settings()
	};

	// labels are resolved per render, not at module scope, so SSR honours the request locale
	const tabs = BUILDER_TABS.map((tab) => ({ value: tab.value, label: tab_labels[tab.value] }));
	let notes_tags = $state('');
	let notes_body = $state('');
	const active_tab_label = $derived(tab_labels[active_tab]);

	let side = $derived<SidesIds>(identity.attributes.side_id);

	let interpretation = $derived(interpret(search_input));
	let active_filters = $derived(collectActiveFilters(interpretation));
	let faction_filters = $derived(
		active_filters.flatMap((filter) => (filter.kind === 'faction' ? [filter.id] : []))
	);
	let type_filters = $derived(
		active_filters.flatMap((filter) => (filter.kind === 'card_type' ? [filter.id] : []))
	);

	let faction_toggles = $derived<ToolbarOption<FactionIds>[]>(
		collectFactionsInActiveCardPool(side_cards, format, active_card_pool_ids).map(
			(faction_id) => ({
				value: faction_id,
				label: faction_name(faction_id),
				color: `var(--${faction_id})`
			})
		)
	);

	let type_toggles = $derived<ToolbarOption<CardTypeIds>[]>(
		(side === 'corp' ? CORP_CARD_TYPES : RUNNER_CARD_TYPES).map((card_type_id) => ({
			value: card_type_id,
			label: card_types[card_type_id]
		}))
	);

	let grouped_cards = $derived<CardGroup[]>(group_cards_by_type(side_cards));

	let card_slots = $derived<CardSlots>(deck);

	let deck_stats = $derived(computeDeckStats(identity, side_cards, card_slots));

	let has_cards = $derived(
		grouped_cards.some((group) => group.data.some((card) => (card_slots[card.id] ?? 0) > 0))
	);

	let search_results = $state<TCard[]>([]);
	let has_current_results = $state(true);

	$effect(() => {
		const expression = interpretation.expression;

		if (!expression.trim() && format === 'all') {
			search_results = side_cards;
			has_current_results = true;
			return;
		}

		let cancelled = false;
		has_current_results = false;

		searchCards(expression, {
			format,
			side
		}).then(({ cards, error }) => {
			if (cancelled || error) return;
			search_results = cards;
			has_current_results = true;
		});

		return () => {
			cancelled = true;
		};
	});

	const on_toggle_faction_change = (faction_id: FactionIds) => {
		search_input = toggleFilterInInput(interpretation, { kind: 'faction', id: faction_id });
	};

	const on_toggle_type_change = (card_type_id: CardTypeIds) => {
		search_input = toggleFilterInInput(interpretation, {
			kind: 'card_type',
			id: card_type_id
		});
	};

	const on_faction_toolbar_change = (selection: string[]) => {
		const faction_id = faction_toggles.find(
			({ value }) => faction_filters.includes(value) !== selection.includes(value)
		)?.value;
		if (faction_id) on_toggle_faction_change(faction_id);
	};

	const on_type_toolbar_change = (selection: string[]) => {
		const card_type_id = type_toggles.find(
			({ value }) => type_filters.includes(value) !== selection.includes(value)
		)?.value;
		if (card_type_id) on_toggle_type_change(card_type_id);
	};

	let toolbar_groups = $derived<ToolbarGroup[]>([
		{
			type: 'single',
			options: format_toggle_options,
			label: m.format(),
			value: format,
			onValueChange: (value) => on_select_format(value as DeckFormat)
		},
		{
			type: 'multiple',
			options: faction_toggles,
			label: m.filter_by_faction(),
			value: faction_filters,
			onValueChange: on_faction_toolbar_change,
			icon_only: true
		},
		{
			type: 'multiple',
			options: type_toggles,
			label: m.filter_by_type(),
			value: type_filters,
			onValueChange: on_type_toolbar_change,
			icon_only: true
		}
	]);

	const update_card_quantity = (card: TCard, quantity: number) => {
		deck = setCardSlot(deck, card, quantity);
		status_message = m.card_copies_status({
			title: card.attributes.title,
			count: deck[card.id] ?? 0
		});
	};

	const set_card_quantity = (card: TCard, quantity: number) => {
		update_card_quantity(card, quantity);
		closeCardModal();
	};

	const select_identity = (card: TCard) => {
		on_select_identity(card.id);
		search_input = '';
		closeCardModal();
	};

	const on_card_key_down = (event: KeyboardEvent, card: TCard) => {
		if (isIdentity(card)) return;
		if (event.metaKey || event.ctrlKey || event.altKey) return;
		if (!/^[0-9]$/.test(event.key)) return;

		const quantity = Number(event.key);
		if (quantity > card.attributes.deck_limit) return;

		event.preventDefault();
		set_card_quantity(card, quantity);
	};

	const open_card_modal = (card: TCard) =>
		openCardModal(card, {
			actions: card_actions,
			onKeyDown: (event) => on_card_key_down(event, card)
		});

	onDestroy(closeCardModal);

	const on_search_submit = (event: SubmitEvent) => {
		event.preventDefault();
		if (!has_current_results) return;

		const first = search_results[0];
		if (!first) return;

		open_card_modal(first);
	};
</script>

{#snippet card_actions(card: TCard)}
	{#if isIdentity(card)}
		<IdentitySelect selected={card.id === identity.id} onselect={() => select_identity(card)} />
	{:else}
		<DeckBuilderCardQuantity
			{card}
			quantity={deck[card.id] ?? 0}
			onselect={(quantity) => set_card_quantity(card, quantity)}
		/>
	{/if}
{/snippet}

<div class="builder">
	<div class="builder__summary">
		<div class="builder__identity-row">
			<button
				type="button"
				class="builder__identity-card"
				aria-haspopup="dialog"
				aria-label={identity.attributes.title}
				onclick={() => openCardModal(identity)}
			>
				<CardImage card={identity} href={null} />
			</button>

			<div class="builder__identity">
				<p class="builder__identity-name">{identity.attributes.title}</p>

				<DeckStats stats={deck_stats} />
			</div>
		</div>

		<div class="builder__cards">
			{#if has_cards}
				<Grid
					groups={grouped_cards}
					cardSlots={card_slots}
					on_open_card={open_card_modal}
				/>
			{:else}
				<p class="builder__empty">{m.no_cards_selected()}</p>
			{/if}
		</div>
	</div>

	<div class="builder__search">
		<div class="builder__tabs" role="tablist" aria-label={m.decklist_tabs()}>
			{#each tabs as { value, label } (value)}
				<Button
					role="tab"
					color={active_tab === value ? 'primary' : 'ghost'}
					aria-selected={active_tab === value}
					onclick={() => (active_tab = value)}
				>
					{label}
				</Button>
			{/each}
		</div>

		{#if active_tab === 'build'}
			<div class="builder__search-controls">
				<div class="builder__search-row">
					<form class="builder__search-form" onsubmit={on_search_submit}>
						<label class="sr-only" for="deck-search">{m.find_cards()}</label>
						<GhostText
							id="deck-search"
							type="search"
							placeholder={m.find_card_placeholder()}
							bind:value={search_input}
						/>
					</form>

					<ToggleGroup
						options={view_options}
						label={m.search_results()}
						size="sm"
						selected={view}
						onselect={(next) => (view = next)}
					/>
				</div>

				<Toolbar groups={toolbar_groups} label={m.deck_builder_filters()}>
					{#snippet option(toolbar_option)}
						<Icon name={toolbar_option.value} size="sm" label="" />
					{/snippet}
				</Toolbar>
			</div>

			{@const Results = view === 'grid' ? DeckBuilderCardGrid : DeckBuilderSearchResults}
			<Results
				cards={search_results}
				{deck}
				identity={identity.id}
				on_open_card={open_card_modal}
				on_set_quantity={update_card_quantity}
				on_select_identity={select_identity}
			/>
			{#if search_results.length === 0}
				<p class="builder__empty">{m.no_cards_found()}</p>
			{/if}
		{:else if active_tab === 'notes'}
			<div class="builder__notes">
				<label>
					<span>{m.tags()}</span>
					<input type="text" class="builder__input" bind:value={notes_tags} />
				</label>
				<small>
					{m.tags_help()}
				</small>
				<label>
					<span>{m.notes()}</span>
					<textarea class="builder__textarea" bind:value={notes_body}></textarea>
				</label>
				<div class="builder__notes-preview">{m.markdown_preview_here()}</div>
			</div>
		{:else}
			<p>{active_tab_label}</p>
		{/if}

		<p class="sr-only" role="status">{status_message}</p>
	</div>
</div>

<style>
	.builder {
		display: grid;
		margin-block: var(--page-top) var(--page-bottom);
		gap: var(--space-8);
		grid-template-columns: minmax(0, 2fr) minmax(0, 3fr);
	}

	.builder__summary,
	.builder__search {
		display: grid;
		align-content: start;
		gap: var(--space-4);
	}

	.builder__summary {
		position: sticky;
		top: 1rem;
		align-self: start;
		display: flex;
		flex-direction: column;
		max-block-size: calc(100dvh - 9rem);
	}

	.builder__identity-row {
		display: flex;
		align-items: center;
		gap: var(--space-4) var(--space-6);
	}

	.builder__identity-card {
		flex-shrink: 0;
		inline-size: 6rem;
		padding: 0;
		border: 0;
		border-radius: var(--card-radius);
		background: transparent;
		cursor: pointer;
	}

	.builder__identity-card:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}

	.builder__identity {
		display: grid;
		gap: var(--space-3);
		min-inline-size: 0;
	}

	.builder__identity-name {
		margin: 0;
		font-weight: var(--font-weight-semibold);
	}

	.builder__cards {
		min-block-size: 0;
		overflow-y: auto;
		padding: 0.5rem 0.5rem 0.5rem 2.5rem;
		margin: -0.5rem -0.5rem -0.5rem -2.5rem;
	}

	.builder__empty {
		color: var(--text-muted);
	}

	.builder__search-form {
		display: grid;
		flex: 1;
		gap: var(--space-4);
	}

	.builder__search-controls {
		position: sticky;
		top: 0;
		z-index: var(--layer-raised);
		display: grid;
		gap: var(--space-4);
		padding-block: 0.5rem;
		margin-block: -0.5rem;
		background-color: var(--background);
	}

	.builder__input {
		width: 100%;
	}

	.builder__search-row {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.builder__tabs {
		display: flex;
		gap: var(--space-2);
		flex-wrap: wrap;
	}

	/* .builder__tabs button {
        border: 1px solid var(--border);
        opacity: 0.5;
        background: transparent;
        padding: 0.375rem 0.75rem;
    }

    .builder__tabs button.active {
        opacity: 1;
        border-color: var(--text);
    } */

	.builder__notes {
		display: grid;
		gap: var(--space-3);
	}

	.builder__notes label {
		display: grid;
		gap: var(--space-1);
	}

	.builder__textarea {
		min-height: 8rem;
		resize: vertical;
	}

	.builder__notes-preview {
		color: var(--text-muted);
	}

	@media (width <= 1024px) {
		.builder {
			grid-template-columns: 1fr;
		}

		.builder__summary {
			position: static;
			max-block-size: none;
		}

		.builder__cards {
			overflow: visible;
		}
	}
</style>
