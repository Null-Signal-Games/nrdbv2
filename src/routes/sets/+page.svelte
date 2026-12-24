<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import type { Publishers } from '$lib/types';
	import { groupSetsByCycle } from '$lib/model/cycles';
	import Header from '$lib/components/layout/Header.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import { format_date } from '$lib/utils';
	import { publishers } from '$lib/i18n';
	import { localizeHref } from '$lib/paraglide/runtime';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();

	const cycles = $derived(groupSetsByCycle(data.cycles, data.sets));
</script>

<Meta title={m.sets()} />

<Header title={m.sets()} />

<Container>
	<!-- TODO: replace with <Table /> once the component is more generic/extensible -->
	<table class="results mt-5">
		<thead>
			<tr>
				<th>{m.name()}</th>
				<!-- <th>{m.cards()}</th> -->
				<th>{m.release_date()}</th>
				<th>{m.publisher()}</th>
				<th>{m.standard()}</th>
				<th>{m.startup()}</th>
				<th>{m.eternal()}</th>
			</tr>
		</thead>
		<tbody>
			{#each cycles as { cycle, sets } (cycle.id)}
				<tr data-id={cycle.id}>
					<td>
						<a href={localizeHref(`/cycles/${cycle.id}`)}>{cycle.attributes.name}</a>
					</td>
					<!-- <td>{cycle.size}</td> -->
					<td>
						<time datetime={cycle.attributes.date_release}>
							{format_date(cycle.attributes.date_release)}
						</time>
					</td>
					<td>
						<label class="icon-label">
							<Icon name={cycle.attributes.released_by} size="sm" />
							{publishers[cycle.attributes.released_by as Publishers]}
						</label>
					</td>
					<td>{m.standard()}</td>
					<td>{m.startup()}</td>
					<td>{m.eternal()}</td>
				</tr>
				{#each sets as set (set.id)}
					<tr>
						<td>
							<span class="icon-label">
								<Icon name="subroutine" size="sm" />
								<a href={localizeHref(`/sets/${set.id}`)}>{set.attributes.name}</a>
							</span>
						</td>
						<!-- <td>{set.size}</td> -->
						<td>{set.attributes.date_release}</td>
						<td>
							<span class="icon-label">
								<Icon name={set.attributes.released_by} size="sm" />
								{publishers[set.attributes.released_by as Publishers]}
							</span>
						</td>
						<td>{m.standard()}</td>
						<td>{m.startup()}</td>
						<td>{m.eternal()}</td>
					</tr>
				{/each}
			{/each}
		</tbody>
	</table>
</Container>
