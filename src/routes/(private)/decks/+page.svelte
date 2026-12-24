<script lang="ts">
	import type { PageData } from './$types';
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import Tiles from '$lib/components/decklist/DecklistTiles.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';

	let { data }: { data: PageData } = $props();
</script>

<Meta title={m.my_decks()} />

<Header title={m.my_decks()}>
	{#snippet actions()}
		<Button href={localizeHref('/decklist/create')}>{m.build_a_deck()}</Button>
	{/snippet}
</Header>

<Container>
	{#if data.tiles.length === 0}
		<p class="empty">{m.you_have_no_decks_yet()}</p>
	{:else}
		<Tiles tiles={data.tiles} />
	{/if}
</Container>

<style>
	.empty {
		margin: 0;
		padding-block: 3rem;
	}
</style>
