<script lang="ts">
	import type { Ruling } from '$lib/types';
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import RulingItem from '$lib/components/Ruling.svelte';
	import Ghost from '$lib/components/ui/Ghost.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import Hint from '$lib/components/ui/Hint.svelte';
	import { m } from '$lib/paraglide/messages.js';

	let { data }: { data: { rulings: Ruling[] } } = $props();
</script>

<Meta title={m.rulings()} />

<Header title={m.rulings()} />

<Container>
	{#await data.rulings}
		{#each Array(5) as _}
			<Ghost />
		{/each}
	{:then rulings}
		<Hint>
			<ul>
				{#each rulings as ruling (ruling.id)}
					<RulingItem data={ruling} />
				{/each}
			</ul>
		</Hint>
	{:catch error}
		<p>{m.error_loading()}: {error.message}</p>
	{/await}
</Container>

<style>
	/* Temporary styles */
	ul {
		display: grid;
		gap: 1rem;
	}
</style>
