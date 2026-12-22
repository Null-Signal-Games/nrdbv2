<script lang="ts">
	import { APP_NAME, NAVIGATION_GROUPS } from '$lib/constants';
	import Logo from '$lib/components/layout/Logo.svelte';
	import Factions from '$lib/components/Factions.svelte';
	import { locales, getLocale, setLocale, localizeHref } from '$lib/paraglide/runtime.js';
	import { theme as current_theme } from '$lib/store';
	import { page } from '$app/state';
	import { isCurrentPath } from '$lib/utils';
	import { m } from '$lib/paraglide/messages.js';

	// TODO(theme): review, as currently we utilise `light-dark` in CSS, which us purely based on user preference
	const set_theme = (theme: 'light' | 'dark') => {
		$current_theme = theme;
		localStorage.setItem('theme', theme);
		document.documentElement.setAttribute('data-theme', theme);
	};
</script>

<footer class="site-footer">
	<div class="container site-footer__inner">
		<div class="site-footer__brand">
			<a href={localizeHref('/')}>
				<Logo />
				{APP_NAME}
			</a>

			<div class="site-footer__settings">
				<select
					aria-label={m.language()}
					onchange={(e: Event) =>
						setLocale(
							(e.target as HTMLSelectElement).value as (typeof locales)[number]
						)}
				>
					{#each locales as locale (locale)}
						<option value={locale} selected={locale === getLocale()}>{locale}</option>
					{/each}
				</select>

				<select
					aria-label={m.theme_label()}
					onchange={(e: Event) =>
						set_theme((e.target as HTMLSelectElement).value as 'light' | 'dark')}
				>
					{#each ['light', 'dark'] as theme, index (index)}
						<option value={theme} selected={theme === $current_theme}>
							{theme}
						</option>
					{/each}
				</select>
			</div>
		</div>

		<nav class="site-footer__nav" aria-label={m.main()}>
			{#each NAVIGATION_GROUPS as group (group.title)}
				<div class="site-footer__group">
					<h2 class="site-footer__heading">{group.title}</h2>
					<ul class="site-footer__list">
						{#each group.items as item (item.url)}
							<li>
								<a
									href={item.url}
									aria-current={isCurrentPath(page.url.pathname, item.url)
										? 'page'
										: undefined}
								>
									{item.title}
								</a>
							</li>
						{/each}
					</ul>
				</div>
			{/each}
		</nav>

		<div class="site-footer__factions">
			<Factions />
		</div>
	</div>
</footer>

<style>
	.site-footer {
		padding-block: 3rem 1.5rem;
		border-top: 1px solid var(--border);
		background-color: var(--foreground);
	}

	.site-footer__inner {
		display: grid;
		grid-template-columns: 2fr 1fr 1fr 1fr;
		gap: var(--space-8);
	}

	.site-footer__factions {
		grid-column: 1 / -1;
		display: flex;
		justify-content: center;
	}

	.site-footer__brand a {
		display: flex;
		flex-direction: row;
		align-items: center;
		gap: var(--space-1);
		text-decoration: none;
	}

	.site-footer__settings {
		display: flex;
		flex-direction: row;
		gap: var(--space-8);
		margin-block-start: 1rem;
	}

	.site-footer__nav {
		grid-column: span 3;
		display: grid;
		grid-template-columns: repeat(3, 1fr);
		gap: var(--space-8);
	}

	.site-footer__heading {
		margin-block: 0 0.75rem;
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-semibold);
		text-transform: uppercase;
		letter-spacing: var(--tracking-caps);
		color: var(--text-muted);
	}

	.site-footer__list {
		margin: unset;
		padding: unset;
		list-style: none;
		display: flex;
		flex-direction: column;
		gap: var(--space-2);
	}

	.site-footer__list a {
		color: inherit;
		text-decoration: none;
	}

	.site-footer__list a:hover {
		text-decoration: underline;
	}

	@media (max-width: 768px) {
		.site-footer {
			padding-block: 2rem 1.5rem;
		}

		.site-footer__inner {
			grid-template-columns: minmax(0, 1fr);
			gap: var(--space-6);
		}

		.site-footer__settings {
			flex-wrap: wrap;
			gap: var(--space-3);
		}

		.site-footer__nav {
			grid-column: auto;
			grid-template-columns: repeat(auto-fit, minmax(8.5rem, 1fr));
			gap: var(--space-6);
		}
	}
</style>
