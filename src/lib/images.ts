import type { Card, NrdbClassicImages, Printing } from '$lib/types';

export type ImageSize = 'small' | 'medium' | 'large' | 'xlarge';

export const getHighResImage = (source: Card | Printing, size: ImageSize = 'xlarge'): string => {
	const images: NrdbClassicImages['nrdb_classic'] =
		source.type === 'cards'
			? source.attributes.latest_printing_images.nrdb_classic
			: source.attributes.images.nrdb_classic;

	return images[size] ?? images.large;
};
