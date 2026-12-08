<script lang="ts">
	import { m } from '$lib/paraglide/messages';

	interface Props {
		value: number;
		// Optionally defer to `prefers-contrast: more` for displaying this quantity component
		defer?: boolean;
	}

	let { value, defer = true }: Props = $props();
</script>

<span
	class={['quantity', defer ? 'hidden' : '']}
	aria-label={m.quantity_value({ quantity: value })}
>
	&times;{value}
</span>

<style>
	.quantity {
		position: absolute;
		inset-block-end: 5%;
		inset-inline-end: 5%;
		aspect-ratio: 1/1;
		border-radius: 0.375rem;
		width: 100%;
		max-width: 1.75rem;
		display: flex;
		justify-content: center;
		align-items: center;
		background: color-mix(in oklab, var(--foreground) 85%, transparent);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-medium);
		z-index: 3;
		transition: opacity var(--transition);

		&.hidden {
			display: none;
			visibility: hidden;
		}
	}

	@media (prefers-contrast: more) {
		.quantity {
			background: var(--foreground);

			/* If the user prefers more contrast, always show the quantity, regardless of `defer`'s value */
			&.hidden {
				display: flex;
				visibility: visible;
			}
		}
	}
</style>
