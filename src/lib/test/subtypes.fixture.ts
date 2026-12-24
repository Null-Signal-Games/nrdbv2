// Test-only card_subtypes rows

import type { VocabOption } from '$lib/search/vocabulary';

// TODO: add synonyms / aliases, for both the literal and interpretive versions.
export const SUBTYPE_FIXTURE: VocabOption[] = [
	{ id: 'ai', name: 'AI' },
	{ id: 'barrier', name: 'Barrier' },
	{ id: 'code_gate', name: 'Code Gate' },
	{ id: 'companion', name: 'Companion' },
	{ id: 'connection', name: 'Connection' },
	{ id: 'console', name: 'Console' },
	{ id: 'consumer_grade', name: 'Consumer-grade' },
	{ id: 'corp', name: 'Corp' },
	{ id: 'corporation', name: 'Corporation' },
	{ id: 'executive', name: 'Executive' },
	{ id: 'gray_ops', name: 'Gray Ops' },
	{ id: 'icebreaker', name: 'Icebreaker' },
	{ id: 'run', name: 'Run' },
	{ id: 'security_protocol', name: 'Security Protocol' },
	{ id: 'sentry', name: 'Sentry' },
	{ id: 'virus', name: 'Virus' }
];
