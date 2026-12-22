<script lang="ts">
	import { goto } from '$app/navigation';
	import { navigating } from '$app/state';
	import Container from '$lib/components/ui/Container.svelte';
	import Header from '$lib/components/layout/Header.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import DecklistTiles from '$lib/components/decklist/DecklistTiles.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import Icon from '$lib/components/ui/Icon.svelte';
	import ToggleGroup, { type ToggleOption } from '$lib/components/ui/ToggleGroup.svelte';
	import {
		emptySearch,
		PAGE_SIZE,
		searchHref,
		selectSide,
		type DecklistSearch
	} from '$lib/urls/decklist_search';
	import { FACTIONS_BY_SIDE } from '$lib/constants';
	import { faction_name } from '$lib/i18n';
	import { getLocale, localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';
	import type { FactionIds, SidesIds } from '$lib/types';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const search = $derived(data.search);

	const go = (next: DecklistSearch) =>
		goto(localizeHref(searchHref(next)), { keepFocus: true, noScroll: true });

	const update = (patch: Partial<DecklistSearch>) => go({ ...search, page: 1, ...patch });

	const sideToggles: ToggleOption<SidesIds>[] = [
		{ value: 'corp', label: m.corp() },
		{ value: 'runner', label: m.runner() }
	];

	const factionGroups = sideToggles.map((side) => ({
		label: m.side_factions({ side: side.label }),
		side: side.value,
		options: FACTIONS_BY_SIDE[side.value].map<ToggleOption<FactionIds>>((faction) => ({
			value: faction,
			label: faction_name(faction),
			color: `var(--${faction})`
		}))
	}));

	const filtered = $derived(searchHref({ ...search, page: 1 }) !== searchHref(emptySearch()));

	const pages = $derived(Math.max(1, Math.ceil(data.total / PAGE_SIZE)));
</script>

<Meta title={m.decklists()} />

<Header title={m.decklists()} />

<Container class="decklists">
	<div class="decklists__bar" role="group" aria-label={m.decklist_filters()}>
		<ToggleGroup
			options={sideToggles}
			label={m.side()}
			selected={search.side}
			onselect={(side) => go(selectSide(search, side))}
		/>

		{#each factionGroups as group (group.side)}
			<ToggleGroup
				options={group.options}
				label={group.label}
				icon_only
				multiple
				disabled={search.side !== null && group.side !== search.side}
				selection={search.factions}
				ontoggle={(factions) => update({ factions })}
			>
				{#snippet option(factionOption)}
					<Icon name={factionOption.value} size="sm" label="" />
				{/snippet}
			</ToggleGroup>
		{/each}
	</div>

	<div class="decklists__results" aria-busy={navigating.to !== null}>
		<div class="decklists__heading">
			<p class="decklists__count" aria-live="polite">
				{m.decklist_count({ count: data.total })}
			</p>
			{#if filtered}
				<Button
					color="ghost"
					size="sm"
					class="decklists__clear"
					onclick={() => go(emptySearch())}
				>
					{m.clear_all()}
				</Button>
			{/if}
		</div>

		{#if data.decklists.length > 0}
			<DecklistTiles tiles={data.decklists.map((decklist) => ({ decklist }))} />
		{:else}
			<p class="decklists__empty">{m.no_decklists_match()}</p>
		{/if}

		{#if pages > 1}
			<nav class="decklists__pages">
				<Button
					color="secondary"
					href={localizeHref(searchHref({ ...search, page: search.page - 1 }))}
					disabled={search.page <= 1}
					aria-label={m.previous()}
					title={m.previous()}
				>
					<ChevronLeftIcon size={16} aria-hidden="true" />
				</Button>
				<span
					>{m.page_of({
						page: search.page.toLocaleString(getLocale()),
						pages: pages.toLocaleString(getLocale())
					})}</span
				>
				<Button
					color="secondary"
					href={localizeHref(searchHref({ ...search, page: search.page + 1 }))}
					disabled={search.page >= pages}
					aria-label={m.next()}
					title={m.next()}
				>
					<ChevronRightIcon size={16} aria-hidden="true" />
				</Button>
			</nav>
		{/if}
	</div>
</Container>

<style>
	.decklists__bar {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
	}

	.decklists__results {
		margin-block-start: var(--space-4);
		transition: opacity var(--transition) ease;

		&[aria-busy='true'] {
			opacity: 0.6;
		}
	}

	.decklists__heading {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		min-height: 2rem;
		margin-block-end: var(--space-3);
	}

	.decklists__count {
		margin: 0;
		font-weight: var(--font-weight-semibold);
	}

	.decklists__empty {
		margin: 0;
		color: var(--text-muted);
	}

	.decklists__pages {
		display: flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-3);
		margin-block-start: var(--space-6);
		font-size: var(--font-size-sm);
	}

	.decklists__pages :global(.button) {
		width: 2.25rem;
		height: 2.25rem;
		padding: 0;
	}

	@media (pointer: coarse) {
		.decklists__heading {
			min-height: 2.75rem;
		}

		.decklists__pages :global(.button) {
			width: 2.75rem;
			height: 2.75rem;
		}

		:global(.decklists__clear) {
			min-height: 2.75rem;
		}
	}
</style>
