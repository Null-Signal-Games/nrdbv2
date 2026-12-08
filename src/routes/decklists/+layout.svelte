<script lang="ts">
	import Container from '$lib/components/Container.svelte';
	import Header from '$lib/components/Header.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import { m } from '$lib/paraglide/messages.js';

	let { children } = $props();

	const categories = [
		{
			path: 'search',
			title: m.search()
		},
		{
			path: 'recent',
			title: m.recent()
		},
		{
			path: 'of-the-week',
			title: m.decklists_of_the_week()
		},
		{
			path: 'tournament',
			title: m.tournament()
		},
		{
			path: 'hot-topics',
			title: m.hot_topics()
		},
		{
			path: 'hall-of-fame',
			title: m.decklist_hall_of_fame()
		},
		{
			path: 'mine',
			title: m.my_decklists()
		},
		{
			path: 'favorites',
			title: m.my_favorites()
		}
	];
</script>

<Header title={m.decklists()} />

<Container class="wrapper">
	<aside>
		<nav>
			<ul>
				{#each categories as category (category.path)}
					<li>
						<a href={localizeHref(`/decklists/${category.path}`)}>
							{category.title}
						</a>
					</li>
				{/each}
			</ul>
		</nav>
	</aside>

	<main>
		{@render children?.()}
	</main>
</Container>

<style>
	/* Temporary styles */
	:global(.wrapper) {
		display: grid;
		gap: var(--space-8);
		grid-template-columns: 1fr 3fr;
	}

	aside ul {
		list-style: none;
		margin: unset;
		padding: unset;
		display: grid;
		gap: var(--space-3);
	}

	aside a {
		font-size: var(--font-size-xl);
		font-weight: var(--font-weight-semibold);
		line-height: var(--leading-tight);
		text-decoration: none;
	}

	aside a:hover {
		text-decoration: underline;
	}
</style>
