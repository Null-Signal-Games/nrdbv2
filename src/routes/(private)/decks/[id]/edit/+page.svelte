<script lang="ts">
	import { untrack } from 'svelte';
	import type { ActionData, PageData } from './$types';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import DecklistBuilder from '$lib/components/decklist/builder/DeckBuilder.svelte';
	import DeckBar from '$lib/components/decklist/DeckBar.svelte';
	import DeckSaveForm from '$lib/components/decklist/builder/DeckSaveForm.svelte';
	import { BUILDER_TABS, BUILDER_VIEWS } from '$lib/components/decklist/decklist_tabs';
	import type { DeckFormat } from '$lib/model/deck_formats';
	import { draftFromDeck } from '$lib/model/decks';
	import { queryParamState } from '$lib/urls/query_param_state.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageData;
		form: ActionData;
	}

	let { data, form }: Props = $props();

	let draft = $state(untrack(() => draftFromDeck(data.deck)));
	let format = $state<DeckFormat>('standard');
	const tab = queryParamState(BUILDER_TABS);
	const view = queryParamState(BUILDER_VIEWS, 'view');

	const side_cards = $derived(data.side_cards ?? []);
	const identity = $derived(side_cards.find((card) => card.id === draft.identity_card_id));
</script>

<Meta title={draft.name || m.untitled_deck()} />

{#if identity}
	<DeckBar bind:name={draft.name}>
		{#snippet actions()}
			<DeckSaveForm {draft} message={form?.message} />
		{/snippet}
	</DeckBar>
{/if}

<Container>
	{#if identity}
		<DecklistBuilder
			{identity}
			{side_cards}
			active_card_pool_ids={data.active_card_pool_ids ?? {}}
			{format}
			on_select_format={(value) => (format = value)}
			on_select_identity={(identity_id) => (draft.identity_card_id = identity_id)}
			bind:active_tab={tab.value}
			bind:view={view.value}
			bind:deck={draft.card_slots}
		/>
	{:else}
		<p class="edit__missing">{m.the_cards_in_your_deck_could_not_be_loaded()}</p>
	{/if}
</Container>

<style>
	.edit__missing {
		padding-block: 3rem;
	}
</style>
