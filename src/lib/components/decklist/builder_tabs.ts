export const BUILDER_TABS = [
	{ value: 'build', label: 'Build' },
	{ value: 'notes', label: 'Notes' },
	{ value: 'check', label: 'Check' },
	{ value: 'history', label: 'History' },
	{ value: 'collection', label: 'Collection' },
	{ value: 'settings', label: 'Settings' }
] as const;

export type BuilderTab = (typeof BUILDER_TABS)[number]['value'];
