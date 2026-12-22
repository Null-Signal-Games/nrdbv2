<script lang="ts">
	import CardImage from '$lib/components/card/CardImage.svelte';
	import type { Card } from '$lib/types';
	import Quantity from '$lib/components/card/CardQuantity.svelte';

	interface Props {
		readonly card: Card;
		readonly copies: number;
	}

	let { card, copies }: Props = $props();

	const stack_indices = $derived(
		Array.from({ length: copies }, (_, index) => copies - 1 - index)
	);
</script>

<span class="deck-grid-stack" aria-hidden="true">
	{#each stack_indices as copyIndex (`${card.id}-${copyIndex}`)}
		<span class="deck-grid-stack__copy" style:--rotation-index={Math.min(copyIndex, 5)}>
			<CardImage {card} href={null} />
		</span>
	{/each}
	<Quantity value={copies} />
</span>

<style>
	.deck-grid-stack {
		position: relative;
		isolation: isolate;
		display: block;
		inline-size: 100%;
		aspect-ratio: var(--card-aspect-ratio);
	}

	.deck-grid-stack__copy {
		position: absolute;
		inset: 0;
		display: block;
		transform: rotate(calc(var(--rotation-index) * -2.5deg));
		transform-origin: left bottom;
		pointer-events: none;
	}
</style>
