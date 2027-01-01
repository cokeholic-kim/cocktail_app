import type { Page } from '@playwright/test';

const IMAGE = '/assets/questionMark.png';

export const ginTonic = {
    cocktailName: '진토닉',
    proof: 12,
    glass: 'HIGHBALL',
    method: 'BUILD',
    garnish: '라임 조각',
    description: '진과 토닉워터로 만드는 칵테일',
    imagePath: IMAGE,
    status: 'ADMIN_REGISTERED',
    ingredients: [
        { ingredientName: '진', volume: 45, unit: 'mL', imagePath: IMAGE },
        { ingredientName: '토닉워터', volume: 120, unit: 'mL', imagePath: IMAGE },
    ],
};

export const SPECIAL_NAME = '럼 & 콜라 1/2 + 100%';

const songhwaTonic = {
    ...ginTonic,
    cocktailName: '송화 토닉',
    ingredients: [{ ...ginTonic.ingredients[0], ingredientName: '송화백일주' }, ginTonic.ingredients[1]],
};

const cocktails = [ginTonic, songhwaTonic, { ...ginTonic, cocktailName: SPECIAL_NAME, description: null }];

const ingredients = [
    {
        ingredientName: '진',
        enName: 'Gin',
        category: 'AlchoholStrong',
        imagePath: IMAGE,
        usedCocktail: [{ cocktailName: '진토닉', imagePath: IMAGE }],
    },
    { ingredientName: '토닉워터', enName: 'Tonic Water', category: 'Etc', imagePath: IMAGE, usedCocktail: [] },
];

const liquors = [
    {
        ingredientName: '송화백일주',
        enName: 'Songhwa Baegilju',
        kind: '증류주',
        area: '전라',
        region: '전북 완주',
        proof: 38,
        base: '찹쌀, 솔잎',
        story: '모악산에서 이어 온 술입니다.',
        imagePath: IMAGE,
        drinkId: 1,
        substitutes: [{ ingredientName: '진', note: '솔잎 향이 닮았어요' }],
    },
    {
        ingredientName: '청명주',
        enName: 'Cheongmyeongju',
        kind: '약주',
        area: '충청',
        region: '충북 충주',
        proof: 18,
        base: '찹쌀',
        story: '청명에 마시던 술입니다.',
        imagePath: IMAGE,
        drinkId: null,
        substitutes: [],
    },
];

/** code는 오류 번호(resultCode). 없으면 status와 같음 */
type Reply = { status: number; body: unknown; code?: number };
export type ApiHandler = (request: { name: string | null; params: URLSearchParams; json: () => unknown }) => Reply;

const ok = (body: unknown): Reply => ({ status: 200, body });
const missing: Reply = { status: 400, body: null };

const defaultHandlers: Record<string, ApiHandler> = {
    '/banner/getAllBanner': () => ok([{ imagePath: IMAGE, title: '칵테일 둘러보기', src: '/cocktails', order: 1 }]),
    '/cocktail/getAll': () => ok(cocktails),
    '/cocktail/getDetail': ({ name }) => {
        const found = cocktails.find((cocktail) => cocktail.cocktailName === name);
        return found ? ok(found) : missing;
    },
    '/tasting/getSummary': () => ok({ summary: null }),
    '/tasting/getMine': () => ok({ tasting: null }),
    '/story/getAll': () => ok([]),
    '/story/getByDrink': () => ok([]),
    '/monthly/get': () => ok({ month: '2027-01', current: null, next: null, past: [] }),
    '/note/getAll': () => ok({ notes: [], hasMore: false }),
    '/cocktail/glass': () => ok(['HIGHBALL', 'MARTINI']),
    '/cocktail/method': () => ok(['BUILD', 'SHAKE']),
    '/liquor/getAll': () => ok(liquors),
    '/ingredient/getAll': () => ok(ingredients),
    '/ingredient/getDetail': ({ name }) => {
        const found = ingredients.find((ingredient) => ingredient.ingredientName === name);
        return found ? ok(found) : missing;
    },
    '/ingredient/getFitCocktailList': ({ json }) => {
        const { myIngredient } = json() as { myIngredient: string[] };
        return ok([
            {
                cocktailName: '진토닉',
                imagePath: IMAGE,
                includeIngredients: myIngredient,
                excludeIngredient: ['토닉워터'],
            },
        ]);
    },
};

/** /back API를 정해 둔 응답으로 대신합니다. 목록에 없는 주소는 404로 응답합니다. */
export async function mockApi(page: Page, overrides: Record<string, ApiHandler> = {}) {
    const handlers = { ...defaultHandlers, ...overrides };

    await page.route(
        (url) => url.pathname.startsWith('/back/'),
        async (route) => {
            const url = new URL(route.request().url());
            const handler = handlers[url.pathname.slice('/back'.length)];
            const reply = handler
                ? handler({ name: url.searchParams.get('name'), params: url.searchParams, json: () => route.request().postDataJSON() })
                : { status: 404, body: null };

            await route.fulfill({
                status: reply.status,
                contentType: 'application/json; charset=utf-8',
                body: JSON.stringify({
                    result: { resultCode: reply.code ?? reply.status, resultMessage: '', resultDescription: '' },
                    body: reply.body,
                }),
            });
        },
    );
}
