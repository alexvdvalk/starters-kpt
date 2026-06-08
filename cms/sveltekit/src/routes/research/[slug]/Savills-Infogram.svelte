<script lang="ts">
	import type { Infogram } from '$lib/types/directus-schema';

	interface Props {
		data: Infogram;
	}

	let { data }: Props = $props();
</script>

{#if data.embedCode}
	<div class="savills-infogram w-full overflow-hidden">
		{@html data.embedCode}
	</div>
{/if}

<style>
	.savills-infogram :global(.infogram-embed) {
		width: 100%;
	}
</style>
