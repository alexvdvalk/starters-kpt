import type { RequestHandler } from './$types';
import { faker } from '@faker-js/faker';

const sources = [
    "instagram",
    "tiktok",
    "youtube",
    "facebook",
    "twitter",
    "linkedin",
    "pinterest",
    "reddit",
    "snapchat",
]

export const GET: RequestHandler = async () => {

    let randomSource = sources[Math.floor(Math.random() * sources.length)];


    const toReturn = {
        imageurl: "https://picsum.photos/200/300",
        posted_by: faker.internet.username(),
        posted_at: faker.date.recent(),
        caption: faker.lorem.sentence(),
        source: randomSource,
        url: `https://${randomSource}.com/post/${faker.string.uuid()}`
    }

    return new Response(JSON.stringify(toReturn));
};