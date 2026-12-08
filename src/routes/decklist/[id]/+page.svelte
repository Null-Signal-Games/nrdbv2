<script lang="ts">
	import type { Decklist, Card as TCard, Set as TSet } from '$lib/types';
	import { can_share, format_date, share, to_public_url } from '$lib/utils';
	import Icon from '$lib/components/Icon.svelte';
	import Printer from '$lib/components/Printer.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import Container from '$lib/components/Container.svelte';
	import Meta from '$lib/components/Meta.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Copy from '$lib/components/ui/Copy.svelte';
	import DeckExportMenu from '$lib/components/decklist/DeckExportMenu.svelte';
	import DeckHeader from '$lib/components/decklist/DeckHeader.svelte';
	import DeckDetails from '$lib/components/decklist/DeckDetails.svelte';
	import {
		DECK_DETAILS_TABS,
		type DeckDetailsTabId
	} from '$lib/components/decklist/decklist_tabs';
	import DeckWriteup from '$lib/components/decklist/DeckWriteup.svelte';

	interface Props {
		data: {
			identity: TCard;
			decklist: Decklist;
			cards: TCard[];
			sets: TSet[];
			writeup: string | null;
		};
	}

	let { data }: Props = $props();
	let active_tab = $state<DeckDetailsTabId>(DECK_DETAILS_TABS[0].value);

	const attributes = $derived(data.decklist.attributes);
	const social = [
		{ name: 'heart', label: 'Likes' },
		{ name: 'star', label: 'Favourites' }
	];

	const public_url = $derived(to_public_url(localizeHref(`/decklist/${data.decklist.id}`)));
	const share_data = $derived({
		title: attributes.name,
		text: `Decklist by ${attributes.user_id}`,
		url: public_url
	});

	let share_supported = $state(false);
	$effect(() => {
		share_supported = can_share(share_data);
	});
</script>

<Meta title={attributes.name} />

<Container class="decklist">
	<DeckHeader identity={data.identity} name={attributes.name}>
		<p class="decklist__byline">
			by <a href={localizeHref(`/profile/${attributes.user_id}`)}>{attributes.user_id}</a>
			&middot;
			<time datetime={attributes.created_at}>{format_date(attributes.created_at)}</time>
		</p>

		{#snippet actions()}
			{#each social as { name, label } (name)}
				<Button color="secondary" size="sm" title={label}>
					{#snippet icon()}
						<Icon {name} size="sm" {label} />
					{/snippet}
					&ndash;
				</Button>
			{/each}
			{#if share_supported}
				<Button color="secondary" size="sm" onclick={() => share(share_data)}>Share</Button>
			{:else}
				<Copy url={public_url} size="sm" />
			{/if}
			<DeckExportMenu decklist={data.decklist} cards={data.cards} />
		{/snippet}
	</DeckHeader>

	<div
		class="decklist__body"
		class:decklist__body--writeup={data.writeup &&
			active_tab !== 'table' &&
			active_tab !== 'packs'}
	>
		<div class="decklist__deck">
			<DeckDetails
				identity={data.identity}
				decklist={data.decklist}
				cards={data.cards}
				sets={data.sets}
				bind:active_tab
			/>
		</div>

		{#if data.writeup}
			<DeckWriteup html={data.writeup} />
		{/if}
	</div>
</Container>

<Printer decklist={data.decklist} cards={data.cards} />

<style>
	:global(.decklist) {
		display: grid;
		gap: var(--space-6);
		padding-block: var(--page-top) var(--page-bottom);
	}

	.decklist__byline {
		margin: 0;
		color: var(--text-muted);
	}

	.decklist__byline a {
		color: var(--text);
	}

	.decklist__body {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
		gap: var(--space-8);
		align-items: start;
	}

	.decklist__body--writeup {
		grid-template-columns: minmax(0, 1fr) minmax(0, 40rem);
	}

	.decklist__body--writeup .decklist__deck {
		position: sticky;
		top: var(--space-4);
		max-block-size: calc(100dvh - 2 * var(--space-4));
		overflow-y: auto;
		overscroll-behavior: contain;
	}
</style>
