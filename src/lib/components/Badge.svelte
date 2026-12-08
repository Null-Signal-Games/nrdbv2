<script lang="ts">
	import type { Snippet } from 'svelte';

	interface Props {
		children?: Snippet;
		icon?: Snippet;
		color?: 'green' | 'red' | 'yellow' | 'ghost' | null;
		size?: 'small' | 'large';
	}

	let { children, icon, color = null, size = 'large' }: Props = $props();
</script>

<span data-id="badge" class="badge {color} {size}">
	{@render icon?.()}
	{@render children?.()}
</span>

<style>
	/* Temporary styles */
	.badge {
		display: inline-flex;
		flex-direction: row;
		align-items: center;
		gap: var(--space-1);
		border-radius: 9999px;
		border: #fff solid 1px;
		text-transform: uppercase;

		&.green {
			border-color: var(--verified);
			background-color: var(--verified);
			color: white;
		}

		&.red {
			border-color: red;
			background-color: red;
			color: white;
		}

		&.yellow {
			border-color: yellow;
			background-color: yellow;
			color: black;
		}

		&.ghost {
			border-color: var(--border);
			background-color: var(--foreground);
			color: inherit;
		}

		&.small {
			font-size: 0.75rem;
			padding: 0.125rem 0.375rem;
		}

		&.large {
			font-size: 0.875rem;
			padding: 0.25rem 0.75rem;
		}
	}
</style>
