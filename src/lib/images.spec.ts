import { describe, expect, it } from 'vitest';
import { getHighResImage } from './images';
import { createMockCard, createMockPrinting } from './test-helpers';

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
