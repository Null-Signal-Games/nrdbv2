import { NRDB_API_URL } from '$lib/constants';
import type { Restriction } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async ({ params }) => {
	return {
		// https://svelte.dev/docs/kit/load#Streaming-with-promises
		// eslint-disable-next-line no-async-promise-executor
		restriction: new Promise<Restriction>(async (resolve, reject) => {
			try {
				const response = await fetch(
					`${NRDB_API_URL}/restrictions/${params.slug.replace(/-/g, '_')}`
				);
				if (!response.ok) {
					throw new Error(
						response.status === 404
							? 'Restriction not found'
							: 'Unable to load restriction'
					);
				}

				const payload = (await response.json()) as { data: Restriction };
				resolve(payload.data);
			} catch (error) {
				reject(error);
			}
		})
	};
};
