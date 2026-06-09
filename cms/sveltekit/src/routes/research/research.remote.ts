

import { query } from '$app/server';
import { z } from 'zod';
import { useDirectus } from '$lib/directus/directus';
import { authentication, readItems, readUsers, staticToken, withToken } from '@directus/sdk';
import { DIRECTUS_ADMIN_TOKEN } from '$env/static/private';
import { error } from '@sveltejs/kit';

const { getDirectus } = useDirectus();
let directus = getDirectus();
directus = directus.with(authentication());
directus = directus.with(staticToken(DIRECTUS_ADMIN_TOKEN));

const listFiltersSchema = z
	.object({
		countryId: z.string().uuid().optional(),
		authorId: z.string().uuid().optional()
	})
	.refine((f) => !(f.countryId && f.authorId), { message: 'Only one filter allowed' });

export const getCountries = query(async () => {
	const countries = await directus.request(
		withToken(
			DIRECTUS_ADMIN_TOKEN,
			readItems('countries', {
				fields: ['id', 'country', 'region'],
				sort: ['country']
			})
		)
	);
	return countries;
});

export const getResearchAuthors = query(async () => {
	const users = await directus.request(
		withToken(
			DIRECTUS_ADMIN_TOKEN,
			readUsers({
				filter: { research: { _some: { research_id: { _nnull: true } } } },
				fields: ['id', 'first_name', 'last_name', 'title'],
				sort: ['last_name', 'first_name']
			})
		)
	);
	return users;
});

export const getResearchList = query(listFiltersSchema.optional(), async (filters) => {
	const filter = filters?.countryId
		? { countries: { countries_id: { _eq: filters.countryId } } }
		: filters?.authorId
			? { authors: { directus_users_id: { _eq: filters.authorId } } }
			: {};

	return directus.request(
		withToken(
			DIRECTUS_ADMIN_TOKEN,
			readItems('research', {
				filter,
				fields: [
					'id',
					'slug',
					'title',
					'summary',
					'read_time',
					'publication_date',
					{ hero: ['id', 'headline', 'tagline', 'image'] }
				],
				sort: ['-publication_date', '-date_created']
			})
		)
	);
});

export const getResearch = query(z.string(), async (slug) => {
	const research = await directus.request(
		readItems('research', {
			filter: { slug: { _eq: slug } },
			fields: [
				'id',
				'slug',
				'date_created',
				'title',
				'summary',
				'read_time',
				'publication_date',
				{ hero: ['*'] },
				{ tags: [{ content_types_id: ['id', 'type'] }] },
				{
					authors: [
						{
							directus_users_id: [
								'id',
								'first_name',
								'last_name',
								'email',
								'avatar',
								'title',
								'description'
							]
						}
					]
				},
				{ countries: [{ countries_id: ['id', 'country', 'region', 'domain'] }] },
				{
					content: [
						'collection',
						'sort',
						'id',
						{
							item: {
								block_richtext: ['id', 'tagline', 'headline', 'content', 'alignment'],
								infograms: ['*'],
								block_quote: ['*']
							}
						}
					]
				}
			]
		})
	);
	if (research.length !== 1) {
		error(404, `Research not found: ${slug}`);
	}
	return research[0];
});
