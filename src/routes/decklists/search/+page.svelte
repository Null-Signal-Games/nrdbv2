<script lang="ts">
	import { page } from '$app/state';
	import Container from '$lib/components/ui/Container.svelte';
	import Header from '$lib/components/layout/Header.svelte';
	import { getCardsByIds } from '$lib/db/cards';
	import CardCombobox from '$lib/components/card/CardCombobox.svelte';
	import DecklistTiles from '$lib/components/decklist/DecklistTiles.svelte';
	import type { ComboboxItem } from '$lib/components/ui/combobox';
	import { FACTIONS, NRDB_API_URL } from '$lib/constants';
	import { faction_name } from '$lib/i18n';
	import type { Decklist } from '$lib/types';
	import { m } from '$lib/paraglide/messages.js';

	let search_results = $state<Decklist[]>([]);
	let is_searching = $state<boolean>(false);
	let has_searched = $state<boolean>(false);
	let search_error = $state<string | null>(null);
	let included_cards = $state<ComboboxItem[]>([]);
	let excluded_cards = $state<ComboboxItem[]>([]);

	const included_cards_label = m.contains_cards();
	const excluded_cards_label = m.excludes_cards();

	const url_card_ids = $derived(page.url.searchParams.getAll('cards[]').filter(Boolean));

	const search = async (filters: Record<string, string>) => {
		const parameters = new URLSearchParams({
			'page[size]': '20',
			sort: '-created_at',
			...filters
		});

		is_searching = true;
		search_error = null;

		try {
			const response = await fetch(`${NRDB_API_URL}/decklists?` + parameters.toString());
			if (!response.ok) throw new Error(m.netrunnerdb_returned({ status: response.status }));

			const json = await response.json();
			search_results = json.data;
		} catch (error) {
			search_results = [];
			search_error = error instanceof Error ? error.message : m.search_failed();
		} finally {
			is_searching = false;
			has_searched = true;
		}
	};

	$effect(() => {
		if (url_card_ids.length === 0) return;

		included_cards = url_card_ids.map((id) => ({ id, title: id }));
		void search({ 'filter[card_id]': url_card_ids.join(',') });

		let cancelled = false;

		void (async () => {
			try {
				const cards = await getCardsByIds(url_card_ids);
				if (cancelled) return;
				const titles = new Map(cards.map((card) => [card.id, card.attributes.title]));
				included_cards = included_cards.map((card) => ({
					...card,
					title: titles.get(card.id) ?? card.title
				}));
			} catch (error) {
				console.error('[DECKLIST] Failed to resolve card titles:', error);
			}
		})();

		return () => {
			cancelled = true;
		};
	});

	const on_submit = async (event: Event) => {
		event.preventDefault();

		const form_data = new FormData(event.target as HTMLFormElement);
		const filters: Record<string, string> = {};

		const faction = form_data.get('faction');
		if (faction) filters['filter[faction_id]'] = String(faction);

		const author = form_data.get('author');
		if (author) filters['filter[user_id][match]'] = String(author);

		const title = form_data.get('title');
		if (title) filters['filter[name][match]'] = String(title);

		if (included_cards.length > 0) {
			filters['filter[card_id]'] = included_cards.map((card) => card.id).join(',');
		}

		if (excluded_cards.length > 0) {
			filters['filter[exclude_card_id]'] = excluded_cards.map((card) => card.id).join(',');
		}

		await search(filters);
	};
</script>

<Header title={m.decklists()} />

<Container>
	<form class="fields" onsubmit={on_submit}>
		<div class="field">
			<label for="faction">{m.faction()}</label>
			<select name="faction" id="faction">
				<option value="">{m.ignore()}</option>
				{#each FACTIONS as faction_id (faction_id)}
					<option value={faction_id}>{faction_name(faction_id)}</option>
				{/each}
			</select>
		</div>

		<div class="field">
			<label for="author">{m.author_name()}</label>
			<input type="text" name="author" id="author" placeholder={m.enter_author_name()} />
		</div>

		<div class="field">
			<label for="title">{m.decklist_name()}</label>
			<input type="text" name="title" id="title" placeholder={m.enter_decklist_name()} />
		</div>

		<div class="field field--cards">
			<span class="field__label" aria-hidden="true">{included_cards_label}</span>
			<CardCombobox
				label={included_cards_label}
				value={included_cards}
				onchange={(next) => (included_cards = next)}
			/>
		</div>

		<div class="field field--cards">
			<span class="field__label" aria-hidden="true">{excluded_cards_label}</span>
			<CardCombobox
				label={excluded_cards_label}
				value={excluded_cards}
				onchange={(next) => (excluded_cards = next)}
			/>
		</div>

		<button type="submit" disabled={is_searching}>{m.search()}</button>
	</form>

	<h2>{m.search_results()}</h2>
	<section class="search-results">
		{#if search_error}
			<p role="alert">{search_error}</p>
		{:else if is_searching}
			<div>{m.searching()}</div>
		{:else if search_results.length > 0}
			<DecklistTiles tiles={search_results.map((decklist) => ({ decklist }))} />
		{:else if has_searched}
			<div class="no-results">{m.no_decklists_found_matching_your_criteria()}</div>
		{/if}
	</section>
</Container>

<style>
	.fields {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2) var(--space-3);
	}

	.field {
		display: flex;
		align-items: center;
		gap: var(--space-2);
	}

	.field--cards {
		flex: 1 1 100%;
	}

	.field__label {
		flex-shrink: 0;
	}

	.field input {
		box-sizing: border-box;
		width: 10rem;
	}
</style>
