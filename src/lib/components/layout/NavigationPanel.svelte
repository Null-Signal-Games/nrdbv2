<script lang="ts">
	import { page } from '$app/state';
	import { m } from '$lib/paraglide/messages.js';
	import { NAVIGATION_GROUPS, PRIMARY_NAVIGATION } from '$lib/constants';
	import { isCurrentPath } from '$lib/utils';
	import UserRoundIcon from '@lucide/svelte/icons/user-round';

	interface Props {
		groups: typeof NAVIGATION_GROUPS;
	}

	let { groups }: Props = $props();

	const aria_current = (url: string) =>
		isCurrentPath(page.url.pathname, url) ? ('page' as const) : undefined;
</script>

<nav id="navigation-panel" class="navigation-panel" aria-label={m.primary()}>
	<ul class="navigation-panel__list">
		{#each PRIMARY_NAVIGATION as item (item.url)}
			<li>
				<a
					class="navigation-panel__link navigation-panel__link--primary"
					href={item.url}
					aria-current={aria_current(item.url)}
				>
					{item.title}
				</a>
			</li>
		{/each}
	</ul>

	<div class="navigation-panel__groups">
		{#each groups as group, index (group.title)}
			<div>
				<span class="navigation-panel__heading" id="navigation-panel-group-{index}">
					{group.title}
				</span>
				<ul class="navigation-panel__list" aria-labelledby="navigation-panel-group-{index}">
					{#each group.items as item (item.url)}
						<li>
							<a
								class="navigation-panel__link"
								href={item.url}
								aria-current={aria_current(item.url)}
							>
								{item.title}
							</a>
						</li>
					{/each}
				</ul>
			</div>
		{/each}
	</div>

	{#if page.data.session}
		<div class="navigation-panel__account">
			<span class="navigation-panel__user">
				{#if page.data.session.user?.image}
					<img
						class="navigation-panel__avatar"
						src={page.data.session.user.image}
						alt=""
					/>
				{:else}
					<UserRoundIcon size={24} aria-hidden="true" />
				{/if}
				{page.data.session.user?.name ?? m.account()}
			</span>
			<form method="POST" action="/signout">
				<button class="navigation-panel__link">{m.logout()}</button>
			</form>
		</div>
	{/if}
</nav>

<style>
	.navigation-panel {
		position: absolute;
		inset-inline: 0;
		top: 100%;
		z-index: var(--layer-popover);
		box-sizing: border-box;
		height: calc(100dvh - 3.5rem);
		overflow-y: auto;
		padding-block: var(--space-2) var(--space-8);
		background-color: var(--foreground);
	}

	.navigation-panel__list {
		margin: unset;
		padding: unset;
		list-style: none;
	}

	.navigation-panel__link {
		display: block;
		box-sizing: border-box;
		width: 100%;
		border: none;
		background: none;
		font: inherit;
		text-align: start;
		cursor: pointer;
		padding: var(--space-3) var(--space-4);
		color: var(--text);
		text-decoration: none;
	}

	.navigation-panel__link--primary {
		padding-block: var(--space-2);
		font-size: var(--font-size-xl);
		font-weight: var(--font-weight-bold);
	}

	.navigation-panel__link[aria-current='page'] {
		text-decoration: underline;
		text-underline-offset: 0.2em;
	}

	.navigation-panel__link:hover {
		background-color: var(--border);
	}

	.navigation-panel__link:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: -2px;
	}

	.navigation-panel__groups,
	.navigation-panel__account {
		margin-top: var(--space-2);
		padding-top: var(--space-2);
		border-top: 1px solid var(--border);
	}

	.navigation-panel__user {
		display: flex;
		align-items: center;
		gap: var(--space-3);
		padding: var(--space-2) var(--space-4);
		font-weight: var(--font-weight-semibold);
	}

	.navigation-panel__user > :global(*) {
		flex: none;
	}

	.navigation-panel__avatar {
		width: 2rem;
		height: 2rem;
		border-radius: 50%;
		object-fit: cover;
	}

	.navigation-panel__groups {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(9rem, 1fr));
	}

	.navigation-panel__heading {
		display: block;
		padding: var(--space-2) var(--space-4) var(--space-1);
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		color: var(--text-muted);
	}

	@media (width >= 60rem) {
		.navigation-panel {
			display: none;
		}
	}
</style>
