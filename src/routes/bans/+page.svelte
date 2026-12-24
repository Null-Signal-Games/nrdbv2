<script lang="ts">
	import Header from '$lib/components/layout/Header.svelte';
	import Container from '$lib/components/ui/Container.svelte';
	import Meta from '$lib/components/layout/PageMeta.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import type { Printing } from '$lib/types';
	import type { ProcessedFormat, ProcessedRestriction, BanCardGroup } from './+page.server';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		data: { formats: ProcessedFormat[] | null };
	}

	let { data }: Props = $props();

	let formats = $derived(data.formats ?? []);

	function format_date(date_start: string): string {
		return new Date(date_start).toLocaleDateString(undefined, {
			year: 'numeric',
			month: 'long',
			day: 'numeric'
		});
	}

	function card_href(card: Printing): string {
		return localizeHref(`/card/${card.attributes.card_id}`);
	}
</script>

<Meta title={m.ban_lists()} />

formats.length: {formats.length}

{#if formats.length > 0}
	<Header title={m.ban_lists()} />

	<Container>
		{#each formats as format (format.id)}
			<section class="format">
				<h2>{format.name}</h2>

				{#each format.restrictions as restriction (restriction.id)}
					<section class="restriction">
						<h3>
							{restriction.name}
							<span class="date">{format_date(restriction.date_start)}</span>
						</h3>

						{#snippet card_list(cards: Printing[])}
							<ul class="card-list">
								{#each cards as card (card.id)}
									<li>
										<a href={card_href(card)}>
											{card.attributes.title}
										</a>
									</li>
								{/each}
							</ul>
						{/snippet}

						{#snippet side_section(
							label: string,
							group: BanCardGroup,
							has_points: boolean,
							has_universal_influence: boolean,
							banned_subtype: string | null,
							formatted_banned_subtype: string | null
						)}
							<div class="side">
								<h4>{label}</h4>

								{#if group.banned.length > 0}
									<div class="verdict-group">
										<h5>{m.banned()}</h5>
										{@render card_list(group.banned)}
									</div>
								{/if}

								{#if banned_subtype}
									<div class="verdict-group">
										<h5>
											{formatted_banned_subtype} ({m.banned_subtype()})
										</h5>
									</div>
								{/if}

								{#if group.restricted.length > 0}
									<div class="verdict-group">
										<h5>{m.restricted()}</h5>
										{@render card_list(group.restricted)}
									</div>
								{/if}

								{#if group.global_penalty.length > 0}
									<div class="verdict-group">
										<h5>{m.global_penalty()}</h5>
										{@render card_list(group.global_penalty)}
									</div>
								{/if}

								{#if has_points}
									{#if group.threePoints.length > 0}
										<div class="verdict-group">
											<h5>{m.points_3()}</h5>
											{@render card_list(group.threePoints)}
										</div>
									{/if}
									{#if group.twoPoints.length > 0}
										<div class="verdict-group">
											<h5>{m.points_2()}</h5>
											{@render card_list(group.twoPoints)}
										</div>
									{/if}
									{#if group.onePoint.length > 0}
										<div class="verdict-group">
											<h5>{m.points_1()}</h5>
											{@render card_list(group.onePoint)}
										</div>
									{/if}
								{/if}

								{#if has_universal_influence}
									{#if group.threeUniversalInfluence.length > 0}
										<div class="verdict-group">
											<h5>{m.universal_influence_3()}</h5>
											{@render card_list(group.threeUniversalInfluence)}
										</div>
									{/if}
									{#if group.oneUniversalInfluence.length > 0}
										<div class="verdict-group">
											<h5>{m.universal_influence_1()}</h5>
											{@render card_list(group.oneUniversalInfluence)}
										</div>
									{/if}
								{/if}
							</div>
						{/snippet}

						<div class="sides">
							{@render side_section(
								m.corp(),
								restriction.corp,
								restriction.has_points,
								restriction.has_universal_influence,
								restriction.banned_subtype,
								restriction.formatted_banned_subtype
							)}
							{@render side_section(
								m.runner(),
								restriction.runner,
								restriction.has_points,
								restriction.has_universal_influence,
								restriction.banned_subtype,
								restriction.formatted_banned_subtype
							)}
						</div>
					</section>
				{/each}
			</section>
		{/each}
	</Container>
{/if}

<style>
	.format {
		margin-bottom: 3rem;
	}

	h2 {
		text-transform: capitalize;
		margin-bottom: 1rem;
	}

	.restriction {
		border-top: 1px solid var(--color-border, #ccc);
		padding-top: 1rem;
		margin-bottom: 2rem;
	}

	h3 {
		margin-bottom: 0.75rem;
		display: flex;
		align-items: baseline;
		gap: 0.75rem;
	}

	.date {
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-normal);
		color: var(--text-muted);
	}

	.sides {
		display: grid;
		grid-template-columns: 1fr 1fr;
		gap: 2rem;
	}

	h4 {
		font-size: var(--font-size-base);
		font-weight: var(--font-weight-bold);
		margin-bottom: 0.5rem;
		text-transform: uppercase;
		letter-spacing: var(--tracking-caps);
	}

	.verdict-group {
		margin-bottom: 1rem;
	}

	h5 {
		font-size: var(--font-size-sm);
		margin-bottom: 0.25rem;
		color: var(--text-muted);
	}

	.card-list {
		list-style: none;
		padding: 0;
		margin: 0;
		display: flex;
		flex-direction: column;
		gap: 0.2rem;
	}

	.card-list a {
		text-decoration: none;

		&:hover {
			text-decoration: underline;
		}
	}
</style>
