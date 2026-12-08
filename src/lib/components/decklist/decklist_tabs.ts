export const BUILDER_TABS = [
	{ value: 'build', label: 'Build' },
	{ value: 'notes', label: 'Notes' },
	{ value: 'check', label: 'Check' },
	{ value: 'history', label: 'History' },
	{ value: 'collection', label: 'Collection' },
	{ value: 'settings', label: 'Settings' }
] as const;

export type BuilderTab = (typeof BUILDER_TABS)[number]['value'];

export const BUILDER_VIEWS = [{ value: 'grid' }, { value: 'table' }] as const;

export type BuilderView = (typeof BUILDER_VIEWS)[number]['value'];

export const DECK_DETAILS_TABS = [
	{ value: 'classic', label: 'Classic layout' },
	{ value: 'visual', label: 'Visual layout' },
	{ value: 'table', label: 'Table layout' },
	{ value: 'legality', label: 'Legality' },
	{ value: 'rotation', label: 'Rotation' },
	{ value: 'packs', label: 'Packs' }
] as const;

export type DeckDetailsTabId = (typeof DECK_DETAILS_TABS)[number]['value'];
