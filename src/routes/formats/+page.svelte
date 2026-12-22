<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import type { Format } from '$lib/types';
	import Header from '$lib/components/layout/Header.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();
</script>

<Meta title={m.formats()} />

<Header title={m.formats()} />

<Container>
	<ul>
		{#each data.formats as format (format.id)}
			<li>
				<a href={localizeHref(`/formats/${format.id}`)}>
					{format.attributes.name}
				</a>
			</li>
		{/each}
	</ul>
</Container>
