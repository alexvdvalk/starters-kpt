<script lang="ts">
	import setAttr from '$lib/directus/visualEditing';
	import type { BlockQuote } from '$lib/types/directus-schema';

	interface Props {
		data: BlockQuote;
	}

	let { data }: Props = $props();
</script>

<figure class="relative border-l-2 border-[#2D2E32] py-2 pl-8">
	<span
		class="pointer-events-none absolute left-8 top-0 font-serif text-[5rem] leading-none text-[#FDF2A7]"
		aria-hidden="true"
	>&ldquo;</span>

	{#if data.quote}
		<blockquote
			class="relative z-10 font-serif text-[clamp(1.25rem,2.5vw,1.75rem)] font-semibold leading-snug text-[#2D2E32]"
			data-directus={setAttr({
				collection: 'block_quote',
				item: data.id,
				fields: 'quote',
				mode: 'drawer'
			})}
		>
			{data.quote}
		</blockquote>
	{/if}

	{#if data.author}
		<figcaption
			class="relative z-10 mt-4 text-sm text-[#8E9196]"
			data-directus={setAttr({
				collection: 'block_quote',
				item: data.id,
				fields: 'author',
				mode: 'popover'
			})}
		>
			&mdash; {data.author}
		</figcaption>
	{/if}
</figure>
