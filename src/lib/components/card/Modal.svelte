<script lang="ts">
	import { type Snippet } from 'svelte';
	import { Dialog } from 'bits-ui';
	import XIcon from '@lucide/svelte/icons/x';
	import type { Card, Printing } from '$lib/types';
	import { getPrintingById } from '$lib/printings';
	import CardImage from './CardImage.svelte';
	import ModalInfo from './ModalInfo.svelte';
	import Button from '$lib/components/ui/Button.svelte';
	import { localizeHref } from '$lib/paraglide/runtime';
	import './card-modal.css';
	import '$lib/components/ui/modal/modal.css';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		card: Card;
		open: boolean;
		onOpenChange: (open: boolean) => void;
		actions?: Snippet<[Card]>;
	}

	let { card, open, onOpenChange, actions }: Props = $props();
	let hydrated_printing = $state.raw<Printing | null>(null);

	$effect(() => {
		hydrated_printing = null;
		if (!open) return;

		let cancelled = false;
		void (async () => {
			try {
				const printing = await getPrintingById(card.attributes.latest_printing_id);
				if (!cancelled) {
					hydrated_printing = printing;
				}
			} catch {
				return;
			}
		})();

		return () => {
			cancelled = true;
		};
	});

	const printing = $derived(
		hydrated_printing?.id === card.attributes.latest_printing_id ? hydrated_printing : null
	);
	const attributes = $derived((printing ?? card).attributes);
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="modal__overlay" />
		<Dialog.Content
			class="modal card-modal"
			data-id="card-modal"
			style="--faction: var(--{attributes.faction_id}); --faction-contrast: var(--{attributes.faction_id}-contrast)"
		>
			<div class="card-modal__art">
				<CardImage card={printing ?? card} loading="eager" href={null} />
			</div>

			<div class="card-modal__info">
				<ModalInfo {card} {printing} />

				<Dialog.Close class="modal__close">
					<XIcon size={16} />
					<span class="sr-only">{m.close()}</span>
				</Dialog.Close>
			</div>

			<div class="card-modal__actions">
				{#if actions}
					{@render actions(card)}
				{/if}
				<Button
					color="secondary"
					href={localizeHref(`/decklists/search?cards[]=${card.id}`)}
				>
					{m.decklists_with_this_card()}
				</Button>
				<Button href={localizeHref(`/card/${card.id}`)}>{m.view_full_card_page()}</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
