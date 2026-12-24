import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { describe, expect, it, vi } from 'vitest';
import { SURE_GAMBLE } from '$lib/test/cards.fixture';
import { createMockCard } from '$lib/test/helpers';
import { getCardImageSrcSet } from '$lib/model/images';
import CardImage from './CardImage.svelte';

const createSvgBlobUrl = (label: string) =>
	URL.createObjectURL(
		new Blob(
			[
				`<svg xmlns="http://www.w3.org/2000/svg" width="10" height="14"><title>${label}</title></svg>`
			],
			{ type: 'image/svg+xml' }
		)
	);

describe('CardImage', () => {
	it('renders lazy responsive srcset with sizes="auto, 200px" by default', async () => {
		await render(CardImage, { card: SURE_GAMBLE, href: null });

		const img = page.getByRole('img', { name: 'Sure Gamble' });
		await expect.element(img).toHaveAttribute('srcset', getCardImageSrcSet(SURE_GAMBLE)!);
		await expect.element(img).toHaveAttribute('sizes', 'auto, 200px');
		await expect.element(img).toHaveAttribute('loading', 'lazy');
	});

	it('selects variants by rendered slot width via sizes="auto" at 1x DPR', async () => {
		const urls = {
			tiny: createSvgBlobUrl('tiny'),
			small: createSvgBlobUrl('small'),
			medium: createSvgBlobUrl('medium'),
			large: createSvgBlobUrl('large'),
			xlarge: createSvgBlobUrl('xlarge')
		};
		const card = createMockCard('local_card', 'Local Card', ['elevation'], {
			latest_printing_images: { nrdb_classic: urls }
		});
		const cases = [
			{ width: '96px', props: { card, href: null }, expected: urls.small },
			{ width: '340px', props: { card }, expected: urls.xlarge }
		];
		const slots: HTMLDivElement[] = [];

		try {
			for (const { width, props, expected } of cases) {
				const slot = document.createElement('div');
				slot.style.width = width;
				document.body.append(slot);
				slots.push(slot);

				await render(CardImage, { target: slot, props });
				const img = slot.querySelector('img') as HTMLImageElement;
				await expect.poll(() => img.currentSrc).toBe(expected);
			}
		} finally {
			for (const slot of slots) slot.remove();
			for (const url of Object.values(urls)) URL.revokeObjectURL(url);
		}
	});

	it('renders a link without aria-haspopup by default', async () => {
		await render(CardImage, { card: SURE_GAMBLE });

		const link = page.getByRole('link', { name: 'Sure Gamble' });
		await expect.element(link).toBeVisible();
		await expect.element(link).not.toHaveAttribute('aria-haspopup');
	});

	it('forwards onclick, and aria-haspopup to the card link', async () => {
		let clicked_target: EventTarget | null = null;
		const onclick = vi.fn((event: MouseEvent) => {
			clicked_target = event.currentTarget;
			event.preventDefault();
		});

		await render(CardImage, {
			card: SURE_GAMBLE,
			onclick,
			'aria-haspopup': 'dialog'
		});

		const link = page.getByRole('link', { name: 'Sure Gamble' });
		await expect.element(link).toHaveAttribute('aria-haspopup', 'dialog');

		await userEvent.click(link);
		expect(onclick).toHaveBeenCalledTimes(1);
		expect(clicked_target).toBe(link.element());
	});

	it('renders no <a> when href is null, even with onclick, and aria-haspopup props', async () => {
		const onclick = vi.fn();

		await render(CardImage, {
			card: SURE_GAMBLE,
			href: null,
			onclick,
			'aria-haspopup': 'dialog'
		});

		await expect.element(page.getByRole('img', { name: 'Sure Gamble' })).toBeVisible();
		await expect.element(page.getByRole('link')).not.toBeInTheDocument();
	});
});
