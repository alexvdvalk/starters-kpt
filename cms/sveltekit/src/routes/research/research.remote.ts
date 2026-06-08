

import { query } from '$app/server';
import { z } from 'zod';
import { useDirectus } from '$lib/directus/directus';
import { authentication, readItems, staticToken, withToken } from '@directus/sdk';
import { DIRECTUS_ADMIN_TOKEN } from '$env/static/private';
import { error } from '@sveltejs/kit';

const { getDirectus } = useDirectus();
let directus = getDirectus();
directus = directus.with(authentication())
directus = directus.with(staticToken(DIRECTUS_ADMIN_TOKEN))


export const getResearchList = query(async () => {
    try {

        const research = await directus.request(withToken(DIRECTUS_ADMIN_TOKEN, readItems('research')));
        console.log(research);
        return research;
    } catch (error) {
        console.error(error);
        return null;
    }
});


export const getResearch = query(z.string(), async (slug) => {
    const research = await directus.request(readItems('research',
        {
            filter: { slug: { _eq: slug } },
            fields: [
                'id',
                'slug',
                'date_created',
                'title',
                'read_time',
                'publication_date',
                { hero: ['*'] },
                {
                    authors: [{
                        directus_users_id: [
                            'id',
                            'first_name',
                            'last_name',
                            'email',
                            'avatar',
                            'title',
                            'description'
                        ]
                    }]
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
        }));
    if (research.length !== 1) {
        error(404, `Research not found: ${slug}`);
    }
    return research[0];
});