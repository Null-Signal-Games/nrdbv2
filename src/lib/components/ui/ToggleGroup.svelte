<script lang="ts" module>
	export interface ToggleOption<T extends string = string> {
		value: T;
		label: string;
		color?: string;
	}
</script>

<script lang="ts" generics="T extends string">
	import { type Snippet } from 'svelte';

	interface BaseProps {
		options: ToggleOption<T>[];
		label: string;
		size?: 'sm' | 'md';
		variant?: 'outline' | 'plain';
		icon_only?: boolean;
		option?: Snippet<[ToggleOption<T>]>;
		/** Render as an accessible tablist, instead of toggle buttons */
		as_tabs?: boolean;
		id_prefix?: string;
	}

	interface SingleProps extends BaseProps {
		multiple?: false;
		selected: T | null;
		onselect: (value: T) => void;
	}

	interface MultipleProps extends BaseProps {
		multiple: true;
		selection: T[];
		ontoggle: (values: T[], value: T) => void;
	}

	type Props = SingleProps | MultipleProps;

	let props: Props = $props();

	let {
		options,
		label,
		size = 'md',
		variant = 'outline',
		icon_only = false,
		option,
		as_tabs = false,
		id_prefix
	} = $derived(props);

	let group_element: HTMLDivElement | undefined = $state();

	const is_on = (value: T): boolean =>
		props.multiple ? props.selection.includes(value) : props.selected === value;

	const activate = (value: T) => {
		if (!props.multiple) {
			props.onselect(value);
			return;
		}

		const next = props.selection.includes(value)
			? props.selection.filter((entry) => entry !== value)
			: [...props.selection, value];

		props.ontoggle(next, value);
	};

	const roving = $derived(as_tabs || !props.multiple);

	const tab_stop = $derived(
		options.find(({ value }) => is_on(value))?.value ?? options[0]?.value
	);

	const on_keydown = (event: KeyboardEvent, value: T) => {
		const values = options.map((entry) => entry.value);
		const index = values.indexOf(value);

		if (as_tabs && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) return;

		let next: number;
		switch (event.key) {
			case 'ArrowRight':
			case 'ArrowDown':
				next = (index + 1) % values.length;
				break;
			case 'ArrowLeft':
			case 'ArrowUp':
				next = (index - 1 + values.length) % values.length;
				break;
			default:
				return;
		}

		event.preventDefault();
		if (as_tabs) activate(values[next]);
		group_element?.querySelectorAll<HTMLButtonElement>('.toggle')[next]?.focus();
	};
</script>

<div
	class="toggle-group"
	role={as_tabs ? 'tablist' : props.multiple ? 'group' : 'radiogroup'}
	aria-label={label}
	bind:this={group_element}
>
	{#each options as { value, label, color } (value)}
		<button
			type="button"
			class="toggle"
			class:toggle--on={is_on(value)}
			class:toggle--sm={size === 'sm'}
			class:toggle--plain={variant === 'plain'}
			class:toggle--icon={icon_only}
			style={color ? `--color: ${color}` : undefined}
			role={as_tabs ? 'tab' : props.multiple ? undefined : 'radio'}
			id={as_tabs && id_prefix ? `${id_prefix}-tab-${value}` : undefined}
			aria-pressed={roving ? undefined : is_on(value)}
			aria-checked={roving && !as_tabs ? is_on(value) : undefined}
			aria-selected={as_tabs ? is_on(value) : undefined}
			aria-controls={as_tabs && id_prefix ? `${id_prefix}-panel-${value}` : undefined}
			tabindex={roving ? (value === tab_stop ? 0 : -1) : undefined}
			title={icon_only ? label : undefined}
			aria-label={icon_only ? label : undefined}
			onclick={() => activate(value)}
			onkeydown={roving ? (event) => on_keydown(event, value) : undefined}
			data-id={`toggle-${value}`}
		>
			{#if option}
				{@render option({ value, label, color })}
			{:else}
				{label}
			{/if}
		</button>
	{/each}
</div>

<style>
	.toggle-group {
		display: inline-flex;
	}

	.toggle {
		display: inline-flex;
		align-items: center;
		justify-content: center;
		gap: var(--space-2);
		box-sizing: border-box;
		min-height: 2.25rem;
		padding: 0.375rem 1rem;
		font-family: inherit;
		font-size: var(--font-size-sm);
		font-weight: var(--font-weight-medium);
		line-height: var(--leading-tight);
		color: var(--text-muted);
		background: transparent;
		border: 1px solid var(--border);
		cursor: pointer;
		transition:
			background-color 120ms ease,
			border-color 120ms ease,
			color 120ms ease;

		&:hover {
			color: var(--text);
		}

		&:focus-visible {
			outline: 2px solid var(--text);
			outline-offset: 2px;
		}

		&.toggle--sm {
			min-height: 2rem;
			padding: 0.25rem 0.75rem;
		}

		&.toggle--on {
			color: var(--text);
			background: color-mix(in srgb, var(--color, var(--text)) 15%, transparent);
		}

		&.toggle--icon {
			padding: 0.375rem 0.5rem;
			color: var(--color, var(--text-muted));
		}

		&.toggle--plain {
			min-width: 1.75rem;
			min-height: 1.625rem;
			padding: 0 0.25rem;
			border: 0;

			&:hover {
				color: var(--text);
				background: var(--field);
			}

			&.toggle--on {
				color: var(--foreground);
				background: var(--text);
				font-weight: var(--font-weight-bold);
			}
		}
	}

	@media (prefers-reduced-motion) {
		.toggle {
			transition: none;
		}
	}

	.toggle-group .toggle + .toggle {
		border-left: none;
	}
</style>
