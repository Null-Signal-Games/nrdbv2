<script lang="ts">
	import { m } from '$lib/paraglide/messages';
	import type { Review as ReviewData } from '$lib/types';
	import Review from '$lib/components/review/Item.svelte';
	import Button from '$lib/components/ui/Button.svelte';

	interface Props {
		reviews: Promise<ReviewData[]>;
	}

	let { reviews }: Props = $props();
</script>

{#await reviews}
	{m.loading()}
{:then reviews}
	<section class="card-section">
		<header class="reviews-header">
			<h2>
				{m.reviews()}
				{#if reviews.length > 0}<span class="count">{reviews.length}</span>{/if}
			</h2>
			<Button color="secondary" size="sm">{m.write_a_review()}</Button>
		</header>
		{#if reviews.length > 0}
			<div class="reviews">
				{#each reviews as review (review.id)}
					<Review {review} />
				{/each}
			</div>
		{:else}
			<p>{m.no_reviews_yet()}</p>
		{/if}
	</section>
{:catch error}
	<p>{m.error_loading()}: {error.message}</p>
{/await}

<style>
	.card-section {
		padding: 1.5rem;
		background-color: var(--foreground);
		border: 1px solid var(--border);
	}

	.reviews-header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		justify-content: space-between;
		gap: var(--space-2) var(--space-4);
		margin-bottom: 1rem;
	}

	h2 {
		display: flex;
		align-items: center;
		gap: var(--space-2);
		margin: 0;
		font-size: var(--font-size-xl);
	}

	.count {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-normal);
		color: var(--text-muted);
	}

	.reviews {
		display: grid;
		grid-template-columns: minmax(0, 1fr);
	}
</style>
