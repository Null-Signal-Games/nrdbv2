<script lang="ts">
	import type { Card, Decklist } from '$lib/types';
	import { getHighResImage } from '$lib/model/images';

	interface Props {
		decklist: Decklist;
		cards: Card[];
	}

	let { decklist, cards }: Props = $props();

	// Filter the cards to only those designed by Null Signal Games
	const nsg_cards = $derived(
		cards.filter((card) => card.attributes.designed_by.includes('null_signal_games'))
	);

	const cards_formatted = $derived<Card[]>([
		// Place identity first
		...nsg_cards.filter((card) => card.attributes.card_type_id.endsWith('_identity')),
		// Then the rest of the cards
		...nsg_cards.filter((card) => !card.attributes.card_type_id.endsWith('_identity'))
	]);
</script>

<div class="printer">
	{#each cards_formatted as card (card.id)}
		<!-- eslint-disable-next-line @typescript-eslint/no-unused-vars -->
		{#each Array(decklist.attributes.card_slots[card.id]) as _, index (index)}
			<div
				class="printer__card"
				style="--image: url({getHighResImage(
					card,
					'xlarge'
				)}); background-image: var(--image)"
			></div>
		{/each}
	{/each}
</div>
