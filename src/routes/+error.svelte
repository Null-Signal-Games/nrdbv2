<script lang="ts">
	import { page } from '$app/state';
	import Button from '$lib/components/ui/Button.svelte';
	import { signIn } from '@auth/sveltekit/client';
	import { m } from '$lib/paraglide/messages.js';
	import Container from '$lib/components/ui/Container.svelte';

	const sign_in_message = $derived.by(() => {
		// TODO: improve wording/copy based on route
		switch (page.route.id) {
			case '/(private)/decks':
				return m.sign_in_to_view_decks();
			case '/(private)/decks/[id]':
				return m.sign_in_to_view_deck();
			case '/(private)/decks/[id]/edit':
				return m.sign_in_to_edit_deck();
			default:
				return m.sign_in_required();
		}
	});
</script>

<Container>
	<div class="error">
		{#if page.status === 401}
			<h1>{sign_in_message}</h1>
			<div class="error__buttons">
				<Button onclick={() => signIn('nsg-keycloak')}>{m.sign_in()}</Button>
				<!-- TODO: Create account button -->
			</div>
		{:else}
			<h1>{page.status}</h1>
			<p>{page.error?.message}</p>
		{/if}
	</div>
</Container>

<style>
	.error {
		min-height: 80vh;
		text-align: center;
		display: flex;
		flex-direction: column;
		justify-content: center;
		align-items: center;
		gap: var(--space-4);
	}

	.error__buttons {
		display: inherit;
		flex-direction: row;
		flex-wrap: wrap;
		gap: var(--space-2);
	}
</style>
