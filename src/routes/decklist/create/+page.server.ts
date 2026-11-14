import { fail, isHttpError, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Decklist, SingleResponse } from '$lib/types';
import { cache_guard } from '$lib/server/guard';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { createDeck } from '$lib/server/decks';
import { localizeHref } from '$lib/paraglide/runtime';

export const load: PageServerLoad = async ({ cookies, fetch, url }) => {
	const coldData = await cache_guard(cookies, () =>
		fetchBuilderCatalog(fetch, url.searchParams.get('identity'))
	);

	return {
		...(coldData ?? {})
	};
};

export const actions: Actions = {
	save: async (event) => {
		let draft;
		try {
			const { name, identity_card_id, side_id, card_slots } = JSON.parse(
				String((await event.request.formData()).get('draft'))
			);
			draft = {
				name: (typeof name === 'string' && name.trim()) || 'Untitled deck',
				identity_card_id,
				side_id,
				card_slots
			};
		} catch {
			return fail(400, { message: 'The deck could not be read.' });
		}

		let id: string;
		try {
			const response = await createDeck(event, draft);
			if (!response.ok)
				return fail(response.status, { message: 'Your deck could not be saved.' });
			({ id } = ((await response.json()) as SingleResponse<Decklist>).data);
		} catch (cause) {
			if (isHttpError(cause)) return fail(cause.status, { message: cause.body.message });
			return fail(500, { message: 'Your deck could not be saved.' });
		}

		redirect(303, localizeHref(`/decks/${encodeURIComponent(id)}`));
	}
};
