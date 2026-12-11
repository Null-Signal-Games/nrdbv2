import { page, userEvent } from 'vitest/browser';
import { render } from 'vitest-browser-svelte';
import { createRawSnippet } from 'svelte';
import { afterEach, describe, expect, it, vi } from 'vitest';
import ButtonState from './ButtonState.svelte';

const label = createRawSnippet(() => ({ render: () => '<span>Save</span>' }));
const feedback = createRawSnippet(() => ({ render: () => '<span>Saved</span>' }));

const deferred = () => {
	let resolve!: () => void;
	let reject!: (error: Error) => void;
	const promise = new Promise<void>((res, rej) => {
		resolve = res;
		reject = rej;
	});
	return { promise, resolve, reject };
};

const button = () => page.getByRole('button');

describe('ButtonState', () => {
	afterEach(() => {
		vi.restoreAllMocks();
	});

	it('renders its children in the idle state', async () => {
		await render(ButtonState, { children: label, feedback });

		await expect.element(button()).toHaveAttribute('data-state', 'idle');
		await expect.element(button()).toHaveTextContent('Save');
		await expect.element(button()).toBeEnabled();
		await expect.element(button()).toHaveAttribute('aria-busy', 'false');
	});

	it('shows feedback after a sync action, then reverts after `duration`', async () => {
		const onclick = vi.fn();
		await render(ButtonState, { children: label, feedback, onclick, duration: 200 });

		await userEvent.click(button());

		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(button()).toHaveAttribute('data-state', 'feedback');
		await expect.element(button()).toHaveAttribute('data-state', 'idle');
	});

	it('ignores clicks while its feedback is showing', async () => {
		const onclick = vi.fn();
		await render(ButtonState, { children: label, feedback, onclick, duration: 1000 });

		await userEvent.click(button());
		await expect.element(button()).toHaveAttribute('data-state', 'feedback');

		const element = button().element() as HTMLButtonElement;
		element.click();
		element.click();
		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(button()).toHaveAttribute('data-state', 'feedback');

		// Clickable again once the feedback reverts
		await expect.element(button(), { timeout: 3000 }).toHaveAttribute('data-state', 'idle');
		await userEvent.click(button());
		expect(onclick).toHaveBeenCalledTimes(2);
	});

	it('stays idle after a sync action when no feedback snippet is given', async () => {
		const onclick = vi.fn();
		await render(ButtonState, { children: label, onclick });

		await userEvent.click(button());

		expect(onclick).toHaveBeenCalledOnce();
		await expect.element(button()).toHaveAttribute('data-state', 'idle');
	});

	it('shows a disabled loading state while a slow promise is pending, then feedback', async () => {
		const action = deferred();
		await render(ButtonState, {
			children: label,
			feedback,
			onclick: () => action.promise,
			duration: 200
		});

		await userEvent.click(button());

		await expect.element(button()).toHaveAttribute('data-state', 'loading');
		await expect.element(button()).toHaveAttribute('aria-disabled', 'true');
		await expect.element(button()).toHaveAttribute('aria-busy', 'true');

		action.resolve();

		await expect.element(button()).toHaveAttribute('data-state', 'feedback');
		await expect.element(button()).not.toHaveAttribute('aria-disabled');
		await expect.element(button()).toHaveAttribute('data-state', 'idle');
	});

	it('skips the spinner for a promise that settles quickly', async () => {
		await render(ButtonState, {
			children: label,
			feedback,
			onclick: () => Promise.resolve()
		});

		await userEvent.click(button());

		await expect.element(button()).toHaveAttribute('data-state', 'feedback');
		await expect.element(button()).toBeEnabled();
	});

	it('returns to idle without feedback when the promise rejects', async () => {
		const console_error = vi.spyOn(console, 'error').mockImplementation(() => {});
		const action = deferred();
		await render(ButtonState, {
			children: label,
			feedback,
			onclick: () => action.promise
		});

		await userEvent.click(button());
		await expect.element(button()).toHaveAttribute('data-state', 'loading');

		action.reject(new Error('Request failed'));

		await expect.element(button()).toHaveAttribute('data-state', 'idle');
		await expect.element(button()).not.toHaveAttribute('aria-disabled');
		expect(console_error).toHaveBeenCalledOnce();
	});

	it('shows the loading state from the `pending` prop and ignores clicks', async () => {
		const onclick = vi.fn();
		await render(ButtonState, { children: label, feedback, onclick, pending: true });

		await expect.element(button()).toHaveAttribute('data-state', 'loading');
		await expect.element(button()).toHaveAttribute('aria-disabled', 'true');
		await expect.element(button()).toHaveAttribute('aria-busy', 'true');

		// Playwright treats aria-disabled as non-clickable, force instead
		await userEvent.click(button(), { force: true });
		expect(onclick).not.toHaveBeenCalled();
	});

	it('keeps keyboard focus on the button while loading', async () => {
		const action = deferred();
		const onclick = vi.fn(() => action.promise);
		await render(ButtonState, { children: label, feedback, onclick });

		button().element().focus();
		await userEvent.keyboard('{Enter}');

		await expect.element(button()).toHaveAttribute('data-state', 'loading');
		// aria-disabled, not the disabled attribute, so the button keeps focus
		await expect.element(button()).not.toHaveAttribute('disabled');
		await expect.element(button()).toHaveFocus();
		await userEvent.keyboard('{Enter}');
		expect(onclick).toHaveBeenCalledOnce();

		action.resolve();
		await expect.element(button()).toHaveAttribute('data-state', 'feedback');
		await expect.element(button()).toHaveFocus();
	});

	it('runs the action once when clicked twice before the spinner appears', async () => {
		const action = deferred();
		const onclick = vi.fn(() => action.promise);
		await render(ButtonState, { children: label, onclick });

		await userEvent.dblClick(button());

		expect(onclick).toHaveBeenCalledOnce();
		action.resolve();
		await expect.element(button()).toHaveAttribute('data-state', 'idle');
	});

	it('does not resubmit its form while pending', async () => {
		const onsubmit = vi.fn((event: SubmitEvent) => event.preventDefault());
		const form = document.createElement('form');
		form.addEventListener('submit', onsubmit);
		document.body.append(form);

		const { rerender } = await render(ButtonState, {
			target: form,
			props: { children: label, type: 'submit', pending: true }
		});
		await userEvent.click(button(), { force: true });
		expect(onsubmit).not.toHaveBeenCalled();

		// Control: once the request settles, the same click does submit
		await rerender({ pending: false });
		await userEvent.click(button());
		expect(onsubmit).toHaveBeenCalledOnce();

		form.remove();
	});

	it('does not run the action when disabled', async () => {
		const onclick = vi.fn();
		await render(ButtonState, { children: label, feedback, onclick, disabled: true });

		await expect.element(button()).toBeDisabled();
		await userEvent.click(button(), { force: true });

		expect(onclick).not.toHaveBeenCalled();
		await expect.element(button()).toHaveAttribute('data-state', 'idle');
	});
});
