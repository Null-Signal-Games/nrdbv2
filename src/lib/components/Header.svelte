<script lang="ts">
	import { type Snippet } from 'svelte';
	import Container from './Container.svelte';

	interface Props {
		icon?: Snippet;
		title: string;
		badge?: Snippet;
		subtitle?: string;
		children?: Snippet;
		actions?: Snippet;
	}

	let { icon, title, badge, subtitle, children, actions }: Props = $props();
</script>

<header data-id="page-header">
	<Container>
		<div class="upper">
			<div class="content">
				<div class="heading">
					{@render icon?.()}
					<h1>{title}</h1>
					{@render badge?.()}
				</div>
				{#if subtitle}
					<p>{subtitle}</p>
				{/if}
			</div>
			<div>
				{@render actions?.()}
			</div>
		</div>
		<div>
			{@render children?.()}
		</div>
	</Container>
</header>

<style>
	header {
		border-bottom: 1px solid var(--border);
		padding-block: 2rem;
	}

	.upper {
		display: grid;
		grid-template-columns: 1fr auto;
		align-items: center;
		gap: var(--space-4);
	}

	.content {
		display: grid;
		gap: var(--space-1);
	}

	.content .heading {
		display: flex;
		flex-direction: row;
		align-items: center;
		flex-wrap: wrap;
		gap: var(--space-2);
	}

	.content p {
		margin: unset;
		color: var(--text-muted);
	}
</style>
