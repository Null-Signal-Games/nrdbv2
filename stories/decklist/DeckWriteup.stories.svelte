<script module lang="ts">
	import { defineMeta } from '@storybook/addon-svelte-csf';
	import DeckWriteup from '$lib/components/decklist/DeckWriteup.svelte';

	const full = `
<h1>h1 heading</h1>
<p>p paragraph with <strong>strong</strong>, <em>em</em> and an <a href="https://example.com">a link</a> inline. This paragraph will wrap because it is so long. Lorem ipsum dolor sit amet, consectetur adipiscing elit.</p>
<h2>h2 heading</h2>
<p>p paragraph</p>
<h3>h3 heading</h3>
<p>p paragraph</p>
<h4>h4 heading</h4>
<p>p paragraph</p>
<h5>h5 heading</h5>
<p>p paragraph</p>
<h6>h6 heading</h6>
<p>p paragraph</p>
<hr>
<ul>
	<li>ul &gt; li item</li>
	<li>ul &gt; li item with a nested list
		<ol>
			<li>ol &gt; li item</li>
			<li>ol &gt; li item</li>
		</ol>
	</li>
	<li>ul &gt; li item</li>
</ul>
<blockquote>
	<p>blockquote &gt; p paragraph, long enough to wrap onto a second line inside the quote.</p>
</blockquote>
<p>p paragraph with inline <code>code</code></p>
<pre><code>pre &gt; code line 1
pre &gt; code line 2
pre &gt; code line 3</code></pre>
<p>p paragraph with a long URL that does not overflow: https://example.com/a/very/long/path/that/never/breaks/because/it/has/no/spaces/at/all</p>
`;

	const { Story } = defineMeta({
		title: 'Components/Decklist/Writeup',
		component: DeckWriteup,
		tags: ['autodocs'],
		render: template,
		argTypes: {
			html: { control: { type: 'text' } }
		},
		args: {
			html: full
		}
	});
</script>

{#snippet template(args: { html: string })}
	<div class="preview">
		<DeckWriteup html={args.html} />
	</div>
{/snippet}

<Story name="Every element" />

<style>
	.preview {
		max-inline-size: 40rem;
	}
</style>
