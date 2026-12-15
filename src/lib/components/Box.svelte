<script lang="ts">
	import { type Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		heading?: string;
		padding?: "sm" | "md" | "lg";
		class?: string;
		[key: string]: unknown;
	}

	let {
		children,
		heading,
		padding = "md",
		class: classList = "",
		...rest
	}: Props = $props();

	const heading_id = $props.id();
</script>

<section
	data-id="box"
	class="box box--{padding} {classList}"
	aria-labelledby={heading ? heading_id : undefined}
	{...rest}
>
	{#if heading}
		<header class="box__header">
			<h2 id={heading_id} class="box__heading">
				{heading}
			</h2>
		</header>
	{/if}

	<div class="box__body">
		{@render children?.()}
	</div>
</section>

<style>
	.box {
		box-sizing: border-box;
		min-inline-size: 0;
		background: var(--foreground);
		border: 1px solid var(--border);
	}

	.box--sm {
		padding: var(--space-4);
	}

	.box--md {
		padding: var(--space-6);
	}

	.box--lg {
		padding: var(--space-8);
	}

	.box__header {
		margin-block-end: var(--space-4);
	}

	/* Trim default inline contents block padding when at start */
	.box__body > :global(:first-child) {
		margin-block-start: 0;
	}

	/* Trim default inline contents block padding when at end */
	.box__body > :global(:last-child) {
		margin-block-end: 0;
	}
</style>
