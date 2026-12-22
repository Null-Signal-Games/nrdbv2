<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { signIn } from '@auth/sveltekit/client';
	import type { DeckDraftData } from '$lib/model/decks';
	import Button from '$lib/components/ui/Button.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		draft: DeckDraftData;
		message?: string;
	}

	let { draft, message }: Props = $props();
</script>

{#if message}
	<span class="save-error" role="alert">{message}</span>
{/if}
{#if page.data.session}
	<form method="POST" action="?/save" use:enhance>
		<input type="hidden" name="draft" value={JSON.stringify(draft)} />
		<Button type="submit" size="sm">{m.save()}</Button>
	</form>
{:else}
	<Button size="sm" onclick={() => signIn('nsg-keycloak')}>{m.sign_in_to_save()}</Button>
{/if}

<style>
	.save-error {
		color: var(--jinteki);
		font-size: var(--font-size-sm);
	}
</style>
