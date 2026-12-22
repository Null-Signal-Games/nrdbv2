<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import Header from '$lib/components/layout/Header.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import Container from '$lib/components/ui/Container.svelte';
	import Ghost from '$lib/components/ui/Ghost.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();
</script>

<Meta title={m.factions()} />

<Header title={m.factions()} />

<Container>
	<ul>
		{#each data.factions as faction (faction.id)}
			<li>
				<a href={localizeHref(`/faction/${faction.id}`)}>
					{faction.attributes.name}
				</a>
			</li>
		{/each}
	</ul>
</Container>

<style>
	/* Temporary styles */
	ul {
		list-style: none;
		padding: 0;
		display: grid;
		gap: var(--space-4);
	}
</style>
