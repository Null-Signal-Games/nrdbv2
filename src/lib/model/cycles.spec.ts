import { describe, it, expect } from 'vitest';
import { groupSetsByCycle } from './cycles';
import type { Cycle, Set } from '../types';

describe('groupSetsByCycle', () => {
	it('lists a single-pack cycle', () => {
		const river = { id: 'river' } as Cycle;
		const ante_up = {
			id: 'ante_up',
			attributes: { card_cycle_id: 'river', card_set_type_id: 'data_pack' }
		} as Set;

		expect(groupSetsByCycle([river], [ante_up])).toEqual([{ cycle: river, sets: [ante_up] }]);
	});

	it('lists no sets for a standalone release', () => {
		const core = { id: 'core_set' } as Cycle;
		const core_set = {
			id: 'core_set',
			attributes: { card_cycle_id: 'core_set', card_set_type_id: 'core' }
		} as Set;

		expect(groupSetsByCycle([core], [core_set])).toEqual([{ cycle: core, sets: [] }]);
	});
});
