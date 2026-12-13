<script lang="ts">
	import { decklist_links } from '$lib/actions';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		html: string;
	}

	let { html }: Props = $props();
</script>

<section class="writeup" aria-label={m.writeup()}>
	<div class="writeup__body" use:decklist_links>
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

	.writeup__body > :global(:first-child) {
		margin-block-start: 0;
	}

	.writeup__body > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
