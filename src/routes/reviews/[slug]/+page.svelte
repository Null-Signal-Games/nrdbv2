<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import CardImage from '$lib/components/card/CardImage.svelte';
	import Meta from '$lib/components/card/CardMeta.svelte';
	import Review from '$lib/components/ReviewItem.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData & PageData;
	}

	let { data }: Props = $props();
</script>

{#if data.card}
	<Header title={`${m.reviews()}: ${data.card.attributes.title}`} />

	<Container>
		<div style="display: grid; gap: 1rem; grid-template-columns: 200px 1fr;">
			<Meta card={data.card}>
				<CardImage card={data.card} />
			</Meta>
			<ul>
				{#each data.reviews as review (review.id)}
					<li>
						<Review {review} />
					</li>
				{/each}
			</ul>
		</div>
	</Container>
{:else}
	<Header title={m.reviews()} />
	<Container>
		<p>{m.no_reviews_for_this_card()}</p>
	</Container>
{/if}
