import type { Cycle, Set } from '../types';

const PACK_SET_TYPES = ['data_pack', 'booster_pack', 'campaign'];

export const groupSetsByCycle = (cycles: Cycle[], sets: Set[]) =>
	cycles.map((cycle) => {
		const cycle_sets = sets.filter((set) => set.attributes.card_cycle_id === cycle.id);
		const is_pack_cycle = cycle_sets.some((set) =>
			PACK_SET_TYPES.includes(set.attributes.card_set_type_id)
		);
		return { cycle, sets: is_pack_cycle ? cycle_sets : [] };
	});
