<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import Copy from '$lib/components/ui/Copy.svelte';
	import { can_share, share } from '$lib/utils';

	interface Props {
		title: string;
		url: string;
		text?: string;
		label?: string;
		color?: 'primary' | 'secondary' | 'ghost';
		size?: 'sm' | 'md';
		reset_ms?: number;
		class?: string;
	}

	let {
		title,
		url,
		text = '',
		label = 'Share',
		color = 'secondary',
		size = 'sm',
		reset_ms = 2000,
		class: class_list = ''
	}: Props = $props();

	const share_data = $derived({ title, text, url });

	let share_supported = $state(false);

	$effect(() => {
		share_supported = can_share(share_data);
	});
</script>

{#if share_supported}
	<Button {color} {size} class={class_list} onclick={() => share(share_data)}>
		{label}
	</Button>
{:else}
	<Copy {url} {color} {size} {reset_ms} class={class_list} />
{/if}
