<script lang="ts">
	import DirectusImage from '../shared/DirectusImage.svelte';
	import setAttr from '$lib/directus/visualEditing';
	import type { BlockButton } from '$lib/types/directus-schema';

	interface HeroButton {
		id: string;
		label?: string | null;
		url?: string | null;
		type?: BlockButton['type'];
		page?: { permalink?: string | null };
		post?: { slug?: string | null };
	}

	interface Props {
		data: {
			id: string;
			headline?: string | null;
			tagline?: string | null;
			description?: string | null;
			image?: string | null;
			button_group?: {
				id: string;
				buttons: HeroButton[];
			};
		};
	}

	let { data }: Props = $props();

	const { headline, image, button_group, id } = $derived(data);
	const buttons = $derived(button_group?.buttons ?? []);

	function getButtonHref(button: HeroButton): string | undefined {
		if (button.type === 'page' && button.page?.permalink) return button.page.permalink;
		if (button.type === 'post' && button.post?.slug) return `/blog/${button.post.slug}`;
		return button.url ?? undefined;
	}
</script>

<svelte:head>
	<link
		href="https://fonts.googleapis.com/css2?family=Kaushan+Script&display=swap"
		rel="stylesheet"
	/>
</svelte:head>

<section class="relative min-h-[min(85vh,720px)] w-full overflow-hidden">
	{#if image}
		<div
			class="absolute inset-0"
			data-directus={setAttr({
				collection: 'block_hero',
				item: id,
				fields: ['image', 'layout'],
				mode: 'modal'
			})}
		>
			<DirectusImage
				uuid={image}
				alt={headline || 'Hero image'}
				class="object-cover"
				fill
				sizes="100vw"
				loading="eager"
			/>
			<div class="absolute inset-0 bg-amber-950/25 mix-blend-multiply"></div>
			<div
				class="absolute inset-0 bg-gradient-to-b from-amber-900/10 via-transparent to-black/50"
			></div>
		</div>
	{/if}

	<div class="absolute inset-x-0 bottom-0">
		<svg
			class="block h-12 w-full md:h-16"
			viewBox="0 0 1440 64"
			preserveAspectRatio="none"
			aria-hidden="true"
		>
			<path
				fill="rgb(30 30 30 / 0.92)"
				d="M0,48 C360,64 540,8 720,32 C900,56 1080,40 1440,16 L1440,64 L0,64 Z"
			/>
		</svg>

		<div class="bg-[rgb(30_30_30/0.92)] px-6 pb-10 pt-2 md:px-12 lg:px-16 lg:pb-12">
			<div class="mx-auto max-w-7xl">
				{#if headline}
					<h1
						class="font-['Kaushan_Script',cursive] text-4xl uppercase leading-none tracking-wide text-white md:text-5xl lg:text-6xl"
						data-directus={setAttr({
							collection: 'block_hero',
							item: id,
							fields: 'headline',
							mode: 'popover'
						})}
					>
						{headline}
					</h1>
				{/if}

				{#if buttons.length > 0 && button_group}
					<nav
						class="mt-5 flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-white md:mt-6 md:gap-x-6 md:text-base"
						data-directus={setAttr({
							collection: 'block_button_group',
							item: button_group.id,
							fields: 'buttons',
							mode: 'modal'
						})}
					>
						{#each buttons as button (button.id)}
							{@const href = getButtonHref(button)}
							{#if href && button.label}
								<a
									{href}
									class="text-white underline decoration-white/90 underline-offset-4 transition-opacity hover:text-white hover:opacity-80"
								>
									{button.label}
								</a>
							{:else if button.label}
								<span class="underline decoration-white/90 underline-offset-4">
									{button.label}
								</span>
							{/if}
						{/each}
					</nav>
				{/if}
			</div>
		</div>
	</div>
</section>
