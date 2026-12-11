import { fail, isHttpError, redirect } from '@sveltejs/kit';
import { cache_guard } from '$lib/server/guard';
import { fetchBuilderCatalog } from '$lib/server/builder_catalog';
import { fetchDeck, readDraft, updateDeck } from '$lib/server/decks';
import { localizeHref } from '$lib/paraglide/runtime';
import { m } from '$lib/paraglide/messages.js';
import type { Actions, PageServerLoad } from './$types';

export const load: PageServerLoad = async (event) => {
	const deck = await fetchDeck(event, event.params.id);

	const catalog = await cache_guard(event.cookies, () =>
		fetchBuilderCatalog(event.fetch, deck.attributes.identity_card_id)
	);

	return { deck, ...(catalog ?? {}) };
};

export const actions: Actions = {
	save: async (event) => {
		let draft;
		try {
			draft = await readDraft(event.request);
		} catch {
			return fail(400, { message: m.the_deck_could_not_be_read() });
		}

		try {
			const response = await updateDeck(event, event.params.id, draft);
			if (!response.ok)
				return fail(response.status, { message: m.your_deck_could_not_be_saved() });
		} catch (cause) {
			if (isHttpError(cause)) return fail(cause.status, { message: cause.body.message });
			return fail(500, { message: m.your_deck_could_not_be_saved() });
		}

		redirect(303, localizeHref(`/decks/${encodeURIComponent(event.params.id)}`));
	}
};
