import type { Interpretation } from './interpret';
import type { Token } from './tokenize';
import type { CardTypeIds, FactionIds } from '$lib/types';

// Filters are the faction and card type toggles in the deckbuilder toolbar. They mirror the
// typed input: a toggle is active when the input names it, and toggling edits the input.

export type Filter = { kind: 'faction'; id: FactionIds } | { kind: 'card_type'; id: CardTypeIds };

interface FilterOccurrence {
	tokens: Token[];
	filters: Filter[];
}

function toArray<T>(value: T | T[]): T[] {
	return Array.isArray(value) ? value : [value];
}

function areFiltersEqual(left: Filter, right: Filter): boolean {
	return left.kind === right.kind && left.id === right.id;
}

function deduplicateFilters(filters: Filter[]): Filter[] {
	return filters.filter(
		(filter, index) =>
			filters.findIndex((candidate) => areFiltersEqual(candidate, filter)) === index
	);
}

export function collectActiveFilters(interpretation: Interpretation): Filter[] {
	return deduplicateFilters(
		collectFilterOccurrences(interpretation).flatMap(({ filters }) => filters)
	);
}

function collectFilterOccurrences({ matches }: Interpretation): FilterOccurrence[] {
	const occurrences: FilterOccurrence[] = [];

	for (const { intent, tokens } of matches) {
		if (intent.kind !== 'faction' && intent.kind !== 'card_type') continue;
		if (intent.negated) continue;

		const filters: Filter[] =
			intent.kind === 'faction'
				? toArray(intent.value).map((id) => ({ kind: 'faction', id }))
				: toArray(intent.value).map((id) => ({ kind: 'card_type', id }));
		occurrences.push({ tokens, filters });
	}

	return occurrences;
}

function formatFilterPhrase(filter: Filter): string {
	if (
		filter.kind === 'faction' &&
		(filter.id === 'neutral_corp' || filter.id === 'neutral_runner')
	) {
		return 'neutral';
	}
	return filter.id.replaceAll('_', ' ');
}

function collapseWhitespace(input: string): string {
	return input.replace(/\s+/g, ' ').trim();
}

// Remove every occurrence of an active filter, or append an inactive filter as plain text.
export function toggleFilterInInput(interpretation: Interpretation, filter: Filter): string {
	const occurrences = collectFilterOccurrences(interpretation).filter((occurrence) =>
		occurrence.filters.some((active) => areFiltersEqual(active, filter))
	);
	if (occurrences.length === 0) {
		return [interpretation.input.trim(), formatFilterPhrase(filter)].filter(Boolean).join(' ');
	}

	const tokens = occurrences
		.flatMap((occurrence) => occurrence.tokens)
		.sort((left, right) => right.start - left.start);
	const edited = tokens.reduce((input, token) => {
		let end = token.end;
		while (end < input.length && ',.;!?'.includes(input[end])) end++;
		return `${input.slice(0, token.start)}${input.slice(end)}`;
	}, interpretation.input);
	return collapseWhitespace(edited);
}
