<script lang="ts">
	import { navigating } from '$app/state';
	import Container from '$lib/components/Container.svelte';
	import Header from '$lib/components/Header.svelte';
	import Meta from '$lib/components/Meta.svelte';
	import DecklistTiles from '$lib/components/decklist/Tiles.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import ChevronLeftIcon from '@lucide/svelte/icons/chevron-left';
	import ChevronRightIcon from '@lucide/svelte/icons/chevron-right';
	import { PAGE_SIZE, searchHref } from '$lib/decklist_search';
	import { getLocale, localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';
	import type { PageData } from './$types';

	let { data }: { data: PageData } = $props();

	const search = $derived(data.search);

	const pages = $derived(Math.max(1, Math.ceil(data.total / PAGE_SIZE)));
</script>

<Meta title={m.decklists()} />

<Header title={m.decklists()} />

<Container class="decklists">
	<div class="decklists__results" aria-busy={navigating.to !== null}>
		<p class="decklists__count" aria-live="polite">
			{m.decklist_count({ count: data.total })}
		</p>

		{#if data.decklists.length > 0}
			<DecklistTiles tiles={data.decklists.map((decklist) => ({ decklist }))} />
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
	.decklists__results {
		transition: opacity var(--transition) ease;

		&[aria-busy='true'] {
			opacity: 0.6;
		}
	}

	.decklists__count {
		margin: 0 0 var(--space-3);
		font-weight: var(--font-weight-semibold);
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
		.decklists__pages :global(.button) {
			width: 2.75rem;
			height: 2.75rem;
		}
	}
</style>
