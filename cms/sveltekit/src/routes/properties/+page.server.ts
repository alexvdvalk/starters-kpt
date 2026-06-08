import {
	fetchProperties,
	fetchTotalPropertyCount
} from '$lib/directus/property-fetchers';
import { PUBLIC_SITE_URL } from '$env/static/public';
import type { PageServerLoad } from './$types';

const PER_PAGE = 12;

export const load = (async ({ url }) => {
	const page = Math.max(1, Number(url.searchParams.get('page') ?? '1'));
	const listingType = url.searchParams.get('type') ?? undefined;
	const options = listingType ? { listingType } : undefined;

	const [properties, totalCount] = await Promise.all([
		fetchProperties(PER_PAGE, page, options),
		fetchTotalPropertyCount(options)
	]);

	const totalPages = Math.ceil(totalCount / PER_PAGE);

	return {
		properties,
		totalCount,
		totalPages,
		currentPage: page,
		perPage: PER_PAGE,
		listingType,
		title: 'Properties',
		description: 'Browse our latest property listings for sale and rent.',
		openGraph: {
			title: 'Properties',
			description: 'Browse our latest property listings for sale and rent.',
			url: `${PUBLIC_SITE_URL}/properties`,
			type: 'website'
		}
	};
}) satisfies PageServerLoad;
