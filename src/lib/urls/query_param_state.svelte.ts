import { afterNavigate, replaceState } from '$app/navigation';
import { page } from '$app/state';
import {
	normalizeQueryParams,
	readQueryParams,
	setQueryParams,
	type QuerySelectionOption
} from '$lib/urls/query_params';

export const queryParamState = <T extends string>(
	options: readonly [QuerySelectionOption<T>, ...QuerySelectionOption<T>[]],
	parameter = 'tab'
) => {
	const fallback = options[0].value;
	const read = (params: URLSearchParams) =>
		readQueryParams(params, options, parameter) ?? fallback;
	let value = $state<T>(read(page.url.searchParams));

	afterNavigate(async ({ complete }) => {
		await complete;
		const url = new URL(location.href);
		value = read(url.searchParams);
		if (normalizeQueryParams(url.searchParams, options, parameter))
			replaceState(url, page.state);
	});

	return {
		get value() {
			return value;
		},
		set value(next: T) {
			const url = new URL(location.href);
			setQueryParams(url.searchParams, next, fallback, parameter);
			if (url.href !== location.href) replaceState(url, page.state);
			value = next;
		}
	};
};
