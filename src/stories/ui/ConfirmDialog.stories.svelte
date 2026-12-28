<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import { fn } from 'storybook/test';
	import Button from '$lib/components/ui/Button.svelte';
	import ConfirmDialog from '$lib/components/ui/ConfirmDialog.svelte';

	const { Story } = defineMeta({
		title: 'Components/ConfirmDialog',
		component: ConfirmDialog,
		parameters: {
			layout: 'centered'
		},
		argTypes: {
			open: { table: { disable: true } }
		},
		args: {
			title: 'Delete this deck?',
			description: 'This deck will be deleted forever. This cannot be undone.',
			confirm_label: 'Delete',
			on_confirm: fn()
		}
	});
</script>

<script lang="ts">
	let open = $state(true);
</script>

<Story name="Default">
	{#snippet template(args)}
		<Button onclick={() => (open = true)}>Open dialog</Button>
		<ConfirmDialog {...args} bind:open />
	{/snippet}
</Story>
