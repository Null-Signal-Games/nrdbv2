import { NRDB_API_URL } from '$lib/constants';
import { error } from '@sveltejs/kit';
import { m } from '$lib/paraglide/messages.js';

export async function load({ params }) {
	// TODO: Update query strings to use real filters to get the expected results
	const routes: { path: string; title: string; query: string }[] = [
		{
			path: 'recent',
			title: m.recent_decklists(),
			query: '?page[size]=30'
		},
		{
			path: 'of-the-week',
			title: m.decklists_of_the_week(),
			query: '?page[size]=30'
		},
		{
			path: 'tournament',
			title: m.tournament_decklists(),
			query: '?page[size]=30&sort=-votes'
		},
		{
			path: 'hot-topics',
			title: m.hot_topics_decklists(),
			query: '?page[size]=30'
		},
		{
			path: 'hall-of-fame',
			title: m.decklist_hall_of_fame(),
			query: '?page[size]=30'
		},
		{
			path: 'mine',
			title: m.my_decklists(),
			query: '?page[size]=30'
		},
		{
			path: 'favorites',
			title: m.favorite_decklists(),
			query: '?page[size]=30'
		}
	];

	// TODO: Add logic to handle 'mine' and 'favorites' paths, as these will require user authentication to view/load

	// TODO: Append filters to fetch correct results (i.e. popular, hot, hall of)
	const response = await fetch(`${NRDB_API_URL}/decklists?page[size]=30&sort=-created_at`);
	const decklists = await response.json();

	if (!routes.find((route) => route.path === params.category)) {
		throw error(404, m.category_not_found());
	}

	return {
		title: routes.find((route) => route.path === params.category)?.title,
		decklists: decklists.data
	};
}
