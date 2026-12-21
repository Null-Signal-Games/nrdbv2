<script lang="ts">
	import { tooltip } from '$lib/store';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Icon from '$lib/components/Icon.svelte';
	import Influence from '$lib/components/Influence.svelte';
	import FormatText from '$lib/components/FormatText.svelte';
	import Tooltip from '$lib/components/Tooltip.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { card_types } from '$lib/i18n';
	import { m } from '$lib/paraglide/messages.js';

	const card = $derived($tooltip.content?.kind === 'card' ? $tooltip.content.card : null);
</script>

{#if card}
	<Tooltip label={m.card_preview()}>
		<div class="tooltip__image">
			<CardImage {card} />
		</div>
		<div class="tooltip__meta">
			<div>
				<p class="tooltip__heading">
					<a href={localizeHref(`/card/${card.id}`)}>{card.attributes.title}</a>
				</p>
				<span>
					<Icon name={card.attributes.card_type_id} size="sm" />
					{card_types[card.attributes.card_type_id]}
				</span>
				{#if card.attributes.influence_cost}
					<Influence
						text={true}
						count={card.attributes.influence_cost}
						theme={card.attributes.faction_id}
						total={true}
					/>
				{/if}
			</div>
			{#if card.attributes.text}
				<div data-faction-theme={card.attributes.faction_id}>
					<FormatText text={card.attributes.text} />
				</div>
			{/if}
		</div>
	</Tooltip>
{/if}

<style>
	.tooltip__image {
		max-width: 140px;
	}

	.tooltip__heading {
		margin-bottom: 0;
	}
</style>
