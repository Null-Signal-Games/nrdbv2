<script lang="ts">
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Badge from '$lib/components/Badge.svelte';
	import Container from '$lib/components/Container.svelte';
	import Ghost from '$lib/components/Ghost.svelte';
	import Header from '$lib/components/Header.svelte';
	import Meta from '$lib/components/Meta.svelte';
	import RestrictionContent from '$lib/components/restrictions/Content.svelte';
	import ToggleGroup, { type ToggleOption } from '$lib/components/ui/ToggleGroup.svelte';
	import { m } from '$lib/paraglide/messages';
	import { getLocale } from '$lib/paraglide/runtime';
	import { normalizeQueryParams, readQueryParams, setQueryParams } from '$lib/query_params';
	import { get_listed_cards, restriction_heading, type CardView } from '$lib/restrictions';
	import type { PageProps } from './$types';

	const VIEW_OPTIONS: ToggleOption<CardView>[] = [
		{ value: 'list', label: 'List' },
		{ value: 'grid', label: 'Grid' }
	];
	const DEFAULT_VIEW = VIEW_OPTIONS[0].value;

	const month_format = new Intl.DateTimeFormat(getLocale(), {
		month: 'long',
		year: 'numeric',
		timeZone: 'UTC'
	});

	let { data }: PageProps = $props();
	let view = $state<CardView>(
		readQueryParams(page.url.searchParams, VIEW_OPTIONS, 'view') ?? DEFAULT_VIEW
	);

	const select_view = (next: CardView) => {
		const url = new URL(location.href);
		setQueryParams(url.searchParams, next, DEFAULT_VIEW, 'view');
		if (url.href !== location.href) replaceState(url, page.state);
		view = next;
	};

	afterNavigate(async ({ complete }) => {
		await complete;
		const url = new URL(location.href);
		view = readQueryParams(url.searchParams, VIEW_OPTIONS, 'view') ?? DEFAULT_VIEW;
		if (normalizeQueryParams(url.searchParams, VIEW_OPTIONS, 'view')) {
			replaceState(url, page.state);
		}
	});
</script>

{#snippet view_toggle()}
	<ToggleGroup
		options={VIEW_OPTIONS}
		label="Card view"
		size="sm"
		selected={view}
		onselect={select_view}
	/>
{/snippet}

{#await data.restriction}
	<Meta title={m.restrictions()} />

	<Header title={m.restrictions()}>
		{#snippet actions()}
			{@render view_toggle()}
		{/snippet}
	</Header>

	<Container>
		<div class="restriction-content">
			{#each Array(5) as _}
				<Ghost />
			{/each}
		</div>
	</Container>
{:then { restriction, cards_by_id }}
	{@const heading = restriction_heading(restriction)}
	{@const formatted_month = heading.month
		? month_format.format(new Date(`${heading.month}-01`))
		: undefined}
	<Meta title={formatted_month ? `${heading.title} ${formatted_month}` : heading.title} />

	<Header title={heading.title} subtitle={formatted_month}>
		{#snippet actions()}
			{@render view_toggle()}
		{/snippet}

		{#snippet badge()}
			{#if restriction.active}
				<Badge color="ghost" size="small">Active</Badge>
			{/if}
		{/snippet}
	</Header>

	<Container>
		<div class="restriction-content">
			<RestrictionContent
				{restriction}
				cards={get_listed_cards(restriction, cards_by_id)}
				{view}
			/>
		</div>
	</Container>
{:catch error}
	<Meta title={m.restrictions()} />
	<Header title={m.restrictions()} />

	<Container>
		<p role="status" class="status">Error loading restriction: {error.message}</p>
	</Container>
{/await}

<style>
	.restriction-content {
		padding-block: var(--space-6) var(--page-bottom);
	}

	.status {
		padding-block: var(--space-4);
		color: var(--text-muted);
	}
</style>
