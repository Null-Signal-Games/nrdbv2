<script lang="ts">
	import type { Card, Decklist, FileFormat, Set as CardSet } from '$lib/types';
	import { download_file, export_format, print } from '$lib/utils';
	import {
		Dropdown,
		DropdownGroup,
		DropdownItem,
		DropdownSeparator
	} from '$lib/components/ui/dropdown';
	import DeckExportModal from './DeckExportModal.svelte';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		decklist: Decklist;
		cards: Card[];
		sets?: CardSet[];
	}

	let { decklist, cards, sets = [] }: Props = $props();

	interface FormatOption {
		format: FileFormat;
		label: string;
		// Opens the export modal instead of downloading directly
		modal?: boolean;
	}

	const export_formats: { label: string; items: FormatOption[] }[] = [
		{
			label: m.export(),
			items: [
				{ format: 'md', label: 'Markdown', modal: true },
				{ format: 'jinteki.net', label: 'Jinteki.net', modal: true }
			]
		},
		{
			label: m.download(),
			items: [
				{ format: 'txt', label: m.download_format({ format: 'TXT' }) },
				{ format: 'json', label: m.download_format({ format: 'JSON' }) }
			]
		}
	];

	let modal_open = $state(false);
	let modal_format = $state<FileFormat>('md');
	let modal_label = $state('');

	const select_format = (option: FormatOption) => {
		if (option.modal) {
			modal_format = option.format;
			modal_label = option.label;
			modal_open = true;
			return;
		}

		const formatted = export_format(decklist, option.format, cards, sets);
		const data = typeof formatted === 'string' ? formatted : JSON.stringify(formatted, null, 2);

		download_file(data, decklist.attributes.name, option.format);
	};
</script>

<Dropdown label={m.export()} color="secondary" size="sm">
	{#each export_formats as group (group.label)}
		<DropdownGroup label={group.label}>
			{#each group.items as item (item.format)}
				<DropdownItem onSelect={() => select_format(item)}>{item.label}</DropdownItem>
			{/each}
		</DropdownGroup>
	{/each}
	<DropdownSeparator />
	<DropdownItem onSelect={print}>{m.print_proxies()}</DropdownItem>
</Dropdown>

<DeckExportModal
	{decklist}
	{cards}
	format={modal_format}
	label={modal_label}
	open={modal_open}
	onOpenChange={(value) => (modal_open = value)}
/>
