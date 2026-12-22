<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();
</script>

<Header title={`${m.format()}: ${data.format.attributes.name}`} />

<Container>
	<pre>{JSON.stringify(data.format, null, 2)}</pre>
</Container>
