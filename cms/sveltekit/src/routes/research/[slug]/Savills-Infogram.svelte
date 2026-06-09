<script lang="ts">
	import setAttr from '$lib/directus/visualEditing';
	import type { Infogram } from '$lib/types/directus-schema';

	interface Props {
		data: Infogram;
	}

	let { data }: Props = $props();
</script>

{#if data.embedCode}
	<div
		class="savills-infogram w-full overflow-hidden"
		data-directus={setAttr({
			collection: 'infograms',
			item: data.projectId,
			fields: 'embedCode',
			mode: 'drawer'
		})}
	>
		{@html data.embedCode}
	</div>
{/if}

<style>
	.savills-infogram :global(.infogram-embed) {
		width: 100%;
	}
</style>
