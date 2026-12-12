<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { signIn } from '@auth/sveltekit/client';
	import Button from '$lib/components/ui/Button.svelte';
	import {
		BUILDER_TABS,
		BUILDER_VIEWS,
		type BuilderTab,
		type BuilderView
	} from '$lib/components/decklist/decklist_tabs';
	import type { CardSlots } from '$lib/components/decklist/card_slots';
	import Container from '$lib/components/Container.svelte';
	import Header from '$lib/components/Header.svelte';
	import { page } from '$app/state';
	import { decklistNav, readParams } from '$lib/decklist_params';
	import { normalizeQueryParams, readQueryParams, setQueryParams } from '$lib/query_params';
	import IdentityPicker from '$lib/components/decklist/IdentityPicker.svelte';
	import DecklistBuilder from '$lib/components/decklist/Builder.svelte';
	import DeckBar from '$lib/components/decklist/DeckBar.svelte';
	import DeckSaveForm from '$lib/components/decklist/DeckSaveForm.svelte';
	import type { Card, FactionIds } from '$lib/types';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let name = $state('');
	let deck = $state<CardSlots>({});
	let active_tab = $state<BuilderTab>(
		readQueryParams(page.url.searchParams, BUILDER_TABS) ?? BUILDER_TABS[0].value
	);

	let view = $state<BuilderView>(
		readQueryParams(page.url.searchParams, BUILDER_VIEWS, 'view') ?? BUILDER_VIEWS[0].value
	);

	const select_view = (next: BuilderView) => {
		const url = new URL(location.href);
		setQueryParams(url.searchParams, next, BUILDER_VIEWS[0].value, 'view');
		if (url.href !== location.href) replaceState(url, page.state);
		view = next;
	};

	const select_tab = (tab: BuilderTab) => {
		const url = new URL(location.href);
		setQueryParams(url.searchParams, tab, BUILDER_TABS[0].value);
		if (url.href !== location.href) replaceState(url, page.state);
		active_tab = tab;
	};

	afterNavigate(async ({ complete }) => {
		await complete;
		const url = new URL(location.href);
		active_tab = readQueryParams(url.searchParams, BUILDER_TABS) ?? BUILDER_TABS[0].value;
		view = readQueryParams(url.searchParams, BUILDER_VIEWS, 'view') ?? BUILDER_VIEWS[0].value;
		const tab_changed = normalizeQueryParams(url.searchParams, BUILDER_TABS);
		const view_changed = normalizeQueryParams(url.searchParams, BUILDER_VIEWS, 'view');
		if (tab_changed || view_changed) replaceState(url, page.state);
	});

	let catalog = $derived({
		cards: data.cards ?? [],
		factions: data.factions ?? [],
		active_card_pool_ids: data.active_card_pool_ids ?? {}
	});

	let selected = $derived(readParams(page.url.searchParams, catalog));

	let identity = $derived<Card | undefined>(
		selected.identity ? catalog.cards.find((card) => card.id === selected.identity) : undefined
	);

	let faction = $derived<FactionIds | null>(
		identity && catalog.factions.some((f) => f.id === identity.attributes.faction_id)
			? identity.attributes.faction_id
			: null
	);
</script>

{#if identity}
	<DeckBar bind:name on_change_identity={decklistNav.clearIdentity}>
		{#snippet actions()}
			<DeckSaveForm
				draft={{
					name,
					identity_card_id: identity.id,
					side_id: identity.attributes.side_id,
					card_slots: deck
				}}
				message={form?.message}
			/>
		{/snippet}
	</DeckBar>
{:else}
	<Header title={m.build_a_new_deck()} subtitle="" />
{/if}

<Container>
	{#if identity && faction}
		<DecklistBuilder
			{identity}
			side_cards={data.side_cards ?? []}
			active_card_pool_ids={catalog.active_card_pool_ids}
			format={selected.format}
			on_select_format={decklistNav.selectFormat}
			on_select_identity={decklistNav.selectIdentity}
			bind:active_tab={() => active_tab, select_tab}
			bind:view={() => view, select_view}
			bind:deck
		/>
	{:else}
		<IdentityPicker {catalog} {selected} />
	{/if}
</Container>
