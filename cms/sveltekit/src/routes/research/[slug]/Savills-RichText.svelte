<script lang="ts">
	import setAttr from '$lib/directus/visualEditing';
	import type { BlockRichtext } from '$lib/types/directus-schema';

	interface Props {
		data: BlockRichtext;
	}

	let { data }: Props = $props();
</script>

<article class="savills-richtext text-left">
	{#if data.headline}
		<h2
			class="mb-6 font-serif text-2xl font-semibold leading-snug text-[#2D2E32]"
			data-directus={setAttr({
				collection: 'block_richtext',
				item: data.id,
				fields: 'headline',
				mode: 'popover'
			})}
		>
			{data.headline}
		</h2>
	{/if}

	{#if data.content}
		<div
			class="savills-prose space-y-6 text-base leading-relaxed text-[#42566E]"
			data-directus={setAttr({
				collection: 'block_richtext',
				item: data.id,
				fields: 'content',
				mode: 'drawer'
			})}
		>
			{@html data.content}
		</div>
	{/if}
</article>

<style>
	.savills-prose :global(p) {
		margin: 0;
	}

	.savills-prose :global(p + p) {
		margin-top: 1.5rem;
	}
</style>
