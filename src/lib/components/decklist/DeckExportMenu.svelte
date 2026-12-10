<script lang="ts">
	import type { Card, Decklist, FileFormat, Set as CardSet } from '$lib/types';
	import { download_file, export_format, print } from '$lib/utils';
	import { Dropdown, DropdownItem, DropdownSeparator } from '$lib/components/ui/dropdown';
	import { m } from '$lib/paraglide/messages.js';

	interface Props {
		decklist: Decklist;
		cards: Card[];
		sets?: CardSet[];
	}

	let { decklist, cards, sets = [] }: Props = $props();

	const export_formats: { format: FileFormat; label: string }[] = [
		{ format: 'md', label: 'Markdown' },
		{ format: 'json', label: 'JSON' },
		{ format: 'txt', label: 'TXT' },
		{ format: 'otcgn', label: 'OCTGN' },
		{ format: 'bbcode', label: 'BBCode' },
		{ format: 'jinteki.net', label: 'Jinteki.net' }
	];

	const export_and_download = (format: FileFormat) => {
		const formatted = export_format(decklist, format, cards, sets);
		const data = typeof formatted === 'string' ? formatted : JSON.stringify(formatted, null, 2);
		download_file(data, decklist.attributes.name, format);
	};
</script>

<Dropdown label={m.export()} color="secondary" size="sm">
	{#each export_formats as { format, label } (format)}
		<DropdownItem onSelect={() => export_and_download(format)}
			>{m.download_format({ format: label })}</DropdownItem
		>
	{/each}
	<DropdownSeparator />
	<DropdownItem onSelect={print}>{m.print_proxies()}</DropdownItem>
</Dropdown>
