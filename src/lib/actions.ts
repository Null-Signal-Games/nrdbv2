import type { Card, Printing } from './types';
import { tooltip as _tooltip, tooltip_hover, type TooltipContent } from './store';
import { get } from 'svelte/store';
import { fetchDecklist } from './decklists';
import { match_decklist_text_urls, parse_decklist_url } from './utils';
import { localizeHref } from './paraglide/runtime';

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

export const decklist_links = (node: HTMLElement) => {
	const walker = document.createTreeWalker(node, NodeFilter.SHOW_TEXT, {
		acceptNode: (text_node) =>
			text_node.parentElement?.closest('a')
				? NodeFilter.FILTER_REJECT
				: NodeFilter.FILTER_ACCEPT
	});

	const text_nodes: Text[] = [];
	for (let current = walker.nextNode(); current; current = walker.nextNode()) {
		text_nodes.push(current as Text);
	}

	const enhanced: { anchor: HTMLAnchorElement; decklist_id: string }[] = [];

	for (const text_node of text_nodes) {
		let match = match_decklist_text_urls(text_node.nodeValue ?? '').at(-1);

		while (match) {
			const parent = text_node.parentNode;
			if (!parent) break;

			const url_node = text_node.splitText(match.index);
			url_node.splitText(match.url.length);

			const anchor = document.createElement('a');
			anchor.href = localizeHref(`/decklist/${match.decklist_id}`);
			anchor.textContent = match.url;
			parent.insertBefore(anchor, url_node);
			url_node.remove();

			enhanced.push({ anchor, decklist_id: match.decklist_id });

			match = match_decklist_text_urls(text_node.nodeValue ?? '').at(-1);
		}
	}

	const anchors = [...node.querySelectorAll<HTMLAnchorElement>('a[href]')];
	if (node instanceof HTMLAnchorElement) anchors.push(node);

	const bindings = anchors.flatMap((anchor) => {
		const decklist_id = parse_decklist_url(anchor.getAttribute('href') ?? '');
		return decklist_id ? [decklist_tooltip(anchor, decklist_id)] : [];
	});

	for (const { anchor, decklist_id } of enhanced) {
		void fetchDecklist(decklist_id)
			.then((decklist) => {
				if (decklist) anchor.textContent = decklist.attributes.name;
			})
			.catch((error: unknown) => {
				console.error('[TOOLTIP] Failed to load decklist name:', error);
			});
	}

	return {
		destroy() {
			for (const binding of bindings) binding.destroy();
		}
	};
};
