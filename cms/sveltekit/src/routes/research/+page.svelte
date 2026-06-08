<script lang="ts">
	import DevJSON from '$lib/components/DevJSON.svelte';
	import type { PageProps } from './$types';
	import { getResearchList } from './research.remote';

	let { data }: PageProps = $props();

	const researchList = $derived(await getResearchList());
</script>

<ul>
	{#each researchList as research (research.id)}
		<li>
			<a href={`/research/${research.slug}`}>{research.slug}</a>
		</li>
	{/each}
</ul>

<DevJSON>
	{JSON.stringify(researchList, null, 2)}
</DevJSON>
