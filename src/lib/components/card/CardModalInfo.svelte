<script lang="ts">
	import { Dialog } from 'bits-ui';
	import { resolve } from '$app/paths';
	import type { Card, Printing } from '$lib/types';
	import CardCost from './CardCost.svelte';
	import CardStat from './CardStat.svelte';
	import CardStats from './CardStats.svelte';
	import { get_illustrator_credits } from '$lib/components/card/illustrators';
	import { getCardModalStats } from './modal_stats';
	import FormatText from '$lib/components/FormatText.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { card_types } from '$lib/i18n';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		card: Card;
		printing: Printing | null;
	}

	let { card, printing }: Props = $props();

	const attributes = $derived(printing?.attributes ?? card.attributes);
	const illustrators = $derived(printing ? get_illustrator_credits(printing) : []);
	const stats = $derived(getCardModalStats(attributes));
</script>

<span class="card-modal__watermark watermark" aria-hidden="true">
	<Icon name={attributes.faction_id} size="none" class="card-modal__watermark-icon" />
</span>

<div class="card-modal__details">
	<div class="card-modal__title-row">
		{#if attributes.cost != null}
			<CardCost cost={attributes.cost} type={attributes.card_type_id} />
		{/if}
		<Dialog.Title class="card-modal__title"
			>{attributes.is_unique ? '◆ ' : ''}{attributes.title}</Dialog.Title
		>
		{#if stats.title}
			<span class="card-modal__title-stat">
				<CardStat stat={stats.title} icon_size="md" />
			</span>
		{/if}
	</div>

	<hr />

	<Dialog.Description class="card-modal__type">
		<strong>{card_types[attributes.card_type_id]}</strong>{attributes.display_subtypes
			? `: ${attributes.display_subtypes}`
			: ''}
	</Dialog.Description>

	{#if attributes.text || printing?.attributes.flavor}
		<hr />
		<div class="card-modal__text">
			{#if attributes.text}
				<FormatText text={attributes.text} />
			{/if}
			{#if printing && printing.attributes.flavor}
				<div class="card-modal__flavor">
					<FormatText text={printing.attributes.flavor} />
				</div>
			{/if}
		</div>
	{/if}

	<hr />

	<CardStats {attributes} spread />

	{#if printing}
		<hr />
		<p class="card-modal__credits">
			{#if illustrators.length}
				{m.illustrated_by()}
				{#each illustrators as illustrator, index (illustrator.id ?? illustrator.name)}
					{#if index > 0},
					{/if}
					{#if illustrator.id}
						<a
							href={localizeHref(
								resolve('/illustrators/[slug]', { slug: illustrator.id })
							)}
						>
							{illustrator.name}
						</a>
					{:else}
						{illustrator.name}
					{/if}
				{/each}
			{/if}
			{#if illustrators.length}
				&middot;
			{/if}
			<a
				href={localizeHref(
					resolve('/sets/[slug]', { slug: printing.attributes.card_set_id })
				)}>{printing.attributes.card_set_name}</a
			>&nbsp;#{printing.attributes.position_in_set}
		</p>
	{/if}
</div>
