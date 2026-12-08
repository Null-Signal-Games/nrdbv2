import { m } from '$lib/paraglide/messages.js';
import type { Card, Printing } from '$lib/types';

export type CardModalAttributes = Card['attributes'] | Printing['attributes'];

export type CardModalStat = {
	value: string;
	announcement: string;
	icon?: 'agenda_points' | 'mu' | 'trash';
};

type CardModalStats = {
	title: CardModalStat | undefined;
	footer: CardModalStat[];
};

export const getCardModalStats = (attributes: CardModalAttributes): CardModalStats => {
	const type = attributes.card_type_id;
	let title: CardModalStat | undefined;
	const footer: CardModalStat[] = [];

	if (
		type === 'agenda' &&
		attributes.advancement_requirement != null &&
		attributes.agenda_points != null
	) {
		title = {
			value: `${attributes.advancement_requirement} / ${attributes.agenda_points}`,
			// TODO(i18n): review this, as it might be too long, but given the `and`, was unsure
			announcement: m.advancement_requirement_and_agenda_points({
				advancement_requirement: attributes.advancement_requirement,
				agenda_points: attributes.agenda_points
			}),
			icon: 'agenda_points'
		};
	}

	if (type === 'program' && attributes.memory_cost != null) {
		const value = String(attributes.memory_cost);
		footer.push({ value, announcement: m.memory_cost_value({ cost: value }), icon: 'mu' });
	}

	if (type === 'program' || attributes.strength != null) {
		const value = String(attributes.strength ?? '-');
		footer.push({
			value: m.strength_suffix({ strength: value }),
			announcement: m.strength_value({ strength: value })
		});
	}

	if (
		(type === 'corp_identity' || type === 'runner_identity') &&
		attributes.minimum_deck_size != null &&
		attributes.influence_limit != null
	) {
		footer.push({
			value: `${attributes.minimum_deck_size} / ${attributes.influence_limit}`,
			announcement: m.minimum_deck_size_and_influence_limit({
				deck_size: attributes.minimum_deck_size,
				influence_limit: attributes.influence_limit
			})
		});
	}

	if (attributes.trash_cost != null) {
		const value = String(attributes.trash_cost);
		footer.push({ value, announcement: m.trash_cost_value({ cost: value }), icon: 'trash' });
	}

	return { title, footer };
};
