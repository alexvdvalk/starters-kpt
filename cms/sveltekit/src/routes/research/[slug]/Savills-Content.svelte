<script lang="ts">
	import type {
		BlockQuote,
		BlockRichtext,
		Infogram,
		ResearchContent
	} from '$lib/types/directus-schema';
	import SavillsInfogram from './Savills-Infogram.svelte';
	import SavillsQuote from './Savills-Quote.svelte';
	import SavillsRichText from './Savills-RichText.svelte';

	interface Props {
		block: ResearchContent;
	}

	let { block }: Props = $props();
</script>

{#if block.collection === 'block_richtext' && typeof block.item === 'object' && block.item}
	<SavillsRichText data={block.item as BlockRichtext} />
{:else if block.collection === 'block_quote' && typeof block.item === 'object' && block.item}
	<SavillsQuote data={block.item as BlockQuote} />
{:else if block.collection === 'infograms' && typeof block.item === 'object' && block.item}
	<SavillsInfogram data={block.item as Infogram} />
{/if}
