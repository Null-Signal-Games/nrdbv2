export interface QuerySelectionOption<T extends string = string> {
	value: T;
}

export const readQueryParams = <T extends string>(
	params: URLSearchParams,
	options: readonly QuerySelectionOption<T>[],
	parameter = 'tab'
): T | undefined => {
	const fallback = options[0]?.value;
	const value = params.get(parameter);

	return value && options.some((option) => option.value === value) ? (value as T) : fallback;
};

export const normalizeQueryParams = <T extends string>(
	params: URLSearchParams,
	options: readonly QuerySelectionOption<T>[],
	parameter = 'tab'
): boolean => {
	const value = params.get(parameter);
	const fallback = options[0]?.value;

	if (value === null || fallback === undefined) return false;

	if (value === fallback || !options.some((option) => option.value === value)) {
		params.delete(parameter);
		return true;
	}

	return false;
};

export const setQueryParams = <T extends string>(
	params: URLSearchParams,
	value: T,
	fallback: T,
	parameter = 'tab'
): void => {
	if (value === fallback) params.delete(parameter);
	else params.set(parameter, value);
};
