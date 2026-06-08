import { fetchPropertyBySlug } from '$lib/directus/property-fetchers';
import { getDirectusAssetURL } from '$lib/directus/directus-utils';
import { formatPropertyAddress } from '$lib/utils/property';
import { PUBLIC_SITE_URL } from '$env/static/public';
import { DIRECTUS_SERVER_TOKEN } from '$env/static/private';
import type { PageServerLoad } from './$types';
import { error } from '@sveltejs/kit';

export const load = (async (event) => {
	const preview = event.url.searchParams.get('preview') === 'true';
	const token = preview ? DIRECTUS_SERVER_TOKEN : undefined;
	const slug = event.params.slug;
	const isDraft = preview;

	try {
		const { property, relatedProperties } = await fetchPropertyBySlug(slug, {
			draft: isDraft,
			token
		});

		if (!property) {
			error(404, { message: 'Property not found' });
		}

		const ogImage = property.featured_image ? getDirectusAssetURL(property.featured_image) : null;
		const address = formatPropertyAddress(property);

		return {
			property,
			relatedProperties,
			title: property.title,
			description: address,
			openGraph: {
				title: property.title,
				description: address,
				url: `${PUBLIC_SITE_URL}/properties/${slug}`,
				type: 'website',
				images: ogImage ? [{ url: ogImage }] : undefined
			}
		};
	} catch (err) {
		console.error('Error loading property:', err);
		throw err;
	}
}) satisfies PageServerLoad;
