import type { Card, Printing } from './types';
import { tooltip as _tooltip, tooltip_hover, type TooltipContent } from './store';
import { get } from 'svelte/store';

const TOOLTIP_LEAVE_DELAY = 50;

const HIDDEN_TOOLTIP = {
	element: null,
	visible: false,
	content: null,
	position: { x: 0, y: 0 }
};

const bind_tooltip = (node: HTMLElement, content: () => TooltipContent | null) => {
	let leave_timeout: ReturnType<typeof setTimeout> | null = null;

	const enter = () => {
		// Clear any pending hide
		if (leave_timeout) {
			clearTimeout(leave_timeout);
			leave_timeout = null;
		}

		const value = content();
		if (!value) return;

		const rect = node.getBoundingClientRect();

		_tooltip.set({
			element: node,
			visible: true,
			content: value,
			position: {
				x: rect.left + rect.width / 2,
				y: rect.top
			}
		});
	};

	const hide = () => {
		_tooltip.set(HIDDEN_TOOLTIP);
	};

	const leave = () => {
		// Delay hiding to allow cursor to move to bridge/tooltip
		leave_timeout = setTimeout(() => {
			const hover = get(tooltip_hover);
			if (!hover.is_over_tooltip && !hover.is_over_bridge) {
				hide();
			}
		}, TOOLTIP_LEAVE_DELAY);
	};

	node.addEventListener('mouseenter', enter);
	node.addEventListener('focus', enter);
	node.addEventListener('mouseleave', leave);
	node.addEventListener('blur', hide);

	return {
		hide,
		destroy() {
			if (leave_timeout) clearTimeout(leave_timeout);
			node.removeEventListener('mouseenter', enter);
			node.removeEventListener('focus', enter);
			node.removeEventListener('mouseleave', leave);
			node.removeEventListener('blur', hide);
		}
	};
};

export const tooltip = (node: HTMLElement, card: Card | Printing) => {
	let current = card;

	const binding = bind_tooltip(node, () => ({ kind: 'card', card: current }));

	return {
		update(next: Card | Printing) {
			current = next;
		},
		destroy: binding.destroy
	};
};

export const decklist_tooltip = (node: HTMLElement, decklist_id: string) => {
	let current = decklist_id;

	const binding = bind_tooltip(node, () => ({ kind: 'decklist', decklist_id: current }));

	return {
		update(next: string) {
			current = next;
		},
		destroy: binding.destroy
	};
};
