<script lang="ts">
	interface Props {
		aspect?: string;
		card?: boolean;
	}

	let { aspect = '8/1', card = false }: Props = $props();
</script>

<div class="ghost" class:card style="--ratio: {aspect}"></div>

<style>
	.ghost {
		background-color: var(--field);
		animation: bounce 3s infinite alternate;
		/* TODO: make aspect ratio dynamic (via props?) */
		aspect-ratio: var(--ratio, 8/1);
		width: 100%;
		margin-bottom: 1rem;
	}

	.card {
		border-radius: var(--card-radius);
	}

	@keyframes bounce {
		0% {
			opacity: 1;
		}
		50% {
			opacity: 0.5;
		}
		1% {
			opacity: 1;
		}
	}
</style>
