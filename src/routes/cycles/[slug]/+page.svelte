<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import Header from '$lib/components/layout/Header.svelte';
	import Table from '$lib/components/ui/Table.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();
</script>

<Header title={`${m.cycle()}: ${data.cycle.attributes.name}`} />

<Container>
	<Table cards={data.cards} />
</Container>
