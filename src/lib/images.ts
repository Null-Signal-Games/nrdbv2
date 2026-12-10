import type { Card, NrdbClassicImages, Printing } from '$lib/types';

export type ImageSize = 'tiny' | 'small' | 'medium' | 'large' | 'xlarge';

const NRDB_IMAGE_WIDTHS: Record<ImageSize, number> = {
	tiny: 51,
	small: 116,
	medium: 165,
	large: 300,
	xlarge: 750
};

const SRCSET_SIZES: readonly ImageSize[] = ['tiny', 'small', 'medium', 'large', 'xlarge'];

const getNrdbClassicImages = (source: Card | Printing): NrdbClassicImages['nrdb_classic'] =>
	source.type === 'cards'
		? source.attributes.latest_printing_images.nrdb_classic
		: source.attributes.images.nrdb_classic;

export const getHighResImage = (source: Card | Printing, size: ImageSize = 'xlarge'): string => {
	const images = getNrdbClassicImages(source);

	return images[size] ?? images.large;
};

export const getCardImageSrcSet = (source: Card | Printing): string | undefined => {
	const images = getNrdbClassicImages(source);
	const entries: string[] = [];

	for (const size of SRCSET_SIZES) {
		const url = images[size];
		if (!url) continue;
		entries.push(`${url} ${NRDB_IMAGE_WIDTHS[size]}w`);
	}

	return entries.length > 1 ? entries.join(', ') : undefined;
};
