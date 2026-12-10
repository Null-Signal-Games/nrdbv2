import type { PageServerLoad } from './$types';
import { redirect } from '@sveltejs/kit';
import { localizeHref } from '$lib/paraglide/runtime.js';

export const load: PageServerLoad = async () => {
	throw redirect(302, localizeHref('/decklists/search'));
};
