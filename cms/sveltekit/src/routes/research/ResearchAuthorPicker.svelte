<script lang="ts">
	import { goto } from '$app/navigation';
	import * as Select from '$lib/components/ui/select/index.js';
	import type { DirectusUser } from '$lib/types/directus-schema';
	import { researchFilterHref } from './filter-href';

	interface Props {
		authors: DirectusUser[];
		selectedId?: string | null;
	}

	let { authors, selectedId = null }: Props = $props();

	const ALL = 'all';

	let value = $derived(selectedId ?? ALL);

	function authorLabel(author: DirectusUser) {
		return [author.first_name, author.last_name].filter(Boolean).join(' ');
	}

	const selectedAuthor = $derived(authors.find((a) => a.id === value));

	let label = $derived(
		value === ALL ? 'All authors' : selectedAuthor ? authorLabel(selectedAuthor) : 'All authors'
	);

	function onValueChange(next: string) {
		const href =
			next === ALL ? researchFilterHref() : researchFilterHref(null, next);
		goto(href, { keepFocus: true, noScroll: true, invalidateAll: true });
	}
</script>

<Select.Root type="single" {value} onValueChange={onValueChange}>
	<Select.Trigger class="w-full min-w-[200px] bg-background">
		{label}
	</Select.Trigger>
	<Select.Content class="bg-background">
		<Select.Item value={ALL}>All authors</Select.Item>
		{#each authors as author (author.id)}
			<Select.Item value={author.id}>{authorLabel(author)}</Select.Item>
		{/each}
	</Select.Content>
</Select.Root>
