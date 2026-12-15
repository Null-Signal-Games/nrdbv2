<script lang="ts">
	import Container from '$lib/components/Container.svelte';
	import Header from '$lib/components/Header.svelte';
	import Meta from '$lib/components/Meta.svelte';
	import DecklistTiles from '$lib/components/decklist/Tiles.svelte';
	import type { Decklist } from '$lib/types';
	import { m } from '$lib/paraglide/messages.js';

	let { data }: { data: { decklists: Decklist[] } } = $props();
</script>

<Meta title={m.decklists()} />

<Header title={m.decklists()} />

<Container class="decklists">
	{#if data.decklists}
		<DecklistTiles tiles={data.decklists.map((decklist) => ({ decklist }))} />
	{/if}
</Container>
