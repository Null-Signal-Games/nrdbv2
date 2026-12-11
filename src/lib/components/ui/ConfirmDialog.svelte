<script lang="ts">
	import { AlertDialog } from 'bits-ui';
	import Button from './Button.svelte';
	import './modal/modal.css';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		open: boolean;
		title: string;
		description: string;
		confirm_label: string;
		on_confirm: () => void;
	}

	let {
		open = $bindable(false),
		title,
		description,
		confirm_label,
		on_confirm
	}: Props = $props();

	const confirm = () => {
		open = false;
		on_confirm();
	};
</script>

<AlertDialog.Root bind:open>
	<AlertDialog.Portal>
		<AlertDialog.Overlay class="modal__overlay confirm-dialog__overlay" />
		<AlertDialog.Content class="modal confirm-dialog">
			<AlertDialog.Title class="confirm-dialog__title">{title}</AlertDialog.Title>
			<AlertDialog.Description class="confirm-dialog__description">
				{description}
			</AlertDialog.Description>

			<div class="confirm-dialog__actions">
				<AlertDialog.Cancel>
					{#snippet child({ props })}
						<Button {...props} color="secondary">{m.cancel()}</Button>
					{/snippet}
				</AlertDialog.Cancel>
				<AlertDialog.Action onclick={confirm}>
					{#snippet child({ props })}
						<Button {...props}>{confirm_label}</Button>
					{/snippet}
				</AlertDialog.Action>
			</div>
		</AlertDialog.Content>
	</AlertDialog.Portal>
</AlertDialog.Root>

<style>
	:global(.modal__overlay.confirm-dialog__overlay) {
		z-index: 110;
	}

	:global(.modal.confirm-dialog) {
		z-index: 111;
		display: grid;
		gap: 1rem;
		box-sizing: border-box;
		width: min(28rem, calc(100% - 2rem));
		padding: 1.5rem;
		background-color: var(--foreground);
		border: 1px solid var(--border);
	}

	:global(.confirm-dialog__title) {
		margin: 0;
		font-size: var(--font-size-xl);
	}

	:global(.confirm-dialog__description) {
		margin: 0;
		color: var(--text-muted);
	}

	.confirm-dialog__actions {
		display: flex;
		justify-content: flex-end;
		gap: 0.5rem;
	}
</style>
