<script lang="ts">
	import { flushSync } from 'svelte';
	import { afterNavigate } from '$app/navigation';
	import { localizeHref } from '$lib/paraglide/runtime.js';
	import { m } from '$lib/paraglide/messages.js';
	import SearchInput from '$lib/components/SearchInput.svelte';
	import Logo from '$lib/components/layout/Logo.svelte';
	import { page } from '$app/state';
	import { APP_NAME, NAVIGATION_GROUPS, PRIMARY_NAVIGATION } from '$lib/constants';
	import { isCurrentPath } from '$lib/utils';
	import AccountMenu from '$lib/components/layout/AccountMenu.svelte';
	import NavigationPanel from '$lib/components/layout/NavigationPanel.svelte';
	import { Dropdown, DropdownGroup, DropdownItem } from '$lib/components/ui/dropdown';
	import ChevronDownIcon from '@lucide/svelte/icons/chevron-down';
	import MenuIcon from '@lucide/svelte/icons/menu';
	import SearchIcon from '@lucide/svelte/icons/search';
	import XIcon from '@lucide/svelte/icons/x';

	const primary_urls = new Set(PRIMARY_NAVIGATION.map(({ url }) => url));
	const more_groups = NAVIGATION_GROUPS.map(({ title, items }) => ({
		title,
		items: items.filter(({ url }) => !primary_urls.has(url))
	})).filter(({ items }) => items.length > 0);

	const more_is_current = $derived(
		more_groups.some(({ items }) =>
			items.some(({ url }) => isCurrentPath(page.url.pathname, url))
		)
	);

	const has_own_search = $derived(
		isCurrentPath(page.url.pathname, localizeHref('/')) ||
			isCurrentPath(page.url.pathname, localizeHref('/search'))
	);

	const aria_current = (url: string) =>
		isCurrentPath(page.url.pathname, url) ? ('page' as const) : undefined;

	let open = $state<'menu' | 'search' | null>(null);
	let search_element = $state<HTMLDivElement | null>(null);
	let search_toggle = $state<HTMLButtonElement | null>(null);
	let menu_toggle = $state<HTMLButtonElement | null>(null);

	afterNavigate(() => {
		open = null;
	});

	const toggle_search = () => {
		flushSync(() => {
			open = open === 'search' ? null : 'search';
		});
		if (open === 'search') search_element?.querySelector('input')?.focus();
	};

	const on_key_down = (event: KeyboardEvent) => {
		if (!open || event.key !== 'Escape' || event.defaultPrevented) return;
		const toggle = open === 'menu' ? menu_toggle : search_toggle;
		open = null;
		toggle?.focus();
	};
</script>

<svelte:window onkeydown={on_key_down} />

<header class="navigation" class:navigation--searching={open === 'search'}>
	<div class="container navigation__upper">
		<div class="navigation__left">
			<a href={localizeHref('/')} class="navigation__logo" aria-label={APP_NAME}>
				<Logo />
				<span class="navigation__wordmark">{APP_NAME}</span>
			</a>

			<nav class="navigation__lower" aria-label={m.primary()}>
				<ul class="navigation__nav-list">
					{#each PRIMARY_NAVIGATION as item (item.url)}
						<li>
							<a
								class="navigation__link"
								href={item.url}
								aria-current={aria_current(item.url)}
							>
								{item.title}
							</a>
						</li>
					{/each}
					<li class="navigation__more-item">
						<Dropdown align="start" side_offset={0}>
							{#snippet trigger({ props })}
								<button
									{...props}
									type="button"
									class="navigation__link navigation__more"
									class:navigation__link--current={more_is_current}
								>
									<span>{m.more()}</span>
									<ChevronDownIcon size={14} aria-hidden="true" />
								</button>
							{/snippet}

							{#each more_groups as group (group.title)}
								<DropdownGroup label={group.title} class="navigation__more-group">
									{#each group.items as item (item.url)}
										<DropdownItem
											href={item.url}
											aria-current={aria_current(item.url)}
										>
											{item.title}
										</DropdownItem>
									{/each}
								</DropdownGroup>
							{/each}
						</Dropdown>
					</li>
				</ul>
			</nav>
		</div>

		<div class="navigation__search" id="navigation-search" bind:this={search_element}>
			{#if !has_own_search}
				<SearchInput />
			{/if}
		</div>

		{#if !has_own_search}
			<button
				bind:this={search_toggle}
				type="button"
				class="navigation__toggle"
				aria-label={m.search()}
				aria-expanded={open === 'search'}
				aria-controls="navigation-search"
				onclick={toggle_search}
			>
				{#if open === 'search'}
					<XIcon size={22} aria-hidden="true" />
				{:else}
					<SearchIcon size={20} aria-hidden="true" />
				{/if}
			</button>
		{/if}

		<div class="navigation__account">
			<AccountMenu />
		</div>

		<button
			bind:this={menu_toggle}
			type="button"
			class="navigation__toggle navigation__menu-toggle"
			aria-label={m.menu()}
			aria-expanded={open === 'menu'}
			aria-controls="navigation-panel"
			onclick={() => (open = open === 'menu' ? null : 'menu')}
		>
			{#if open === 'menu'}
				<XIcon size={22} aria-hidden="true" />
			{:else}
				<MenuIcon size={22} aria-hidden="true" />
			{/if}
		</button>
	</div>

	{#if open === 'menu'}
		<NavigationPanel groups={more_groups} />
	{/if}
</header>

<style>
	.navigation {
		position: relative;
		border-bottom: 1px solid var(--border);
		background-color: var(--foreground);
	}

	.navigation__upper {
		display: grid;
		grid-template-columns: minmax(min-content, 1fr) minmax(0, 40rem) minmax(min-content, 1fr);
		align-items: center;
		gap: var(--space-4);
	}

	.navigation__left {
		display: flex;
		align-items: center;
		gap: var(--space-4);
	}

	.navigation__account {
		justify-self: end;
	}

	.navigation__nav-list {
		display: flex;
		gap: var(--space-4);
		margin: unset;
		padding: unset;
		list-style: none;
	}

	.navigation__more-item {
		display: flex;
	}

	.navigation__link {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		box-sizing: border-box;
		min-height: 3.5rem;
		padding: 0.375rem 0.0625rem;
		font-weight: var(--font-weight-medium);
		color: var(--text-muted);
		text-decoration: none;
		border-top: 2px solid transparent;
		border-bottom: 2px solid transparent;
		white-space: nowrap;
	}

	.navigation__more {
		gap: var(--space-1);
		border-left: unset;
		border-right: unset;
		background: none;
		font-family: inherit;
		font-size: inherit;
		line-height: inherit;
		cursor: pointer;
	}

	.navigation__link:not(.navigation__link--current) :where(:hover, [aria-expanded='true']) {
		color: var(--text);
		border-bottom-color: var(--border);
	}

	.navigation__link[aria-current='page'],
	.navigation__link--current {
		color: var(--text);
		border-bottom-color: var(--text);
	}

	.navigation__link:focus-visible {
		outline: 2px solid var(--text);
		outline-offset: 2px;
	}

	.navigation__logo {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--space-1);
		text-decoration: none;
		white-space: nowrap;
	}

	.navigation__search {
		width: 100%;
		justify-self: center;
	}

	.navigation__toggle {
		display: none;
	}

	@media (width < 60rem) {
		.navigation__toggle {
			position: relative;
			display: inline-grid;
			flex: none;
			place-items: center;
			width: 2.25rem;
			height: 2.25rem;
			padding: 0;
			border: none;
			background-color: var(--foreground);
			color: var(--text);
			cursor: pointer;
		}

		.navigation__toggle::after {
			content: '';
			position: absolute;
			inset: -0.375rem;
		}

		.navigation__toggle:hover {
			background-color: var(--border);
		}

		.navigation__toggle:focus-visible {
			outline: 2px solid var(--text);
			outline-offset: -2px;
		}

		.navigation__upper {
			display: flex;
			gap: var(--space-3);
			min-height: 3.5rem;
		}

		.navigation__left {
			margin-right: auto;
		}

		.navigation__logo {
			min-height: 3.5rem;
		}

		.navigation__lower,
		.navigation__search {
			display: none;
		}

		.navigation__account :global(.button) {
			position: relative;
		}

		.navigation__account :global(.button)::after {
			content: '';
			position: absolute;
			inset: calc((100% - 3rem) / 2) 0;
		}

		.navigation--searching .navigation__left,
		.navigation--searching .navigation__account,
		.navigation--searching .navigation__menu-toggle {
			display: none;
		}

		.navigation--searching .navigation__search {
			display: block;
			flex: 1;
			min-width: 0;
		}

		.navigation--searching .navigation__toggle {
			z-index: var(--layer-overlay);
		}
	}
</style>
