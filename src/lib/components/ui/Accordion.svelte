<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		open?: boolean;
		ontoggle?: (open: boolean) => void;
		title?: string;
		header?: Snippet;
		children: Snippet;
		class?: string;
	}

	let {
		open = $bindable(false),
		ontoggle,
		title,
		header,
		children,
		class: class_name = ''
	}: Props = $props();
</script>

<details
	class="accordion {class_name}"
	{open}
	ontoggle={(event) => {
		const is_open = event.currentTarget.open;
		open = is_open;
		ontoggle?.(is_open);
	}}
>
	<summary>
		<span class="accordion-header">
			{#if header}
				{@render header()}
			{:else if title}
				<span class="accordion-title">{title}</span>
			{/if}
		</span>
		<span class="disclosure" aria-hidden="true"></span>
	</summary>

	{#if open}
		<div class="accordion-content">
			{@render children()}
		</div>
	{/if}
</details>

<style>
	.accordion {
		border: 1px solid var(--border);
		background: var(--foreground);
	}

	summary {
		display: flex;
		justify-content: space-between;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-4);
		cursor: pointer;
		list-style: none;
	}

	summary:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	summary:where(:hover, :focus) {
		background: color-mix(in srgb, var(--foreground), var(--field) 55%);
	}

	.accordion-header {
		display: flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		font-size: var(--font-size-sm);
	}

	.accordion-title {
		font-size: var(--font-size-lg);
		font-weight: var(--font-weight-medium);
	}

	.disclosure {
		display: inline-flex;
		align-items: center;
	}

	.disclosure::after {
		content: '';
		width: 0.65rem;
		height: 0.65rem;
		border-right: 2px solid currentColor;
		border-bottom: 2px solid currentColor;
		transform: translateY(-0.15rem) rotate(45deg);
	}

	.accordion[open] .disclosure::after {
		transform: translateY(0.15rem) rotate(225deg);
	}

	.accordion-content {
		border-top: 1px solid var(--border);
		padding: var(--space-4);
	}
</style>
