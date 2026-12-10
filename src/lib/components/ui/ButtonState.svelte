<script lang="ts">
	import { onDestroy, type Snippet } from 'svelte';
	import LoaderCircleIcon from '@lucide/svelte/icons/loader-circle';
	import Button from './Button.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		children?: Snippet;
		feedback?: Snippet;
		duration?: number;
		pending?: boolean;
		disabled?: boolean;
		class?: string;
		onclick?: (event: MouseEvent) => unknown;
		[key: string]: unknown;
	}

	let {
		children,
		feedback,
		duration = 2000,
		pending = $bindable(false),
		disabled = false,
		class: class_list = '',
		onclick,
		...rest
	}: Props = $props();

	// Promises that settle faster than this never show the spinner, avoiding flicker
	const SPINNER_DELAY = 150;

	let loading = $state(false);
	// True from the moment an async action starts, before the delayed spinner shows
	let running = false;
	let showing_feedback = $state(false);
	let spinner_timer: ReturnType<typeof setTimeout> | undefined;
	let feedback_timer: ReturnType<typeof setTimeout> | undefined;

	const status = $derived(
		pending || loading ? 'loading' : showing_feedback ? 'feedback' : 'idle'
	);
	const busy = $derived(status === 'loading');

	const is_promise = (value: unknown): value is PromiseLike<unknown> =>
		typeof (value as PromiseLike<unknown>)?.then === 'function';

	const show_feedback = () => {
		if (!feedback) return;
		clearTimeout(feedback_timer);
		showing_feedback = true;
		feedback_timer = setTimeout(() => (showing_feedback = false), duration);
	};

	const handle_click = async (event: MouseEvent) => {
		// While busy the button stays focusable (aria-disabled rather than disabled), so clicks
		// and Enter/Space still arrive: ignore them, and stop a submit button resubmitting its form
		if (busy || running) {
			event.preventDefault();
			return;
		}
		if (!onclick) return;

		clearTimeout(feedback_timer);
		showing_feedback = false;

		const result = onclick(event);
		if (!is_promise(result)) {
			show_feedback();
			return;
		}

		running = true;
		spinner_timer = setTimeout(() => (loading = true), SPINNER_DELAY);
		try {
			await result;
			show_feedback();
		} catch (error) {
			console.error('ButtonState action failed:', error);
		} finally {
			clearTimeout(spinner_timer);
			running = false;
			loading = false;
		}
	};

	onDestroy(() => {
		clearTimeout(spinner_timer);
		clearTimeout(feedback_timer);
	});
</script>

<!--
	Loading uses aria-disabled instead of disabled: disabling the focused button would drop
	keyboard focus to <body>. The `disabled` prop still sets the real attribute.
-->
<Button
	{...rest}
	class="button-state-root {class_list}"
	onclick={handle_click}
	{disabled}
	aria-disabled={busy || undefined}
	aria-busy={busy}
	data-state={status}
>
	<span class="button-state" aria-live="polite">
		<span class="button-state__layer" class:button-state__layer--hidden={status !== 'idle'}>
			{@render children?.()}
		</span>
		<span class="button-state__layer" class:button-state__layer--hidden={status !== 'loading'}>
			<LoaderCircleIcon class="button-state__spinner" size={16} aria-hidden="true" />
			<span class="button-state__sr-only">{m.loading()}</span>
		</span>
		{#if feedback}
			<span
				class="button-state__layer"
				class:button-state__layer--hidden={status !== 'feedback'}
			>
				{@render feedback()}
			</span>
		{/if}
	</span>
</Button>

<style>
	:global(.button-state-root[aria-disabled='true']) {
		cursor: progress;
	}

	.button-state {
		display: inline-grid;
	}

	.button-state__layer {
		grid-area: 1 / 1;
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-1);
		transition:
			opacity var(--transition),
			visibility var(--transition);
	}

	.button-state__layer--hidden {
		opacity: 0;
		visibility: hidden;
	}

	.button-state :global(.button-state__spinner) {
		animation: button-state-spin 800ms linear infinite;
	}

	@keyframes button-state-spin {
		to {
			transform: rotate(360deg);
		}
	}

	@media (prefers-reduced-motion: reduce) {
		.button-state :global(.button-state__spinner) {
			animation-duration: 2400ms;
		}
	}

	.button-state__sr-only {
		position: absolute;
		width: 1px;
		height: 1px;
		overflow: hidden;
		clip-path: inset(50%);
		white-space: nowrap;
	}
</style>
