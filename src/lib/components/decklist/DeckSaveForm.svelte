<script lang="ts">
	import { enhance } from '$app/forms';
	import { page } from '$app/state';
	import { signIn } from '@auth/sveltekit/client';
	import type { DeckDraftData } from '$lib/decks';
	import Button from '../ui/Button.svelte';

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
		<Button type="submit" size="sm">Save</Button>
	</form>
{:else}
	<Button size="sm" onclick={() => signIn('nsg-keycloak')}>Sign in to save</Button>
{/if}

<style>
	.save-error {
		color: var(--jinteki);
		font-size: var(--font-size-sm);
	}
</style>
