<script lang="ts">
	import type { PageData } from './$types';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Printer from '$lib/components/Printer.svelte';
	import DeckHeader from '$lib/components/decklist/DeckHeader.svelte';
	import DeckDetails from '$lib/components/decklist/DeckDetails.svelte';
	import DeckExportMenu from '$lib/components/decklist/DeckExportMenu.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { format_date } from '$lib/utils';
	import { m } from '$lib/paraglide/messages.js';

	let { data }: { data: PageData } = $props();

	const attributes = $derived(data.deck.attributes);
	const identity = $derived(data.cards.find((card) => card.id === attributes.identity_card_id));
</script>

<Meta title={attributes.name} />

<Container class="deck">
	{#if identity}
		<DeckHeader {identity} name={attributes.name} compact>
			<p class="deck__byline">
				{m.updated()}
				<time datetime={attributes.updated_at}>{format_date(attributes.updated_at)}</time>
			</p>

			{#snippet actions()}
				<Button
					size="sm"
					href={localizeHref(`/decks/${encodeURIComponent(data.deck.id)}/edit`)}
				>
					{m.edit()}
				</Button>
				<DeckExportMenu decklist={data.deck} cards={data.cards} sets={data.sets} />
			{/snippet}
		</DeckHeader>

		<DeckDetails {identity} decklist={data.deck} cards={data.cards} sets={data.sets} />
	{:else}
		<h1>{attributes.name}</h1>
		<p>{m.the_identity_for_this_deck_could_not_be_found()}</p>
	{/if}

	{#if attributes.notes?.trim()}
		<section class="deck__notes" aria-label={m.notes()}>
			<h2>{m.notes()}</h2>
			<p>{attributes.notes}</p>
		</section>
	{/if}
</Container>

<Printer decklist={data.deck} cards={data.cards} />

<style>
	:global(.deck) {
		display: grid;
		gap: var(--space-6);
		padding-block: var(--page-top) var(--page-bottom);
	}

	.deck__byline {
		margin: 0;
		color: var(--text-muted);
		font-size: var(--font-size-sm);
	}

	.deck__notes p {
		margin: 0;
		white-space: pre-line;
	}
</style>
