<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Box from '$lib/components/ui/Box.svelte';

	const { Story } = defineMeta({
		title: 'Components/Box',
		component: Box,
		tags: ['autodocs'],
		parameters: {
			layout: 'padded'
		},
		argTypes: {
			heading: { control: { type: 'text' } },
			padding: {
				control: { type: 'inline-radio' },
				options: ['sm', 'md', 'lg']
			},
			children: { table: { disable: true } },
			class: { table: { disable: true } }
		},
		args: {
			heading: 'Deck notes',
			padding: 'md'
		}
	});

	const PADDINGS = [
		{ value: 'sm', label: 'Small', token: '--space-4' },
		{ value: 'md', label: 'Medium', token: '--space-6' },
		{ value: 'lg', label: 'Large', token: '--space-8' }
	] as const;
</script>

<Story name="Default">
	{#snippet template(args)}
		<Box {...args}>
			<p>
				Sed condimentum cursus rutrum. Aenean nec sollicitudin urna. Sed nec massa id enim
				sollicitudin posuere. Sed dictum quam purus, sed blandit urna sagittis vehicula.
			</p>
			<ul>
				<li>Sed condimentum cursus.</li>
				<li>Aenean nec sollicitudin.</li>
				<li>Sed nec massa id enim.</li>
				<li>Sollicitudin posuere.</li>
			</ul>
			<p>
				Sed condimentum cursus rutrum. Aenean nec sollicitudin urna. Sed nec massa id enim
				sollicitudin posuere. Sed dictum quam purus, sed blandit urna sagittis vehicula.
			</p>
		</Box>
	{/snippet}
</Story>

<Story name="Padding">
	{#snippet template(args)}
		<div class="grid">
			{#each PADDINGS as { value, label, token } (value)}
				<Box {...args} heading={label} padding={value}>
					<p><code>{token}</code></p>
				</Box>
			{/each}
		</div>
	{/snippet}
</Story>

<Story name="Heading passed as children">
	{#snippet template(args)}
		<Box {...args} heading={undefined} aria-label="Deck notes">
			<h2>Deck notes</h2>
			<p>
				Sed condimentum cursus rutrum. Aenean nec sollicitudin urna. Sed nec massa id enim
				sollicitudin posuere. Sed dictum quam purus, sed blandit urna sagittis vehicula.
			</p>
			<ul>
				<li>Sed condimentum cursus.</li>
				<li>Aenean nec sollicitudin.</li>
				<li>Sed nec massa id enim.</li>
				<li>Sollicitudin posuere.</li>
			</ul>
			<p>
				Sed condimentum cursus rutrum. Aenean nec sollicitudin urna. Sed nec massa id enim
				sollicitudin posuere. Sed dictum quam purus, sed blandit urna sagittis vehicula.
			</p>
		</Box>
	{/snippet}
</Story>

<style>
	.grid {
		display: grid;
		grid-template-columns: repeat(auto-fit, minmax(16rem, 1fr));
		gap: 1rem;
		align-items: start;
	}

	.header {
		display: flex;
		align-items: baseline;
		justify-content: space-between;
		gap: 1rem;
		margin-block-end: var(--space-4);
	}
</style>
