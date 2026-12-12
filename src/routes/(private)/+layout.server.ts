import type { LayoutServerLoad } from './$types';
import { error } from '@sveltejs/kit';

export const load: LayoutServerLoad = async ({ setHeaders, locals }) => {
	setHeaders({ 'cache-control': 'no-store' });

	const session = await locals.auth();
	if (!session) error(401, 'Sign in to continue.');
};
