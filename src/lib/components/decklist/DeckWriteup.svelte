<script lang="ts">
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		html: string;
	}

	let { html }: Props = $props();
</script>

<section class="writeup" aria-label={m.writeup()}>
	<div class="writeup__body">
		{@html html}
	</div>
</section>

<style>
	.writeup {
		min-inline-size: 0;
		padding: var(--space-6);
		background: var(--foreground);
		border: 1px solid var(--border);
	}

	.writeup__body {
		overflow-wrap: anywhere;
	}

	.writeup__body > :global(:first-child) {
		margin-block-start: 0;
	}

	.writeup__body > :global(:last-child) {
		margin-block-end: 0;
	}

	.writeup__body :global(:is(h1, h2, h3, h4, h5, h6)) {
		margin-block-start: 2rem;
	}

	.writeup__body :global(hr) {
		margin-block: 1.75rem;
		border: none;
		border-block-start: 1px solid var(--border);
	}

	.writeup__body :global(blockquote) {
		margin-inline: 0;
		padding-inline-start: var(--space-4);
		border-inline-start: 3px solid var(--border);
		color: var(--text-muted);
	}

	.writeup__body :global(code) {
		padding: 0.05em 0.3em;
		background: var(--field);
		font-size: 0.9em;
	}

	.writeup__body :global(pre) {
		overflow-x: auto;
		padding: var(--space-3) var(--space-4);
		background: var(--field);
	}

	.writeup__body :global(pre code) {
		padding: 0;
		background: none;
	}
</style>
