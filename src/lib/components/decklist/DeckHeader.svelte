<script lang="ts">
	import { type Snippet } from 'svelte';
	import type { Card } from '$lib/types';
	import { openCardModal } from '$lib/store';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';

	interface Props {
		identity: Card;
		name: string;
		compact?: boolean;
		children?: Snippet;
		actions?: Snippet;
	}

	let { identity, name, compact = false, children, actions }: Props = $props();

	const faction_id = $derived(identity.attributes.faction_id);
	const [identity_name, identity_subtitle] = $derived(identity.attributes.title.split(': '));
</script>

<header class="deck-header" class:deck-header--compact={compact}>
	<button
		type="button"
		class="deck-header__art"
		aria-haspopup="dialog"
		aria-label={identity.attributes.title}
		onclick={() => openCardModal(identity)}
	>
		<CardImage card={identity} href={null} />
	</button>

	<div class="deck-header__info">
		<span class="deck-header__watermark watermark" aria-hidden="true">
			<Icon
				name={faction_id}
				theme={faction_id}
				size="none"
				class="deck-header__watermark-icon"
			/>
		</span>

		<div class="deck-header__details">
			<hgroup class="deck-header__heading">
				<h1 class="deck-header__title">{name}</h1>
				<p class="deck-header__identity">
					<Icon name={faction_id} theme={faction_id} />
					{identity_name}
					{#if identity_subtitle}
						<span>{identity_subtitle}</span>
					{/if}
				</p>

				{#if compact && children}
					{@render children()}
				{/if}
			</hgroup>

			{#if !compact && children}
				<hr />
				{@render children()}
			{/if}

			{#if actions}
				<div class="deck-header__actions">
					{@render actions()}
				</div>
			{/if}
		</div>
	</div>
</header>

<style>
	.deck-header {
		display: grid;
		grid-template-columns: 13rem minmax(0, 1fr);
	}

	.deck-header__art {
		position: relative;
		z-index: var(--layer-raised);
		align-self: center;
		padding: 0;
		border: 0;
		border-radius: var(--card-radius);
		background: transparent;
		cursor: zoom-in;
	}

	.deck-header__art:focus-visible {
		outline: 3px solid currentColor;
		outline-offset: 3px;
	}

	.deck-header__info {
		box-sizing: border-box;
		position: relative;
		display: flex;
		overflow: hidden;
		margin-block: 0.75rem;
		margin-inline-start: -1rem;
		padding: 1rem 1rem 1rem 2rem;
		background-color: var(--foreground);
		border: 1px solid var(--border);
	}

	.deck-header__watermark {
		position: absolute;
		inset: 0;
		display: flex;
		align-items: center;
		justify-content: flex-end;
		opacity: 0.12;
		pointer-events: none;
	}

	.deck-header__watermark :global(.deck-header__watermark-icon) {
		width: auto;
		height: 140%;
		translate: 20% 0;
	}

	.deck-header__details {
		position: relative;
		flex: 1;
		display: flex;
		flex-direction: column;
		gap: var(--space-3);
	}

	.deck-header__details hr {
		width: 100%;
		margin: 0;
		border: none;
		border-top: 1px solid var(--border);
	}

	.deck-header__heading {
		display: grid;
		gap: var(--space-1);
	}

	.deck-header__title {
		margin: 0;
		font-size: var(--font-size-3xl);
		line-height: var(--leading-tight);
		overflow-wrap: anywhere;
	}

	.deck-header__identity {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-2);
		margin: 0;
		font-size: var(--font-size-lg);
		font-weight: var(--font-weight-semibold);
	}

	.deck-header__identity > :global(svg) {
		align-self: baseline;
		width: 1em;
		height: 1em;
		translate: 0 0.12em;
	}

	.deck-header__identity span {
		color: var(--text-muted);
		font-weight: var(--font-weight-normal);
	}

	.deck-header__actions {
		display: flex;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.deck-header--compact {
		grid-template-columns: 6rem minmax(0, 1fr);
	}

	.deck-header--compact .deck-header__info {
		margin-block: 0.5rem;
		padding: 0.75rem 0.75rem 0.75rem 1.75rem;
	}

	.deck-header--compact .deck-header__details {
		flex-direction: row;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
	}

	.deck-header--compact .deck-header__heading {
		display: flex;
		flex: 1 1 16rem;
		flex-direction: column;
		align-self: stretch;
		min-inline-size: 0;
		line-height: var(--leading-tight);
	}

	.deck-header--compact .deck-header__title {
		font-size: var(--font-size-xl);
	}

	.deck-header--compact .deck-header__identity {
		font-size: var(--font-size-base);
	}

	.deck-header--compact .deck-header__identity + :global(*) {
		margin-block-start: auto;
		padding-block-start: 0.5rem;
	}

	@media (max-width: 640px) {
		.deck-header {
			--deck-header-inset: 1rem;
			--deck-header-art-width: 5.5rem;

			grid-template-columns: minmax(0, 1fr);

			& .deck-header__art {
				grid-area: 1 / 1;
				align-self: start;
				width: var(--deck-header-art-width);
				margin: calc(var(--deck-header-inset) + 1px);
			}

			& .deck-header__info {
				grid-area: 1 / 1;
				margin: 0;
				padding: var(--deck-header-inset);
			}

			&:not(.deck-header--compact) .deck-header__heading {
				align-content: center;
				min-height: calc(var(--deck-header-art-width) / var(--card-aspect-ratio));
				padding-inline-start: calc(var(--deck-header-inset) + var(--deck-header-art-width));
			}

			& .deck-header__title {
				font-size: var(--font-size-xl);
			}

			& .deck-header__identity {
				display: block;
				font-size: var(--font-size-base);
			}
		}

		.deck-header--compact {
			--deck-header-inset: 0.75rem;
			--deck-header-art-width: 4.5rem;

			& .deck-header__info {
				padding-inline-start: calc(
					var(--deck-header-inset) * 2 + var(--deck-header-art-width)
				);
			}

			& .deck-header__heading {
				flex-basis: 100%;
			}

			& .deck-header__title {
				font-size: var(--font-size-lg);
			}
		}
	}
</style>
