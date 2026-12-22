<script lang="ts">
	import { format_date } from '$lib/utils';
	import Comment from '$lib/components/Comment.svelte';
	import Icon from '$lib/components/ui/Icon.svelte';
	import type { Review } from '$lib/types';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		review: Review;
	}

	let { review }: Props = $props();
</script>

<article data-id="review" class="review">
	<header class="review__meta">
		<a class="review__author" href={localizeHref(`/profile/${review.attributes.username}`)}>
			{review.attributes.username}
		</a>
		<span class="review__date">
			·
			<time datetime={review.attributes.created_at}>
				{format_date(review.attributes.created_at)}
			</time>
		</span>
	</header>

	<p class="review__body">
		{review.attributes.body}
	</p>

	<div class="review__actions">
		<button
			type="button"
			class="review__action"
			aria-pressed="false"
			aria-label={m.like_value({ votes: review.attributes.votes })}
		>
			<Icon name="heart" size="sm" label="" />
			{review.attributes.votes}
		</button>
		<button type="button" class="review__action">{m.reply()}</button>
	</div>

	{#if review.attributes.comments.length > 0}
		<ul class="review__comments">
			{#each review.attributes.comments as comment, index (index)}
				<Comment {comment} />
			{/each}
		</ul>
	{/if}
</article>

<style>
	.review {
		display: grid;
		gap: var(--space-3);
		min-width: 0;
		padding-block: 1.25rem;
		border-top: 1px solid var(--border);
		overflow-wrap: anywhere;
	}

	.review:first-child {
		padding-top: 0;
		border-top: none;
	}

	.review__meta {
		display: flex;
		flex-wrap: wrap;
		align-items: baseline;
		gap: var(--space-1) var(--space-2);
		font-size: var(--font-size-sm);
	}

	.review__author {
		font-weight: var(--font-weight-bold);
		color: var(--text);
		text-decoration: none;
	}

	.review__author:hover {
		text-decoration: underline;
	}

	.review__date {
		color: var(--text-muted);
	}

	.review__body {
		margin: 0;
		line-height: var(--leading-body);
	}

	.review__actions {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-1) var(--space-4);
	}

	.review__action {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		padding: var(--space-1) 0;
		border: none;
		background: none;
		color: var(--text-muted);
		font: inherit;
		font-size: var(--font-size-sm);
		font-variant-numeric: tabular-nums;
		cursor: pointer;
	}

	.review__action:hover {
		color: var(--text);
	}

	.review__comments {
		display: grid;
		gap: var(--space-3);
		margin: var(--space-2) 0 0;
		padding: 0 0 0 1rem;
		border-left: 2px solid var(--border);
		list-style: none;
	}
</style>
