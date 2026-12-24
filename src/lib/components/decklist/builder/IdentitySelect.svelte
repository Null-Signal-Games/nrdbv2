<script lang="ts">
	import Button from '$lib/components/ui/Button.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		selected: boolean;
		onselect: () => void;
		class?: string;
	}

	let { selected, onselect, class: class_list = '' }: Props = $props();
</script>

<Button size="sm" class={class_list} color="secondary" disabled={selected} onclick={onselect}>
	{selected ? m.selected() : m.select()}
</Button>
