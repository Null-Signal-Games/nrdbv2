import { describe, expect, it } from 'vitest';
import { getCardImageSrcSet, getHighResImage } from './images';
import { createMockCard, createMockImages, createMockPrinting } from '$lib/test/helpers';

describe('getHighResImage', () => {
	it('returns a card xlarge image by default when available', () => {
		const card = createMockCard('1', 'Test Card', ['core'], {
			latest_printing_images: {
				nrdb_classic: {
					tiny: 'card-tiny',
					small: 'card-small',
					medium: 'card-medium',
					large: 'card-large',
					xlarge: 'card-xlarge'
				}
			}
		});

		expect(getHighResImage(card)).toBe('card-xlarge');
	});

	it('returns the requested card image size', () => {
		const card = createMockCard('1', 'Test Card', ['core'], {
			latest_printing_images: {
				nrdb_classic: {
					tiny: 'card-tiny',
					small: 'card-small',
					medium: 'card-medium',
					large: 'card-large',
					xlarge: 'card-xlarge'
				}
			}
		});

		expect(getHighResImage(card, 'small')).toBe('card-small');
	});

	it('returns a printing xlarge image by default when available', () => {
		const card = createMockCard('1', 'Test Card', ['core']);
		const printing = createMockPrinting(card, 'print123', {
			images: {
				nrdb_classic: {
					tiny: 'printing-tiny',
					small: 'printing-small',
					medium: 'printing-medium',
					large: 'printing-large',
					xlarge: 'printing-xlarge'
				}
			}
		});

		expect(getHighResImage(printing)).toBe('printing-xlarge');
	});

	it('returns the requested printing image size', () => {
		const card = createMockCard('1', 'Test Card', ['core']);
		const printing = createMockPrinting(card, 'print123', {
			images: {
				nrdb_classic: {
					tiny: 'printing-tiny',
					small: 'printing-small',
					medium: 'printing-medium',
					large: 'printing-large',
					xlarge: 'printing-xlarge'
				}
			}
		});

		expect(getHighResImage(printing, 'medium')).toBe('printing-medium');
	});

	it('falls back to large by default when xlarge metadata is absent', () => {
		const card = createMockCard('1', 'Test Card', ['core']);
		const printing = createMockPrinting(card, 'print123', {
			images: {
				nrdb_classic: {
					tiny: 'printing-tiny',
					small: 'printing-small',
					medium: 'printing-medium',
					large: 'printing-large'
				}
			}
		});

		expect(getHighResImage(printing)).toBe('printing-large');
	});
});

describe('getCardImageSrcSet', () => {
	it.each([
		{
			label: 'includes 750w when xlarge is available',
			xlarge: true,
			expected: [
				'https://card-images.netrunnerdb.com/v2/tiny/30030.jpg 51w',
				'https://card-images.netrunnerdb.com/v2/small/30030.jpg 116w',
				'https://card-images.netrunnerdb.com/v2/medium/30030.jpg 165w',
				'https://card-images.netrunnerdb.com/v2/large/30030.jpg 300w',
				'https://card-images.netrunnerdb.com/v2/xlarge/30030.webp 750w'
			].join(', ')
		},
		{
			label: 'omits 750w when xlarge is absent',
			xlarge: false,
			expected: [
				'https://card-images.netrunnerdb.com/v2/tiny/30030.jpg 51w',
				'https://card-images.netrunnerdb.com/v2/small/30030.jpg 116w',
				'https://card-images.netrunnerdb.com/v2/medium/30030.jpg 165w',
				'https://card-images.netrunnerdb.com/v2/large/30030.jpg 300w'
			].join(', ')
		}
	])('$label', ({ xlarge, expected }) => {
		const card = createMockCard('1', 'Test Card', ['elevation'], {
			latest_printing_images: createMockImages('30030', { xlarge })
		});

		expect(getCardImageSrcSet(card)).toBe(expected);
	});

	it('skips empty URLs and returns undefined when fewer than two variants exist', () => {
		const card = createMockCard('3', 'Single Variant', ['core'], {
			latest_printing_images: {
				nrdb_classic: { tiny: '', small: '', medium: '', large: 'only-large.jpg' }
			}
		});

		expect(getCardImageSrcSet(card)).toBeUndefined();
	});
});
