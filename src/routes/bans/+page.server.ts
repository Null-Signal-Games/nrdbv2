import { NRDB_API_URL } from '$lib/constants';
import type { CollectionResponse, Restriction } from '$lib/types';
import type { PageServerLoad } from './$types';

export const load: PageServerLoad = async () => {
	return {
		// https://svelte.dev/docs/kit/load#Streaming-with-promises
		// eslint-disable-next-line no-async-promise-executor
		restrictions: new Promise<Restriction[]>(async (resolve, reject) => {
			try {
				const restrictions = await fetch(`${NRDB_API_URL}/restrictions?page[size]=1000`)
					.then((response) => response.json() as Promise<CollectionResponse<Restriction>>)
					.then((response) => response.data);

				resolve(restrictions);
			} catch (error) {
				reject(error);
			}
		})
	};
};
