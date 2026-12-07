<script lang="ts">
	import { onDestroy, tick } from 'svelte';
	import CheckIcon from '@lucide/svelte/icons/check';
	import LinkIcon from '@lucide/svelte/icons/link';
	import Button from '$lib/components/ui/Button.svelte';
	import { copy_to_clipboard } from '$lib/utils';

	interface Props {
		url: string;
		label?: string;
		copied_label?: string;
		color?: 'primary' | 'secondary' | 'ghost';
		size?: 'sm' | 'md';
		reset_ms?: number;
		class?: string;
		can_copy?: boolean;
	}

	let {
		url,
		label = 'Copy link',
		copied_label = 'Copied!',
		color = 'secondary',
		size = 'sm',
		reset_ms = 2000,
		can_copy = true,
		class: class_list = ''
	}: Props = $props();

	let status = $state<'idle' | 'copied' | 'failed'>('idle');
	let fallback_input = $state<HTMLInputElement | null>(null);
	let reset_timer: ReturnType<typeof setTimeout> | undefined;

	const clear_reset_timer = () => {
		if (reset_timer !== undefined) {
			clearTimeout(reset_timer);
			reset_timer = undefined;
		}
	};

	onDestroy(clear_reset_timer);

	const handle_copy = async () => {
		clear_reset_timer();

		if (await copy_to_clipboard(url)) {
			status = 'copied';
			reset_timer = setTimeout(() => {
				status = 'idle';
				reset_timer = undefined;
			}, reset_ms);
			return;
		}

		status = 'failed';
		await tick();
		fallback_input?.focus();
		fallback_input?.select();
	};
</script>

<div class="copy-link {class_list}">
	<Button {color} {size} onclick={handle_copy} aria-live="polite">
		{#snippet icon()}
			{#if status === 'copied'}
				<CheckIcon size="1em" aria-hidden="true" />
			{:else}
				<LinkIcon size="1em" aria-hidden="true" />
			{/if}
		{/snippet}
		{status === 'copied' ? copied_label : label}
	</Button>

	{#if status === 'failed' && can_copy}
		<input
			bind:this={fallback_input}
			type="text"
			readonly
			value={url}
			class="copy-link__fallback"
			aria-label="Shareable link"
			onfocus={(e) => e.currentTarget.select()}
			onclick={(e) => e.currentTarget.select()}
		/>
	{/if}
</div>

<style>
	.copy-link {
		display: inline-flex;
		flex-wrap: wrap;
		align-items: center;
		gap: var(--space-2);
		max-width: 100%;
	}

	.copy-link__fallback {
		box-sizing: border-box;
		flex: 1 1 14rem;
		min-width: 14rem;
		max-width: 100%;
		min-height: 2rem;
		padding: 0.25rem 0.625rem;
		border: 1px solid var(--border);
		background: var(--foreground);
		color: var(--text);
		font-family: inherit;
		font-size: var(--font-size-sm);
		line-height: var(--leading-tight);
	}

	.copy-link__fallback:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}
</style>
