<script lang="ts">
	import { goto } from '$app/navigation';
	import * as Select from '$lib/components/ui/select/index.js';
	import type { Country } from '$lib/types/directus-schema';
	import { researchFilterHref } from './filter-href';

	interface Props {
		countries: Country[];
		selectedId?: string | null;
	}

	let { countries, selectedId = null }: Props = $props();

	const ALL = 'all';

	let value = $derived(selectedId ?? ALL);

	let label = $derived(
		value === ALL
			? 'All countries'
			: (countries.find((c) => c.id === value)?.country ?? 'All countries')
	);

	function onValueChange(next: string) {
		const href =
			next === ALL ? researchFilterHref() : researchFilterHref(next, null);
		goto(href, { keepFocus: true, noScroll: true, invalidateAll: true });
	}
</script>

<Select.Root type="single" {value} onValueChange={onValueChange}>
	<Select.Trigger class="w-full min-w-[200px] bg-background">
		{label}
	</Select.Trigger>
	<Select.Content class="bg-background">
		<Select.Item value={ALL}>All countries</Select.Item>
		{#each countries as country (country.id)}
			<Select.Item value={country.id}>{country.country}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>
