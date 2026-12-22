<script lang="ts">
	import Icon from '$lib/components/ui/Icon.svelte';
	import type { CardModalStat } from './modal_stats';

	interface Props {
		stat: CardModalStat;
		icon_size?: 'sm' | 'md';
	}

	let { stat, icon_size = 'sm' }: Props = $props();
</script>

<span class="card-stat" aria-hidden="true" title={stat.announcement}>
	{stat.value}
	{#if stat.icon}
		<Icon name={stat.icon} size={icon_size} />
	{/if}
</span>
<span class="sr-only">{stat.announcement}</span>

<style>
	.card-stat {
		display: inline-flex;
		align-items: center;
		gap: var(--space-1);
		font-variant-numeric: tabular-nums;
	}
</style>
