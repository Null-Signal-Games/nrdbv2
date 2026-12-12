<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import { afterNavigate, replaceState } from '$app/navigation';
	import { page } from '$app/state';
	import { NRDB_API_URL } from '$lib/constants';
	import Meta from '$lib/components/Meta.svelte';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import CardCost from '$lib/components/card/CardCost.svelte';
	import CardStat from '$lib/components/card/CardStat.svelte';
	import CardStats from '$lib/components/card/CardStats.svelte';
	import PrintingSelector from '$lib/components/card/PrintingSelector.svelte';
	import PrintingCredits from '$lib/components/card/PrintingCredits.svelte';
	import CardRulings from '$lib/components/card/CardRulings.svelte';
	import CardReviews from '$lib/components/card/CardReviews.svelte';
	import { getCardModalStats } from '$lib/components/card/modal-stats';
	import Icon from '$lib/components/Icon.svelte';
	import { card_types, card_sub_types } from '$lib/i18n';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { createHref } from '$lib/decklist_params';
	import { setQueryParams } from '$lib/query_params';
	import { getHighResImage } from '$lib/images';
	import FormatText from '$lib/components/FormatText.svelte';
	import Container from '$lib/components/Container.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import Share from '$lib/components/ui/Share.svelte';
	import { m, next, previous } from '$lib/paraglide/messages';
	import HeaderImage from '$lib/components/HeaderImage.svelte';
	import { to_public_url } from '$lib/utils';
	import { getCardNeighbors } from '$lib/cards';
	import { db_ready } from '$lib/store';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();

	const agenda_stat = $derived(getCardModalStats(data.card.attributes).title);

	const subtypes = $derived(
		data.card.attributes.card_subtype_ids.map((subtype) => card_sub_types[subtype]).join(', ')
	);

	const printings = $derived(
		[...data.printings].sort((a, b) =>
			b.attributes.date_release.localeCompare(a.attributes.date_release)
		)
	);

	let selected_printing_id = $state(page.url.searchParams.get('printing'));

	const default_printing = $derived(
		printings.find((item) => item.id === data.card.attributes.latest_printing_id) ??
			printings[0]
	);
	const printing = $derived(
		printings.find((item) => item.id === selected_printing_id) ?? default_printing
	);

	afterNavigate(async ({ complete }) => {
		await complete;
		const url = new URL(location.href);
		selected_printing_id = url.searchParams.get('printing');

		if (selected_printing_id !== null && selected_printing_id !== printing?.id) {
			selected_printing_id = null;
			url.searchParams.delete('printing');
			replaceState(url, page.state);
		}
	});

	const public_url = $derived(to_public_url(localizeHref(`/card/${data.card.id}`)));

	const select_printing = (printing_id: string) => {
		if (!default_printing) return;
		const url = new URL(location.href);
		setQueryParams(url.searchParams, printing_id, default_printing.id, 'printing');
		if (url.href !== location.href) replaceState(url, page.state);
		selected_printing_id = url.searchParams.get('printing');
	};

	const neighbors = $derived(
		data.card_prev || data.card_next || !$db_ready
			? { prev: data.card_prev, next: data.card_next }
			: getCardNeighbors(data.card.id)
	);
</script>

<Meta title={data.card.attributes.title}>
	{#await neighbors then { prev: card_prev, next: card_next }}
		{#if card_prev}
			<link rel="preload" href={getHighResImage(card_prev)} as="image" fetchpriority="high" />
		{/if}

		{#if card_next}
			<link rel="preload" href={getHighResImage(card_next)} as="image" fetchpriority="high" />
		{/if}
	{/await}
</Meta>

<Container>
	<div
		class="card-page"
		style="--faction: var(--{data.card.attributes.faction_id}); --faction-contrast: var(--{data
			.card.attributes.faction_id}-contrast)"
	>
		<aside class="rail">
			<div class="cover">
				{#if !printing || printing.id === data.card.attributes.latest_printing_id}
					<CardImage card={data.card} hasTransition={true} href={null} />
				{:else}
					<CardImage card={printing} href={null} />
				{/if}
			</div>

			{#if printings.length > 1}
				<div class="printings">
					<PrintingSelector
						{printings}
						selected_id={printing?.id}
						onselect={select_printing}
					/>
				</div>
			{/if}

			<div class="actions">
				<Button href={localizeHref(`/decklists/search?cards[]=${data.card.id}`)}>
					<Icon name="subroutine" size="sm" />
					{m.decklists_with_this_card()}
				</Button>
				{#if data.card.attributes.card_type_id.includes('_identity')}
					<Button
						href={localizeHref(createHref({ identity: data.card.id }))}
						color="secondary"
					>
						{m.create_deck_with_this_identity()}
					</Button>
				{/if}
				<Button
					href={`${NRDB_API_URL}/cards/${data.card.id}`}
					target="_blank"
					color="secondary"
				>
					<Icon name="subroutine" size="sm" />
					{m.view_on_netrunnerdb()}
				</Button>
				<Share
					title={data.card.attributes.title}
					text={data.card.attributes.text ?? ''}
					url={public_url}
					label={m.share()}
					size="md"
				/>
			</div>
		</aside>

		<div class="main">
			<div class="info">
				<div class="info-head">
					<div class="title-row">
						{#if data.card.attributes.cost !== null}
							<CardCost
								cost={data.card.attributes.cost}
								type={data.card.attributes.card_type_id}
							/>
						{/if}
						<h1 class="title">
							{data.card.attributes.is_unique ? '◆ ' : ''}{data.card.attributes.title}
						</h1>

						{#await neighbors then { prev: card_prev, next: card_next }}
							{#if card_prev}
								<Button
									href={localizeHref(`/card/${card_prev.id}`)}
									color="secondary"
								>
									{previous()}
								</Button>
							{/if}
							{#if card_next}
								<Button
									href={localizeHref(`/card/${card_next.id}`)}
									color="secondary"
								>
									{next()}
								</Button>
							{/if}
						{/await}
					</div>

					<hr />

					<div class="type-row">
						<p class="type">
							<strong>{card_types[data.card.attributes.card_type_id]}</strong
							>{subtypes ? `: ${subtypes}` : ''}
						</p>
						<div class="stats-row">
							<CardStats attributes={data.card.attributes} link_faction />
							{#if agenda_stat}
								<CardStat stat={agenda_stat} />
							{/if}
						</div>
					</div>
				</div>

				<div class="info-body">
					<hr />

					{#if data.card.attributes.text}
						<div class="card-text">
							<FormatText text={data.card.attributes.text} />
						</div>
					{/if}

					{#if printing?.attributes.flavor}
						<p class="flavor">{printing.attributes.flavor}</p>
					{/if}

					{#if printing}
						<hr />
						<PrintingCredits {printing} />
					{/if}
				</div>
			</div>

			{#key data.card.id}
				<CardRulings rulings={data.rulings} />
			{/key}
			<CardReviews reviews={data.reviews} />
		</div>
	</div>
</Container>

<HeaderImage card={data.card} />

<style>
	.card-page {
		display: grid;
		grid-template-columns: 340px minmax(0, 1fr);
		gap: var(--space-6);
		align-items: start;
		padding-block: var(--page-top) var(--page-bottom);
	}

	.rail {
		position: sticky;
		top: var(--page-top);
		display: grid;
		gap: var(--space-4);
	}

	.actions {
		display: grid;
		gap: var(--space-2);
	}

	.actions :global(.button) {
		width: 100%;
	}

	.main {
		display: grid;
		gap: var(--space-4);
		min-width: 0;
	}

	.info-head,
	.info-body {
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
		background-color: var(--foreground);
		border: 1px solid var(--border);
	}

	.info-head {
		padding: 1.5rem 1.5rem 0;
		border-bottom: none;
	}

	.info-body {
		padding: 0.75rem 1.5rem 1.5rem;
		border-top: none;
		box-shadow: 0 6px 12px -6px rgb(0 0 0 / 0.12);
	}

	.info hr {
		width: 100%;
		margin: 0;
		border: none;
		border-top: 1px solid var(--border);
	}

	.title-row {
		--card-cost-size: 2.5rem;
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.title {
		flex: 1 1 auto;
		min-width: 0;
		margin: 0;
		font-size: var(--font-size-3xl);
		overflow-wrap: anywhere;
	}

	.type {
		margin: 0;
	}

	.card-text {
		font-size: var(--font-size-lg);
		line-height: 1.55;
	}

	.card-text :global(.formatted-text) {
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.card-text :global(p) {
		margin: 0;
	}

	.flavor {
		margin: 0;
		font-style: italic;
		color: var(--text-muted);
	}

	.type-row {
		display: flex;
		flex-direction: column;
		align-items: flex-start;
		gap: var(--space-2);
	}

	.stats-row {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	@media (max-width: 900px) {
		.card-page {
			grid-template-columns: minmax(0, 1fr);
		}

		.rail {
			position: static;
		}

		.cover :global(img.card) {
			width: min(62%, 300px);
			margin-inline: auto;
		}
	}
	@media (max-width: 640px) {
		.info-head {
			padding: 1.25rem 1.25rem 0;
		}

		.info-body {
			padding: 0.75rem 1.25rem 1.25rem;
		}

		.title {
			font-size: var(--font-size-2xl);
		}
	}
</style>
