<script lang="ts">
	import { SvelteSet } from 'svelte/reactivity';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import Badge from '$lib/components/Badge.svelte';
	import Container from '$lib/components/Container.svelte';
	import Ghost from '$lib/components/Ghost.svelte';
	import Header from '$lib/components/Header.svelte';
	import Meta from '$lib/components/Meta.svelte';
	import RestrictionContent from '$lib/components/restrictions/Content.svelte';
	import Accordion from '$lib/components/ui/Accordion.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import ToggleGroup, { type ToggleOption } from '$lib/components/ui/ToggleGroup.svelte';
	import { m } from '$lib/paraglide/messages';
	import { getLocale, localizeHref } from '$lib/paraglide/runtime';
	import { normalizeQueryParams, readQueryParams, setQueryParams } from '$lib/query_params';
	import { get_listed_cards, restriction_heading, type CardView } from '$lib/restrictions';
	import type { PageProps } from './$types';

	type RestrictionFormat = 'all' | 'startup' | 'standard' | 'eternal';

	const format_options: ToggleOption<RestrictionFormat>[] = [
		{ value: 'all', label: 'All' },
		{ value: 'startup', label: m.startup() },
		{ value: 'standard', label: m.standard() },
		{ value: 'eternal', label: m.eternal() }
	];
	const DEFAULT_FORMAT: RestrictionFormat = 'standard';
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
	let selected_format = $state<RestrictionFormat>(DEFAULT_FORMAT);
	let view = $state<CardView>(
		readQueryParams(page.url.searchParams, VIEW_OPTIONS, 'view') ?? DEFAULT_VIEW
	);
	const expanded = new SvelteSet<string>();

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

	function set_expanded(id: string, open: boolean) {
		if (open) expanded.add(id);
		else expanded.delete(id);
	}
</script>

<Meta title={m.restrictions()} />

<Header title={m.restrictions()}>
	{#snippet actions()}
		<ToggleGroup
			options={VIEW_OPTIONS}
			label="Card view"
			size="sm"
			selected={view}
			onselect={select_view}
		/>
	{/snippet}

	<div class="format-filters">
		<ToggleGroup
			options={format_options}
			label={m.format()}
			size="sm"
			selected={selected_format}
			onselect={(format) => (selected_format = format)}
		/>
	</div>
</Header>

<Container>
	<!-- TODO: move/restructure elsewhere potentially, and update wording? -->
	<section class="intro" aria-labelledby="restriction-explanation">
		<p>{m['pages.restrictions.intro']()}</p>
		<h2 id="restriction-explanation">{m['pages.restrictions.explanation_heading']()}</h2>
		<ul>
			<li>
				<strong>{m['pages.restrictions.banned_label']()}</strong>
				{m['pages.restrictions.banned_description']()}
			</li>
			<li>
				<strong>{m['pages.restrictions.points_label']()}</strong>
				{m['pages.restrictions.points_description']()}
			</li>
			<li>
				<strong>{m['pages.restrictions.restricted_label']()}</strong>
				{m['pages.restrictions.restricted_description']()}
			</li>
			<li>
				<strong>{m['pages.restrictions.universal_influence_label']()}</strong>
				{m['pages.restrictions.universal_influence_description']()}
			</li>
			<li>
				<strong>{m['pages.restrictions.identity_influence_label']()}</strong>
				{m['pages.restrictions.identity_influence_description']()}
			</li>
		</ul>
		<p>
			{m['pages.restrictions.format_guide_prefix']()}
			<a
				href={localizeHref(
					selected_format === 'all' ? '/formats' : `/formats/${selected_format}`
				)}>{m['pages.restrictions.format_guide_link']()}</a
			>
			{m['pages.restrictions.format_guide_suffix']()}
		</p>
	</section>

	{#await data.restrictions}
		<div class="lists">
			{#each Array(5) as _}
				<Ghost aspect="14/1" />
			{/each}
		</div>
	{:then { restrictions, cards_by_id }}
		{@const lists = restrictions
			.filter((list) => selected_format === 'all' || list.format_id === selected_format)
			.sort((a, b) => b.date_start.localeCompare(a.date_start))}
		{#if lists.length === 0}
			<p role="status" class="status">No ban lists are available for this format.</p>
		{:else}
			<div class="lists">
				{#each lists as list (list.id)}
					{@const heading = restriction_heading(list)}
					<Accordion
						open={expanded.has(list.id)}
						ontoggle={(open) => set_expanded(list.id, open)}
					>
						{#snippet header()}
							<span class="list-name">{heading.title}</span>
							{#if heading.month}
								<time class="list-date" datetime={heading.month}>
									{month_format.format(new Date(`${heading.month}-01`))}
								</time>
							{/if}
							{#if list.active}
								<Badge color="ghost" size="small">Active</Badge>
							{/if}
						{/snippet}
						<RestrictionContent
							restriction={list}
							cards={get_listed_cards(list, cards_by_id)}
							{view}
						>
							{#snippet actions()}
								<Button
									href={localizeHref(`/restrictions/${list.slug}`)}
									color="secondary"
									size="sm"
								>
									View full list
								</Button>
							{/snippet}
						</RestrictionContent>
					</Accordion>
				{/each}
			</div>
		{/if}
	{:catch error}
		<p role="status" class="status">Error loading restrictions: {error.message}</p>
	{/await}
</Container>

<style>
	.intro {
		margin-bottom: var(--space-6);
	}

	.intro h2 {
		margin-block: var(--space-4) var(--space-2);
	}

	.intro ul {
		margin-block: 0 var(--space-2);
		padding-inline-start: var(--space-6);
	}

	.format-filters {
		margin-block: var(--space-4) 0;
	}

	.lists {
		display: grid;
		gap: var(--space-3);
	}

	.list-name {
		font-size: var(--font-size-lg);
		font-weight: var(--font-weight-medium);
	}

	.list-date {
		color: var(--text-muted);
	}

	.status {
		padding-block: var(--space-4);
		color: var(--text-muted);
	}
</style>
