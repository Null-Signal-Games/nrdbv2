import { fail, isHttpError, redirect } from '@sveltejs/kit';
import type { Actions, PageServerLoad } from './$types';
import type { Decklist, SingleResponse } from '$lib/types';
import { cache_guard } from '$lib/server/guard';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { createDeck, readDraft } from '$lib/server/decks';
import { localizeHref } from '$lib/paraglide/runtime';
import { m } from '$lib/paraglide/messages.js';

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
			draft = await readDraft(event.request);
		} catch {
			return fail(400, { message: m.the_deck_could_not_be_read() });
		}

		let id: string;
		try {
			const response = await createDeck(event, draft);
			if (!response.ok)
				return fail(response.status, { message: m.your_deck_could_not_be_saved() });
			({ id } = ((await response.json()) as SingleResponse<Decklist>).data);
		} catch (cause) {
			if (isHttpError(cause)) return fail(cause.status, { message: cause.body.message });
			return fail(500, { message: m.your_deck_could_not_be_saved() });
		}

		redirect(303, localizeHref(`/decks/${encodeURIComponent(id)}`));
	}
};
