<script lang="ts">
	import type { Card, Decklist } from '$lib/types';
	import DecklistSummary from '$lib/components/decklist/DecklistSummary.svelte';
	import DecklistBreakdown from '$lib/components/decklist/DecklistBreakdown.svelte';
	import DecklistTiles from '$lib/components/decklist/DecklistTiles.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import Container from '$lib/components/ui/Container.svelte';
	import Ghost from '$lib/components/ui/Ghost.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import SearchInput from '$lib/components/SearchInput.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: {
			decklist_of_the_week: Promise<{
				identity: Card;
				decklist: Decklist;
				cards: Card[];
			}>;
			decklists: Promise<
				{
					decklist: Decklist;
					cards?: Card[];
				}[]
			>;
		};
	}

	let { data }: Props = $props();
</script>

<Meta />

<Container>
	<div class="home__search">
		<SearchInput inline />
	</div>
	<div class="home">
		<section class="home__main" data-id="deck-of-the-week">
			{#await data.decklist_of_the_week}
				<Ghost aspect="3/2" />
			{:then deck_of_the_week_data}
				<h2 class="home__heading">{m.deck_of_the_week()}</h2>
				<DecklistSummary
					identity={deck_of_the_week_data.identity}
					decklist={deck_of_the_week_data.decklist}
				/>
				<DecklistBreakdown
					decklist={deck_of_the_week_data.decklist}
					cards={deck_of_the_week_data.cards}
				/>
			{:catch error}
				<p class="home__error">
					{m.error_loading()}: {error.message}
				</p>
			{/await}
		</section>
		<section class="home__sidebar" data-id="latest-decks">
			<h2 class="home__heading">{m.latest_decks()}</h2>
			{#await data.decklists}
				<ul class="home__decks">
					{#each Array(5) as _}
						<li><Ghost aspect="5/2" /></li>
					{/each}
				</ul>
			{:then decklist_tiles}
				<DecklistTiles tiles={decklist_tiles} />
			{:catch error}
				<p class="home__error">
					{m.error_loading()}: {error.message}
				</p>
			{/await}
		</section>
	</div>
</Container>

<style>
	.home__search {
		max-width: 40rem;
		margin-block-start: var(--page-top);
		margin-inline: auto;
	}

	.home__search:has(:global(.search-dropdown)) {
		max-width: 56rem;
	}

	.home {
		display: grid;
		grid-template-columns: 5fr 2fr;
		gap: var(--space-8);
		margin-block: var(--space-8) var(--page-bottom);
	}

	.home__heading {
		margin-bottom: 1rem;
	}

	.home__decks {
		list-style: none;
		margin: 0;
		padding: 0;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.home__error {
		color: var(--jinteki);
	}

	@media (max-width: 768px) {
		.home {
			grid-template-columns: 1fr;
		}
	}
</style>
