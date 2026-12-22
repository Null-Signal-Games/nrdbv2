<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import CheckIcon from '@lucide/svelte/icons/check';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import ButtonState from '$lib/components/ui/ButtonState.svelte';

	const { Story } = defineMeta({
		title: 'Components/ButtonState',
		component: ButtonState,
		tags: ['autodocs'],
		parameters: {
			layout: 'centered'
		},
		argTypes: {
			color: {
				control: { type: 'inline-radio' },
				options: ['primary', 'secondary', 'ghost']
			},
			size: {
				control: { type: 'inline-radio' },
				options: ['sm', 'md']
			},
			duration: { control: { type: 'number', step: 250 } },
			children: { table: { disable: true } },
			feedback: { table: { disable: true } },
			onclick: { table: { disable: true } }
		},
		args: {
			color: 'primary',
			size: 'md',
			duration: 2000,
			pending: false,
			disabled: false
		}
	});

	const wait = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));
	const fail = (ms: number) =>
		new Promise<void>((_, reject) => setTimeout(() => reject(new Error('Request failed')), ms));
</script>

<Story name="Sync action with feedback">
	{#snippet template(args)}
		<ButtonState {...args} onclick={() => {}}>
			Copy to clipboard
			{#snippet feedback()}
				Copied
				<CheckIcon size={14} />
			{/snippet}
		</ButtonState>
	{/snippet}
</Story>

<Story name="Async action with feedback">
	{#snippet template(args)}
		<ButtonState {...args} onclick={() => wait(2000)}>
			Save deck
			{#snippet feedback()}
				Saved
				<CheckIcon size={14} />
			{/snippet}
		</ButtonState>
	{/snippet}
</Story>

<Story name="Async action without feedback">
	{#snippet template(args)}
		<ButtonState {...args} onclick={() => wait(2000)}>Save deck</ButtonState>
	{/snippet}
</Story>

<Story name="Failed async action">
	{#snippet template(args)}
		<ButtonState {...args} onclick={() => fail(1500)}>
			Save deck
			{#snippet feedback()}
				Saved
				<CheckIcon size={14} />
			{/snippet}
		</ButtonState>
	{/snippet}
</Story>

<Story name="With icon">
	{#snippet template(args)}
		<ButtonState {...args} color="secondary" onclick={() => {}}>
			<DownloadIcon size={16} />
			Download Markdown
			{#snippet feedback()}
				<DownloadIcon size={16} />
				Downloading
			{/snippet}
		</ButtonState>
	{/snippet}
</Story>

<Story name="Externally pending" args={{ pending: true }}>
	{#snippet template(args)}
		<ButtonState {...args}>Save deck</ButtonState>
	{/snippet}
</Story>
