<script lang="ts">
	import { page } from '$app/state';
	import { cardModal, closeCardModal } from '$lib/store';
	import Modal from './CardModal.svelte';

	$effect(() => {
		const current_url = page.url.href;
		return () => closeCardModal();
	});

	$effect(() => {
		const on_key_down = $cardModal?.onKeyDown;
		if (!on_key_down) return;

		window.addEventListener('keydown', on_key_down);
		return () => window.removeEventListener('keydown', on_key_down);
	});
</script>

{#if $cardModal}
	<Modal
		card={$cardModal.card}
		open
		onOpenChange={() => closeCardModal()}
		actions={$cardModal.actions}
		returnFocusTo={$cardModal.returnFocusTo}
	/>
{/if}
