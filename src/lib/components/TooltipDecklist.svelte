<script lang="ts">
	import { db_ready, tooltip } from '$lib/store';
	import { fetchDecklist } from '$lib/decklists';
	import { getCardsByIds } from '$lib/cards';
	import type { Card, Decklist } from '$lib/types';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';

	const decklist_id = $derived(
		$tooltip.content?.kind === 'decklist' ? $tooltip.content.decklist_id : null
	);

	let decklist = $state<Decklist | null>(null);
	let identity = $state<Card | null>(null);
	let is_loading = $state(false);
	let not_found = $state(false);

	$effect(() => {
		const id = decklist_id;
		if (!id) return;

		let cancelled = false;

		const load = async () => {
			decklist = null;
			identity = null;
			not_found = false;
			is_loading = true;

			try {
				const fetched = await fetchDecklist(id);
				if (cancelled) return;

				if (fetched) {
					decklist = fetched;
				} else {
					not_found = true;
				}
			} catch (error) {
				console.error('[TOOLTIP] Failed to load decklist:', error);
				if (!cancelled) not_found = true;
			} finally {
				if (!cancelled) is_loading = false;
			}
		};

		void load();

		return () => {
			cancelled = true;
		};
	});

	$effect(() => {
		const identity_card_id = decklist?.attributes.identity_card_id;
		if (!identity_card_id || !$db_ready) return;

		let cancelled = false;

		void (async () => {
			try {
				const [card] = await getCardsByIds([identity_card_id]);
				if (!cancelled) identity = card ?? null;
			} catch (error) {
				console.error('[TOOLTIP] Failed to load identity card:', error);
			}
		})();

		return () => {
			cancelled = true;
		};
	});

	// TODO(api) get likes/favourites from private API
	// const likes = $derived(x.likes ?? null);
	// const favourites = $derived(x.favourites ?? null);
</script>

{#if decklist_id}
	<Tooltip label={m.decklist_preview()}>
		<div class="tooltip__image">
			{#if identity}
				<CardImage card={identity} href={null} />
			{:else if decklist}
				<span
					class="tooltip__faction"
					data-faction-theme={decklist.attributes.faction_id}
					aria-hidden="true"
				>
					<Icon
						name={decklist.attributes.faction_id}
						size="fill"
						theme={decklist.attributes.faction_id}
					/>
				</span>
			{/if}
		</div>

		<div class="tooltip__meta">
			{#if decklist}
				<div class="tooltip__decklist">
					<p class="tooltip__heading">
						<a href={localizeHref(`/decklist/${decklist.id}`)}
							>{decklist.attributes.name}</a
						>
					</p>

					{#if identity}
						<span class="tooltip__identity">
							<Icon
								name={decklist.attributes.faction_id}
								size="sm"
								theme={decklist.attributes.faction_id}
							/>
							{identity.attributes.title}
						</span>
					{/if}

					<dl class="tooltip__stats">
						<div>
							<dt>{m.cards()}</dt>
							<dd>{decklist.attributes.num_cards}</dd>
						</div>
						<div>
							<dt>{m.influence()}</dt>
							<dd data-faction-theme={decklist.attributes.faction_id}>
								{decklist.attributes.influence_spent}
							</dd>
						</div>
					</dl>

					<p class="tooltip__author">
						{m.by()}
						<a href={localizeHref(`/profile/${decklist.attributes.user_id}`)}>
							{decklist.attributes.user_id}
						</a>
					</p>

					<!-- {#if likes !== null || favourites !== null}
						<div class="tooltip__social">
							{#if likes !== null}
								<span aria-label="{likes} {m.likes()}">
									<Icon name="heart" size="sm" label={m.likes()} />
									{likes}
								</span>
							{/if}
							{#if favourites !== null}
								<span aria-label="{favourites} {m.favourites()}">
									<Icon name="star" size="sm" label={m.favourites()} />
									{favourites}
								</span>
							{/if}
						</div>
					{/if} -->
				</div>
			{:else if is_loading}
				<p class="tooltip__status">{m.loading()}&hellip;</p>
			{:else if not_found}
				<p class="tooltip__status">{m.decklist_not_found()}</p>
			{/if}
		</div>
	</Tooltip>
{/if}

<style>
	.tooltip__heading {
		margin-bottom: 0;
	}

	.tooltip__image {
		max-width: 140px;
		min-width: 60px;
		display: flex;
		justify-content: center;
	}

	.tooltip__faction {
		display: flex;
		align-items: center;
		justify-content: center;
		block-size: 100%;
	}

	.tooltip__decklist {
		display: flex;
		flex-direction: column;
		gap: var(--space-2, 0.5rem);
	}

	.tooltip__identity {
		display: flex;
		align-items: center;
		gap: var(--space-1, 0.25rem);
	}

	.tooltip__stats {
		display: flex;
		gap: var(--space-4, 1rem);
		margin: 0;

		& div {
			display: flex;
			gap: var(--space-1, 0.25rem);
		}

		& dt {
			color: var(--text-muted, inherit);
		}

		& dd {
			margin: 0;
		}
	}

	.tooltip__author {
		margin: 0;
	}

	.tooltip__social {
		display: flex;
		gap: var(--space-4, 1rem);

		& span {
			display: flex;
			align-items: center;
			gap: var(--space-1, 0.25rem);
		}
	}

	.tooltip__status {
		margin: 0;
	}
</style>
