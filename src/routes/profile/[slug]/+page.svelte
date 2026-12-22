<script lang="ts">
	import type { PageServerData, PageData } from './$types';
	import type { Decklist, Review } from '$lib/types';
	import Container from '$lib/components/ui/Container.svelte';
	import DecklistPreview from '$lib/components/decklist/DecklistPreview.svelte';
	import ReviewItem from '$lib/components/ReviewItem.svelte';
	import Header from '$lib/components/layout/Header.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import { format_date } from '$lib/utils';
	import Ghost from '$lib/components/ui/Ghost.svelte';
	import HeaderImage from '$lib/components/HeaderImage.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: PageServerData &
			PageData & {
				// TODO: review this, as only included to bypass type errors on streamed data by explicitly typing them as promises, but not sure if this is the best way to handle it
				decks: Promise<Decklist[]>;
				reviews: Promise<Review[]>;
			};
	}

	let { data }: Props = $props();
</script>

<Header title={data.user.name ?? m.unnamed_user()}>
	{#snippet icon()}
		<Icon name={data.user.faction} size="xl" />
	{/snippet}

	<p>{m.reputation()}: {data.user.reputation}</p>
	<p>{m.creation()}: {format_date(data.user.creation)}</p>

	{#if data.user.donation}
		<p>{m.donation()}: {data.user.donation}</p>
	{/if}

	{#if data.user.always_be_running_url}
		<p>
			<a href={data.user.always_be_running_url} target="_blank">
				<!-- TODO: add ABR icon -->
				{m.always_be_running_profile()}
			</a>
		</p>
	{/if}

	<form method="POST" action={data.meta.is_following ? '?/unfollow' : '?/follow'}>
		{#if data.meta.is_following}
			<Button type="submit">{m.unfollow()}</Button>
		{:else}
			<Button type="submit">{m.follow()}</Button>
		{/if}
	</form>
</Header>

<Container>
	<div data-id="decks">
		{#await data.decks}
			{#each Array(3) as _}
				<Ghost />
			{/each}
		{:then decks}
			{#if decks.length > 0}
				<h2>{decks.length} {m.published_decklists()}</h2>
				{#each decks as deck (deck.id)}
					<DecklistPreview decklist={deck} />
				{/each}
			{:else}
				<p>{m.no_published_decklists()}</p>
			{/if}
		{:catch error}
			<p>{m.error_loading()}: {error.message}</p>
		{/await}
	</div>

	<div data-id="reviews">
		{#await data.reviews}
			{#each Array(2) as _}
				<Ghost />
			{/each}
		{:then reviews}
			{#if reviews.length > 0}
				<h2>{reviews.length} {m.published_reviews()}</h2>
				{#each reviews as review (review.id)}
					<ReviewItem {review} />
				{/each}
			{:else}
				<p>{m.no_published_reviews()}</p>
			{/if}
		{:catch error}
			<p>{m.error_loading()}: {error.message}</p>
		{/await}
	</div>
</Container>

<HeaderImage card={`/assets/factions/${data.user.faction}.png`} faction={data.user.faction} />
