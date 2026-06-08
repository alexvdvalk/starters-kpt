import { aggregate, readItems, withToken } from '@directus/sdk';
import { useDirectus } from './directus';
import type { Property } from '$lib/types/properties';

const propertiesCollection = 'properties' as 'posts';

const propertyListFields = [
	'id',
	'title',
	'slug',
	'price',
	'bedrooms',
	'bathrooms',
	'square_feet',
	'listing_type',
	'city',
	'postal_code',
	'featured_image',
	{ property_type: ['id', 'name'] },
	{ branch: ['id', 'name', 'city'] }
];

const propertyDetailFields = [
	'id',
	'title',
	'slug',
	'status',
	'price',
	'bedrooms',
	'bathrooms',
	'square_feet',
	'listing_type',
	'address_line_1',
	'address_line_2',
	'city',
	'state',
	'postal_code',
	'country',
	'description',
	'featured_image',
	'date_available',
	'coordinates',
	{ property_type: ['id', 'name'] },
	{
		branch: ['id', 'name', 'city', 'phone', 'email', 'address_line_1', 'postal_code']
	},
	{
		agent: ['id', 'first_name', 'last_name', 'email', 'avatar', 'title']
	},
	{
		gallery: ['id', 'sort', { directus_files_id: ['id', 'title', 'width', 'height'] }]
	}
];

interface PropertyQueryOptions {
	draft?: boolean;
	token?: string;
	listingType?: string;
}

function publishedFilter(options?: PropertyQueryOptions) {
	if (options?.token || options?.draft) {
		return options?.listingType ? { listing_type: { _eq: options.listingType } } : {};
	}

	return {
		status: { _eq: 'published' },
		...(options?.listingType ? { listing_type: { _eq: options.listingType } } : {})
	};
}

export async function fetchProperties(
	limit: number,
	page: number,
	options?: PropertyQueryOptions
): Promise<Property[]> {
	const { getDirectus } = useDirectus();
	const directus = getDirectus();
	const { token } = options || {};

	try {
		return (await directus.request(
			withToken(
				token as string,
				readItems(propertiesCollection, {
					limit,
					page,
					sort: ['sort', '-date_created'],
					fields: propertyListFields,
					filter: publishedFilter(options)
				} as never)
			)
		)) as Property[];
	} catch (error) {
		console.error('Error fetching properties:', error);
		throw new Error('Failed to fetch properties');
	}
}

export async function fetchTotalPropertyCount(options?: PropertyQueryOptions): Promise<number> {
	const { getDirectus } = useDirectus();
	const directus = getDirectus();

	try {
		const response = await directus.request(
			aggregate(propertiesCollection, {
				aggregate: { count: '*' },
				filter: publishedFilter(options)
			} as never)
		);

		return Number(response[0]?.count) || 0;
	} catch (error) {
		console.error('Error fetching property count:', error);
		throw new Error('Failed to fetch property count');
	}
}

export async function fetchPropertyBySlug(
	slug: string,
	options?: PropertyQueryOptions
): Promise<{ property: Property | null; relatedProperties: Property[] }> {
	const { getDirectus } = useDirectus();
	const directus = getDirectus();
	const { draft, token } = options || {};

	const filter =
		token || draft
			? { slug: { _eq: slug } }
			: { slug: { _eq: slug }, status: { _eq: 'published' } };

	try {
		const properties = (await directus.request(
			withToken(
				token as string,
				readItems(propertiesCollection, {
					filter,
					limit: 1,
					fields: propertyDetailFields
				} as never)
			)
		)) as Property[];

		const property = properties[0] ?? null;

		if (!property) {
			return { property: null, relatedProperties: [] };
		}

		const relatedFilter = {
			status: { _eq: 'published' },
			id: { _neq: property.id },
			...(property.city ? { city: { _eq: property.city } } : {})
		};

		const relatedProperties = (await directus.request(
			withToken(
				token as string,
				readItems(propertiesCollection, {
					filter: relatedFilter,
					limit: 3,
					fields: propertyListFields,
					sort: ['sort', '-date_created']
				} as never)
			)
		)) as Property[];

		return { property, relatedProperties };
	} catch (error) {
		console.error('Error fetching property by slug:', error);
		throw new Error('Failed to fetch property');
	}
}
