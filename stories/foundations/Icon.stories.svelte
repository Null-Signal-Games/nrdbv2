<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import Icon, { icon_names } from '$lib/components/ui/Icon.svelte';
	import Surface from '../Surface.svelte';

	const sizes = ['inline', 'xs', 'sm', 'md', 'lg', 'xl'] as const;

	const { Story } = defineMeta({
		title: 'Foundations/Icon',
		component: Icon,
		tags: ['autodocs'],
		argTypes: {
			name: {
				control: { type: 'select' },
				options: icon_names
			},
			size: {
				control: { type: 'inline-radio' },
				options: [...sizes, 'fill', 'none']
			},
			theme: {
				control: { type: 'select' },
				options: [
					undefined,
					'anarch',
					'criminal',
					'shaper',
					'haas_bioroid',
					'jinteki',
					'nbn',
					'weyland_consortium'
				]
			}
		},
		args: {
			name: 'anarch',
			size: 'xl'
		}
	});
</script>

<Story name="Default" />

<Story name="All icons">
	{#snippet template(args)}
		<Surface>
			<ul class="gallery">
				{#each icon_names as name (name)}
					<li>
						<Icon {name} size={args.size} theme={args.theme} label="" />
						<code>{name}</code>
					</li>
				{/each}
			</ul>
		</Surface>
	{/snippet}
</Story>

<Story name="Sizes">
	{#snippet template(args)}
		<Surface>
			<ul class="sizes">
				{#each sizes as size (size)}
					<li>
						<Icon name={args.name} {size} theme={args.theme} label="" />
						<code>{size}</code>
					</li>
				{/each}
			</ul>
		</Surface>
	{/snippet}
</Story>

<style>
	ul {
		margin: unset;
		padding: unset;
		list-style: none;
	}

	li {
		display: flex;
		flex-direction: column;
		align-items: center;
		gap: 0.5rem;
	}

	code {
		font-size: var(--font-size-sm);
		color: var(--text-muted);
	}

	.gallery {
		display: grid;
		grid-template-columns: repeat(auto-fill, minmax(9rem, 1fr));
		gap: 1.5rem 1rem;
	}

	.sizes {
		display: flex;
		align-items: end;
		gap: 2rem;
	}
</style>
