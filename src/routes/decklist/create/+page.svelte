<script lang="ts">
	import type { ActionData, PageData } from './$types';
	import { enhance } from '$app/forms';
	import { signIn } from '@auth/sveltekit/client';
	import Button from '$lib/components/ui/Button.svelte';
	import { BUILDER_TABS, BUILDER_VIEWS } from '$lib/components/decklist/decklist_tabs';
	import type { CardSlots } from '$lib/model/card_slots';
	import Container from '$lib/components/ui/Container.svelte';
	import Header from '$lib/components/layout/Header.svelte';
	import { page } from '$app/state';
	import { decklistNav, readParams } from '$lib/urls/decklist_params';
	import { queryParamState } from '$lib/urls/query_param_state.svelte';
	import IdentityPicker from '$lib/components/decklist/builder/IdentityPicker.svelte';
	import DecklistBuilder from '$lib/components/decklist/builder/DeckBuilder.svelte';
	import DeckBar from '$lib/components/decklist/DeckBar.svelte';
	import DeckSaveForm from '$lib/components/decklist/builder/DeckSaveForm.svelte';
	import type { Card, FactionIds } from '$lib/types';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let name = $state('');
	let deck = $state<CardSlots>({});
	const tab = queryParamState(BUILDER_TABS);
	const view = queryParamState(BUILDER_VIEWS, 'view');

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
	<DeckBar bind:name>
		{#snippet actions()}
			<Button color="ghost" size="sm" onclick={decklistNav.clearIdentity}>
				{m.change_identity()}
			</Button>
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
			bind:active_tab={tab.value}
			bind:view={view.value}
			bind:deck
		/>
	{:else}
		<IdentityPicker {catalog} {selected} />
	{/if}
</Container>
