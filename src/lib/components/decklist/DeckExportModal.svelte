<script lang="ts">
	import { Dialog } from 'bits-ui';
	import XIcon from '@lucide/svelte/icons/x';
	import CheckIcon from '@lucide/svelte/icons/check';
	import DownloadIcon from '@lucide/svelte/icons/download';
	import Button from '$lib/components/ui/Button.svelte';
	import { download_file, export_format } from '$lib/utils';
	import { m } from '$lib/paraglide/messages.js';
	import type { Card, Decklist, FileFormat } from '$lib/types';
	import '$lib/components/ui/modal/modal.css';
	import './deck-export-modal.css';

	interface Props {
		decklist: Decklist;
		cards: Card[];
		format: FileFormat;
		label: string;
		open: boolean;
		onOpenChange: (open: boolean) => void;
	}

	let { decklist, cards, format, label, open, onOpenChange }: Props = $props();

	let content = $state('');
	let copied = $state(false);
	let downloading = $state(false);
	let copied_timer: ReturnType<typeof setTimeout> | undefined;
	let downloading_timer: ReturnType<typeof setTimeout> | undefined;

	$effect(() => {
		if (open) {
			content = export_format(decklist, format, cards) as string;
			copied = false;
			downloading = false;
			clearTimeout(copied_timer);
			clearTimeout(downloading_timer);
		}
	});

	const copy_content = async () => {
		await navigator.clipboard.writeText(content);
		copied = true;
		clearTimeout(copied_timer);
		copied_timer = setTimeout(() => (copied = false), 2000);
	};

	const download_content = () => {
		download_file(content, decklist.attributes.name, format);
		downloading = true;
		clearTimeout(downloading_timer);
		downloading_timer = setTimeout(() => (downloading = false), 2000);
	};
</script>

<Dialog.Root {open} {onOpenChange}>
	<Dialog.Portal>
		<Dialog.Overlay class="modal__overlay" />
		<Dialog.Content class="modal deck-export-modal" data-id="deck-export-modal">
			<Dialog.Title class="deck-export-modal__title">
				{m.export_format({ format: label })}
			</Dialog.Title>
			<Dialog.Close class="modal__close">
				<XIcon size={16} />
				<span class="visually-hidden">{m.close()}</span>
			</Dialog.Close>
			<textarea
				class="deck-export-modal__textarea"
				bind:value={content}
				onclick={(event) => event.currentTarget.select()}
				wrap="off"
				spellcheck="false"
				aria-label={m.export_format({ format: label })}></textarea>
			<div class="deck-export-modal__actions">
				<Button color="secondary" onclick={download_content}>
					<span class="deck-export-modal__stacked-labels">
						<span
							class="deck-export-modal__stacked-label"
							class:deck-export-modal__stacked-label--hidden={downloading}
						>
							<DownloadIcon size={16} />
							{m.download()}
						</span>
						<span
							class="deck-export-modal__stacked-label"
							class:deck-export-modal__stacked-label--hidden={!downloading}
						>
							<DownloadIcon size={16} />
							{m.downloading()}
						</span>
					</span>
				</Button>
				<Button onclick={copy_content}>
					<span class="deck-export-modal__stacked-labels">
						<span
							class="deck-export-modal__stacked-label"
							class:deck-export-modal__stacked-label--hidden={copied}
						>
							{m.copy_to_clipboard()}
						</span>
						<span
							class="deck-export-modal__stacked-label"
							class:deck-export-modal__stacked-label--hidden={!copied}
						>
							<CheckIcon size={14} />
							{m.copied()}
						</span>
					</span>
				</Button>
			</div>
		</Dialog.Content>
	</Dialog.Portal>
</Dialog.Root>
