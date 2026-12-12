<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { expect, mocked, spyOn, userEvent, within } from 'storybook/test';
	import { decklist_tooltip, tooltip as card_tooltip } from '$lib/actions';
	import { getCardsByIds } from '$lib/cards';
	import { CREATIVE_COMMISSION } from '$lib/cards.fixture';
	import { db_ready } from '$lib/store';
	import TooltipCard from '$lib/components/TooltipCard.svelte';
	import TooltipDecklist from '$lib/components/TooltipDecklist.svelte';
	import { m } from '$lib/paraglide/messages.js';
	import type { Decklist } from '$lib/types';
	import { cards as decklist_cards, decklist } from './decklist.fixture';

	const identity = decklist_cards[0];

	// The public API does not expose social counts yet; this fixture shows
	// how the tooltip renders them once provided
	const decklist_with_likes: Decklist = {
		...decklist,
		id: 'decklist-with-likes',
		attributes: {
			...decklist.attributes,
			likes: 19,
			favourites: 8
		}
	};

	const { Story } = defineMeta({
		title: 'Components/Tooltip',
		tags: ['autodocs'],
		parameters: {
			layout: 'centered'
		},
		beforeEach: () => {
			// The decklist tooltip resolves the identity card from the local
			// SQLite database, which is signalled through the `db_ready` flag
			db_ready.set(true);
			mocked(getCardsByIds).mockResolvedValue([identity]);

			spyOn(window, 'fetch').mockImplementation(async (input) => {
				const id = String(input).split('filter[id]=')[1];
				const data = id === decklist_with_likes.id ? [decklist_with_likes] : [decklist];

				return new Response(JSON.stringify({ data }), { status: 200 });
			});
		}
	});
</script>

<Story
	name="Card"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.hover(
			canvas.getByRole('link', { name: CREATIVE_COMMISSION.attributes.title })
		);

		const dialog = await canvas.findByRole('dialog', { name: m.card_preview() });

		await expect(
			within(dialog).getByRole('link', { name: CREATIVE_COMMISSION.attributes.title })
		).toBeVisible();
	}}
>
	{#snippet template(args)}
		<p>
			Pair it with
			<a href="/card/{CREATIVE_COMMISSION.id}" use:card_tooltip={CREATIVE_COMMISSION}>
				{CREATIVE_COMMISSION.attributes.title}
			</a>
			for extra reach.
		</p>

		<TooltipCard />
		<TooltipDecklist />
	{/snippet}
</Story>

<Story
	name="Decklist"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.hover(canvas.getByRole('link', { name: decklist.attributes.name }));

		const dialog = await canvas.findByRole('dialog', { name: m.decklist_preview() });

		await expect(within(dialog).getByText(decklist.attributes.name)).toBeVisible();
		await expect(within(dialog).getByText(identity.attributes.title)).toBeVisible();
	}}
>
	{#snippet template(args)}
		<p>
			Read the
			<a href="/decklist/{decklist.id}" use:decklist_tooltip={decklist.id}>
				{decklist.attributes.name}
			</a>
			writeup.
		</p>

		<TooltipCard />
		<TooltipDecklist />
	{/snippet}
</Story>

<Story
	name="Decklist with likes and favourites"
	play={async ({ canvasElement }) => {
		const canvas = within(canvasElement);

		await userEvent.hover(
			canvas.getByRole('link', { name: decklist_with_likes.attributes.name })
		);

		const dialog = await canvas.findByRole('dialog', { name: m.decklist_preview() });

		await expect(within(dialog).getByText(decklist_with_likes.attributes.name)).toBeVisible();
		await expect(
			within(dialog).getByText(String(decklist_with_likes.attributes.likes))
		).toBeVisible();
	}}
>
	{#snippet template(args)}
		<p>
			Read the
			<a
				href="/decklist/{decklist_with_likes.id}"
				use:decklist_tooltip={decklist_with_likes.id}
			>
				{decklist_with_likes.attributes.name}
			</a>
			writeup.
		</p>

		<TooltipCard />
		<TooltipDecklist />
	{/snippet}
</Story>
