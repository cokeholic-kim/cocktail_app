import { expect, test, type Page } from '@playwright/test';
import { ginTonic, mockApi, type ApiHandler } from './mockApi';

type Json = Record<string, unknown>;

const PNG = Buffer.from(
    'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==',
    'base64',
);

const baseRecipe = {
    ...ginTonic,
    id: 1,
    cocktailName: '유자 하이볼',
    nickName: '술꾼',
    proof: 9,
    description: '얼음을 채워요.\n모두 부어요.',
    ingredients: [
        { ...ginTonic.ingredients[0], proof: null, isRegistered: true },
        { ingredientName: '집에서 만든 유자청', volume: 2, unit: 'TS', imagePath: ginTonic.imagePath, proof: null, isRegistered: false },
    ],
    base: { recipeId: null, cocktailName: '진토닉', nickName: null },
    hasLiquor: false,
    likeCount: 3,
    favoriteCount: 1,
    madeCount: 0,
    commentCount: 0,
    isPublic: true,
    isHidden: false,
    isMine: false,
    isLiked: false,
    isFavorite: false,
    createdAt: 1_798_700_000,
};

/** 서버처럼 레시피와 댓글을 기억하는 가짜 API */
function communityApi(start: { isLogin?: boolean; role?: string; recipes?: Json[]; hasNewReaction?: boolean; news?: Json[] } = {}) {
    const state = {
        recipes: (start.recipes ?? [baseRecipe]).map((recipe): Json => ({ ...recipe })),
        comments: [] as Json[],
        saved: [] as Json[],
        reports: [] as Json[],
        seen: [] as unknown[],
        photoFor: [] as (string | null)[],
        lists: [] as string[],
        hasNewReaction: start.hasNewReaction ?? false,
    };
    const ok = (body: unknown = null) => ({ status: 200, body });
    const find = (id: unknown) => state.recipes.find((recipe) => recipe.id === Number(id));
    const handlers: Record<string, ApiHandler> = {
        '/my': () =>
            start.isLogin === false
                ? { status: 401, body: null }
                : ok({ nickName: '술래', role: start.role ?? 'ROLE_USER', ingredients: [], favorites: [], hasNewReaction: state.hasNewReaction }),
        '/recipe/getAll': ({ params }) => {
            state.lists.push(params.toString());
            const page = Number(params.get('page'));
            return ok({ recipes: state.recipes.slice((page - 1) * 24, page * 24), hasMore: state.recipes.length > page * 24 });
        },
        '/recipe/getPopular': () => ok(state.recipes.slice(0, 4)),
        '/recipe/getDetail': ({ params }) => {
            const recipe = find(params.get('id'));
            return recipe ? ok(recipe) : { status: 400, code: 801, body: null };
        },
        '/recipe/save': ({ json }) => {
            const body = json() as Json & { ingredients: Json[] };
            state.saved.push(body);
            const id = (body.id as number | undefined) ?? 50;
            const ingredients = body.ingredients.map(({ name, ...rest }) => ({ ...rest, ingredientName: name, isRegistered: false, imagePath: ginTonic.imagePath }));
            const recipe = { ...baseRecipe, ...find(id), ...body, id, cocktailName: body.name, ingredients, isMine: true, base: null };
            state.recipes = [recipe, ...state.recipes.filter((other) => other.id !== id)];
            return ok({ id });
        },
        '/recipe/image': ({ params }) => {
            state.photoFor.push(params.get('id'));
            return ok({ imagePath: '/file/uploads/a.jpg' });
        },
        '/recipe/delete': ({ json }) => {
            state.recipes = state.recipes.filter(({ id }) => id !== (json() as Json).id);
            return ok();
        },
        '/recipe/react': ({ json }) => {
            const { id, type, isOn } = json() as Json;
            const recipe = find(id);
            if (recipe) {
                recipe[type === 'LIKE' ? 'isLiked' : 'isFavorite'] = isOn;
            }
            return ok();
        },
        '/my/recipes': () =>
            ok({ recipes: state.recipes.filter(({ isMine }) => isMine).map((recipe) => ({ newCount: 2, ...recipe })) }),
        '/my/news': () => ok({ news: start.news ?? [], checkedAt: '2027-01-01 00:00:00.000001' }),
        '/my/news/seen': ({ json }) => {
            state.seen.push((json() as Json).checkedAt);
            state.hasNewReaction = false;
            return ok();
        },
        '/my/favoriteRecipes': () => ok(state.recipes.filter(({ isFavorite }) => isFavorite)),
        '/comment/getAll': ({ params }) => {
            const before = Number(params.get('before')) || Infinity;
            const found = state.comments.filter((item) => item.kind === params.get('kind') && (item.id as number) < before);
            return ok({ comments: found.slice(0, 20), hasMore: found.length > 20 });
        },
        '/comment/save': ({ json }) => {
            const body = json() as Json;
            state.saved.push(body);
            return ok({ id: 900 + state.saved.length });
        },
        '/comment/delete': ({ json }) => {
            state.saved.push(json() as Json);
            return ok();
        },
        '/report/save': ({ json }) => {
            state.reports.push(json() as Json);
            return ok();
        },
    };
    return { state, handlers };
}

const comment = (id: number, overrides: Json = {}) => ({
    id, kind: 'COMMENT', nickName: '손님', content: `댓글 ${id}`, isMine: false, isHidden: false, createdAt: 1_798_700_000, replies: [], ...overrides,
});

const waitForLogin = (page: Page) => expect(page.getByRole('link', { name: /^내 정보/ })).toBeVisible();

test.describe('모두의 레시피', () => {
    test('목록을 고르고 스크롤해서 이어 보고 상세를 엶', async ({ page }) => {
        const recipes = Array.from({ length: 30 }, (_, index) => ({ ...baseRecipe, id: index + 1, cocktailName: `레시피 ${index + 1}번` }));
        const { state, handlers } = communityApi({ isLogin: false, recipes });
        await mockApi(page, handlers);
        await page.goto('/');
        await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '칵테일' }).click();
        await page.getByRole('navigation', { name: '칵테일 안의 화면' }).getByRole('link', { name: '모두의 레시피' }).click();
        const cards = page.getByRole('link', { name: /^레시피 \d+번/ });
        await expect(async () => {
            await page.mouse.wheel(0, 3000);
            await expect(cards).toHaveCount(30, { timeout: 300 });
        }).toPass();

        await page.getByRole('button', { name: '좋아요순' }).click();
        await page.getByRole('button', { name: '우리 술만' }).click();
        await expect(page).toHaveURL(/sort=popular/);
        await expect.poll(() => state.lists.at(-1)).toMatch(/sort=popular&onlyLiquor=1/);

        await page.getByRole('link', { name: /^레시피 1번/ }).click();
        await expect(page.getByRole('heading', { name: '레시피 1번' })).toBeVisible();
        await expect(page.getByText('술꾼').first()).toBeVisible();
        await expect(page.getByRole('link', { name: '집에서 만든 유자청' })).toHaveCount(0);
        await expect(page.getByRole('link', { name: '진', exact: true })).toBeVisible();
        await expect(page.getByRole('main').getByRole('link', { name: '진토닉' })).toHaveAttribute('href', /cocktails\/detail/);
    });

    test('없는 레시피는 찾지 못했다고 안내', async ({ page }) => {
        await mockApi(page, communityApi({ isLogin: false }).handlers);
        await page.goto('/recipes/detail?id=999');
        await expect(page.getByText(/찾지 못했어요/)).toBeVisible();
    });

    test('로그인하지 않고 좋아요를 누르면 로그인으로 안내', async ({ page }) => {
        await mockApi(page, communityApi({ isLogin: false }).handlers);
        await page.goto('/recipes/detail?id=1');
        await page.getByRole('button', { name: /^좋아요/ }).click();
        await expect(page).toHaveURL('/login?from=recipe&returnTo=%2Frecipes%2Fdetail%3Fid%3D1');
        await expect(page.getByText(/레시피를 올리고/)).toBeVisible();
    });

    test('좋아요와 찜을 누르고, 실패하면 되돌림', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, handlers);
        await page.goto('/recipes/detail?id=1');
        await waitForLogin(page);
        await page.getByRole('button', { name: '좋아요 3' }).click();
        await expect(page.getByRole('button', { name: '좋아요 4' })).toHaveAttribute('aria-pressed', 'true');
        await page.getByRole('button', { name: '찜', exact: true }).click();
        await expect.poll(() => [state.recipes[0].isLiked, state.recipes[0].isFavorite]).toEqual([true, true]);

        await page.getByRole('link', { name: /^내 정보/ }).click();
        await expect(page.getByText('찜한 레시피 1개')).toBeVisible();

        await mockApi(page, { ...handlers, '/recipe/react': () => ({ status: 500, body: null }) });
        await page.goto('/recipes/detail?id=1');
        await waitForLogin(page);
        await page.getByRole('button', { name: /^좋아요/ }).click();
        await expect(page.getByText('저장하지 못했어요')).toBeVisible();
        await expect(page.getByRole('button', { name: /^좋아요/ })).toHaveAttribute('aria-pressed', 'true');
    });

    test('재료를 넣으면 도수를 어림하고 사진과 함께 공개', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, handlers);
        await page.goto('/recipes');
        await page.getByRole('link', { name: '레시피 올리기' }).click();
        await page.getByRole('button', { name: '공개하기' }).click();
        await expect(page.getByText('이름을 적어 주세요.')).toBeVisible();

        await page.getByLabel('이름', { exact: true }).fill('나만의 토닉');
        const search = page.getByLabel('재료 찾기');
        await search.fill('진');
        await page.getByRole('button', { name: '진 넣기', exact: true }).click();
        await page.getByLabel('진 용량').fill('50');
        await search.fill('솔잎청');
        await page.getByRole('button', { name: '솔잎청 직접 넣기' }).click();
        await page.getByLabel('솔잎청 용량').fill('50');
        await expect(page.getByText(/예상 도수 18도/)).toBeVisible();

        // 닮은 전통주로 바꿈
        await page.getByLabel('진 대신 우리 술 쓰기').selectOption('송화백일주');
        await expect(page.getByLabel('송화백일주 용량')).toHaveValue('50');
        await expect(page.getByText(/예상 도수 17도/)).toBeVisible();

        await page.getByRole('button', { name: '공개하기' }).click();
        await expect(page.getByText('만드는 법을 적어 주세요.')).toBeVisible();
        await page.getByLabel('만드는 법').fill('얼음을 넣어요.\n저어요.');
        await page.getByLabel('사진 고르기 파일').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: PNG });
        await expect(page.getByAltText('고른 사진')).toBeVisible();
        await page.getByRole('button', { name: '공개하기' }).click();

        await expect(page).toHaveURL(/\/recipes\/detail\?id=50/);
        await expect(page.getByRole('heading', { name: '나만의 토닉' })).toBeVisible();
        expect(state.saved).toEqual([{
            name: '나만의 토닉', proof: 17, glass: 'HIGHBALL', method: 'BUILD', garnish: '', description: '얼음을 넣어요.\n저어요.',
            ingredients: [
                { name: '송화백일주', volume: 50, unit: 'mL', proof: null },
                { name: '솔잎청', volume: 50, unit: 'mL', proof: null },
            ],
            isPublic: true,
        }]);
        expect(state.photoFor).toEqual(['50']);
    });

    test('사진만 실패하면 같은 레시피에 다시 올림', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, { ...handlers, '/recipe/image': () => ({ status: 400, code: 603, body: null }) });
        await page.goto('/recipes/edit?cocktail=' + encodeURIComponent('진토닉'));
        await expect(page.getByText(/진토닉.*바꿔 만드는 중/)).toBeVisible();
        await page.getByLabel('이름', { exact: true }).fill('새 토닉');
        await page.getByLabel('사진 고르기 파일').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: PNG });
        await expect(page.getByAltText('고른 사진')).toBeVisible();
        await page.getByRole('button', { name: '임시 저장' }).click();
        await expect(page.getByText(/레시피는 저장했지만/)).toBeVisible();

        await mockApi(page, handlers);
        await page.getByRole('button', { name: '임시 저장' }).click();
        await expect(page).toHaveURL(/\/recipes\/detail\?id=50/);
        expect(state.saved.map(({ id, baseCocktailName, isPublic }) => [id, baseCocktailName, isPublic])).toEqual([
            [undefined, '진토닉', false],
            [50, undefined, false],
        ]);
    });

    test('다른 회원의 레시피를 바꿔 만들고, 내 글은 고치거나 지움', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, handlers);
        await page.goto('/recipes/detail?id=1');
        await page.getByRole('link', { name: '바꿔 만들기' }).click();
        await expect(page.getByLabel('집에서 만든 유자청 용량')).toHaveValue('2');
        await page.getByLabel('이름', { exact: true }).fill('내 하이볼');
        await page.getByRole('button', { name: '진 빼기' }).click();
        await page.getByRole('button', { name: '공개하기' }).click();
        await expect(page.getByRole('heading', { name: '내 하이볼' })).toBeVisible();
        expect(state.saved[0].baseRecipeId).toBe(1);

        await page.getByRole('link', { name: '고치기' }).click();
        await expect(page.getByLabel('이름', { exact: true })).toHaveValue('내 하이볼');
        await expect(page.getByRole('button', { name: '임시 저장' })).toHaveCount(0);
        await page.getByLabel('이름', { exact: true }).fill('고친 하이볼');
        await page.getByRole('button', { name: '고친 내용 저장' }).click();
        await expect(page.getByRole('heading', { name: '고친 하이볼' })).toBeVisible();

        await page.getByRole('button', { name: '지우기' }).click();
        await expect(page.getByText(/되돌릴 수 없어요/)).toBeVisible();
        await page.getByRole('button', { name: '레시피 지우기' }).click();
        await expect(page).toHaveURL(/\/my\/recipes$/);
        expect(state.recipes.map(({ id }) => id)).toEqual([1]);
    });

    test('관리자가 연 가려진 레시피에는 반응 단추가 없음', async ({ page }) => {
        await mockApi(page, communityApi({ role: 'ROLE_ADMIN', recipes: [{ ...baseRecipe, isHidden: true }] }).handlers);
        await page.goto('/recipes/detail?id=1');
        await expect(page.getByText(/쓴 사람과 관리자만/)).toBeVisible();
        await expect(page.getByRole('button', { name: /좋아요|신고/ })).toHaveCount(0);
    });

    test('전통주 정보를 받지 못하면 바꾸지 않은 레시피로 시작하지 않음', async ({ page }) => {
        await mockApi(page, { ...communityApi().handlers, '/liquor/getAll': () => ({ status: 500, body: null }) });
        await page.goto(`/recipes/edit?cocktail=${encodeURIComponent('진토닉')}&swap=${encodeURIComponent('문배주')}`);
        await expect(page.getByText(/불러오지 못했어요/)).toBeVisible();
        await expect(page.getByLabel('이름', { exact: true })).toHaveCount(0);
    });

    test('저장하는 동안에는 고칠 수 없음', async ({ page }) => {
        await mockApi(page, communityApi().handlers);
        await page.route('**/back/recipe/save', async (route) => {
            await new Promise((resolve) => setTimeout(resolve, 1500));
            await route.fallback();
        });
        await page.goto('/recipes/edit');
        const name = page.getByLabel('이름', { exact: true });
        await name.fill('늦은 저장');
        await page.getByRole('button', { name: '임시 저장' }).click();
        await expect(page.getByText('저장하고 있어요')).toBeVisible();
        await expect(name).toBeDisabled();
        await expect(page).toHaveURL(/\/recipes\/detail\?id=50/);
    });

    test('남의 레시피는 고치는 화면을 열 수 없음', async ({ page }) => {
        await mockApi(page, communityApi().handlers);
        await page.goto('/recipes/edit?id=1');
        await expect(page.getByText(/찾지 못했어요/)).toBeVisible();
        await expect(page.getByRole('button', { name: /저장|공개/ })).toHaveCount(0);
    });

    test('만들어 봤어요와 댓글을 쓰고 답글을 달고 지움', async ({ page }) => {
        const { state, handlers } = communityApi();
        state.comments = [comment(30, { content: '<b>맛있어요</b>' })];
        await mockApi(page, handlers);
        await page.goto('/recipes/detail?id=1');
        await page.getByLabel('모두에게 남기는 소감').fill('유자를 더 넣었어요');
        await page.getByRole('button', { name: '남기기' }).click();
        await expect(page.getByText('유자를 더 넣었어요')).toBeVisible();
        expect(state.saved[0]).toEqual({ target: 'RECIPE', recipeId: 1, kind: 'MADE', content: '유자를 더 넣었어요' });

        await page.getByRole('button', { name: '댓글', exact: true }).click();
        await expect(page.getByText('<b>맛있어요</b>')).toBeVisible();
        await page.getByRole('button', { name: '답글' }).click();
        await page.getByLabel('손님 님에게 답글').fill('고마워요');
        await page.getByRole('button', { name: '답글 남기기' }).click();
        await expect(page.getByText('고마워요')).toBeVisible();
        expect(state.saved[1]).toMatchObject({ kind: 'COMMENT', parentId: 30, content: '고마워요' });

        await page.getByRole('button', { name: '지우기' }).click();
        await page.getByRole('button', { name: '글 지우기' }).click();
        await expect(page.getByText('고마워요')).toHaveCount(0);
        expect(state.saved[2]).toEqual({ id: 902 });
    });

    test('댓글은 스크롤하면 이어서 나옴', async ({ page }) => {
        const { state, handlers } = communityApi({ isLogin: false });
        state.comments = Array.from({ length: 45 }, (_, index) => comment(100 - index));
        await mockApi(page, handlers);
        await page.goto('/recipes/detail?id=1');
        await page.getByRole('button', { name: '댓글', exact: true }).click();
        await expect(async () => {
            await page.mouse.wheel(0, 3000);
            await expect(page.getByText(/^댓글 \d+$/)).toHaveCount(45, { timeout: 300 });
        }).toPass();
    });

    test('짧은 시간에 많이 쓰면 이유를 알리고 쓴 글은 남김', async ({ page }) => {
        await mockApi(page, { ...communityApi().handlers, '/comment/save': () => ({ status: 429, code: 803, body: null }) });
        await page.goto('/recipes/detail?id=1');
        await page.getByLabel('모두에게 남기는 소감').fill('맛있어요');
        await page.getByRole('button', { name: '남기기' }).click();
        await expect(page.getByText(/짧은 시간에 너무 많이/)).toBeVisible();
        await expect(page.getByLabel('모두에게 남기는 소감')).toHaveValue('맛있어요');
    });

    test('공식 칵테일에도 소감을 남기고 바꿔 만든 레시피를 봄', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, handlers);
        await page.goto('/cocktails/detail?name=' + encodeURIComponent('진토닉'));
        await expect(page.getByRole('link', { name: '바꿔 만들기', exact: true })).toHaveAttribute('href', /recipes\/edit\?cocktail=/);
        await expect(page.getByRole('link', { name: /^유자 하이볼/ })).toBeVisible();
        await expect(page.getByRole('button', { name: '댓글', exact: true })).toHaveCount(0);
        await page.getByLabel('모두에게 남기는 소감').fill('시원해요');
        await page.getByRole('button', { name: '남기기' }).click();
        await expect(page.getByText('시원해요')).toBeVisible();
        expect(state.saved[0]).toMatchObject({ target: 'COCKTAIL', cocktailName: '진토닉', kind: 'MADE' });
    });

    test('에디터 글에는 댓글만 남김', async ({ page }) => {
        const { state, handlers } = communityApi();
        const story = { id: 7, title: '안동소주 이야기', summary: '', coverPath: null, author: '나으리', publishedAt: '2026-12-31T16:00:00Z', blocks: [] };
        await mockApi(page, { ...handlers, '/story/getAll': () => ({ status: 200, body: [story] }), '/story/getDetail': () => ({ status: 200, body: story }) });
        await page.goto('/stories/detail?id=7');
        await page.getByLabel('댓글 쓰기').fill('잘 읽었어요');
        await page.getByRole('button', { name: '남기기' }).click();
        await expect(page.getByText('잘 읽었어요')).toBeVisible();
        await expect(page.getByLabel('모두에게 남기는 소감')).toHaveCount(0);
        expect(state.saved[0]).toMatchObject({ target: 'STORY', storyId: 7, kind: 'COMMENT' });
    });

    test('이유를 골라 신고', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, handlers);
        await page.goto('/recipes/detail?id=1');
        await waitForLogin(page);
        await page.getByRole('button', { name: '신고' }).click();
        await page.getByRole('button', { name: '광고나 도배' }).click();
        await expect(page.getByText(/신고했어요/)).toBeVisible();
        expect(state.reports).toEqual([{ recipeId: 1, reason: 'SPAM' }]);
    });

    test('신고로 가려진 레시피는 목록으로 돌아가면 바로 사라짐', async ({ page }) => {
        const { state, handlers } = communityApi();
        await mockApi(page, {
            ...handlers,
            '/report/save': () => {
                state.recipes = [];
                return { status: 200, body: null };
            },
        });
        await page.goto('/recipes');
        await page.getByRole('link', { name: /유자 하이볼/ }).click();
        await waitForLogin(page);
        await page.getByRole('button', { name: '신고' }).click();
        await page.getByRole('button', { name: '광고나 도배' }).click();
        await expect(page.getByText(/신고했어요/)).toBeVisible();
        await page.goBack();
        await expect(page.getByText('아직 올라온 레시피가 없어요')).toBeVisible();
    });

    test('주소에 큰 쪽수를 적어도 정해진 만큼만 불러옴', async ({ page }) => {
        const { state, handlers } = communityApi({ isLogin: false });
        await mockApi(page, handlers);
        await page.goto('/recipes?show=300');
        await expect.poll(() => state.lists.some((query) => query.includes('page=50'))).toBe(true);
        await page.waitForLoadState('networkidle');
        expect(state.lists.filter((query) => Number(new URLSearchParams(query).get('page')) > 50)).toEqual([]);
    });

    test('내 레시피에 새 반응과 가려진 글을 표시', async ({ page }) => {
        const mine = { ...baseRecipe, isMine: true };
        const draft = { ...mine, id: 2, cocktailName: '쓰다 만 술', isPublic: false, newCount: 0 };
        const hidden = { ...mine, id: 3, cocktailName: '가려진 술', isHidden: true, newCount: 0 };
        const { handlers } = communityApi({ recipes: [mine, draft, hidden] });
        await mockApi(page, handlers);
        await page.goto('/my');
        await page.getByRole('link', { name: /내 레시피와 반응 보기/ }).click();
        await expect(page.getByText('새 반응 2개')).toHaveCount(1);
        await expect(page.getByText('임시 저장', { exact: true })).toBeVisible();
        await expect(page.getByText(/신고로 가려졌어요/)).toBeVisible();
    });

    test('소식함을 열면 새 소식 표시가 사라지고, 소식을 누르면 그 글로 감', async ({ page }) => {
        const news = (rest: Json) => ({
            nickName: null, count: 1, content: null, recipeId: 1, storyId: null, drinkId: null, noteId: null, title: '유자 하이볼', createdAt: 1_798_700_000, isNew: false, ...rest,
        });
        const { state, handlers } = communityApi({
            recipes: [{ ...baseRecipe, isMine: true }],
            hasNewReaction: true,
            news: [
                news({ type: 'COMMENT', nickName: '손님', content: '맛있어요', isNew: true }),
                news({ type: 'LIKE', count: 3 }),
                news({ type: 'REPLY', nickName: '에디터', content: '고마워요', recipeId: null, storyId: 7, title: '안동의 술' }),
                news({ type: 'REMIX', nickName: '바텐더', content: '유자 하이볼', recipeId: 9, title: '매실 하이볼' }),
            ],
        });
        await mockApi(page, handlers);
        await page.goto('/');
        await page.getByRole('link', { name: '소식함, 새 소식 있음' }).click();
        const list = page.getByRole('main').getByRole('listitem');
        await expect(list).toHaveCount(4);
        await expect(list.nth(1)).toContainText('‘유자 하이볼’에 좋아요 3개');
        await expect(list.nth(2).getByRole('link')).toHaveAttribute('href', /stories\/detail\?id=7&reaction=COMMENT/);
        await expect(list.nth(3)).toContainText('바텐더 님이 ‘유자 하이볼’ 레시피를 바꿔 ‘매실 하이볼’ 레시피를 올렸어요');
        await expect(page.getByRole('link', { name: '소식함', exact: true })).toBeVisible();
        await expect(list.getByText('새 소식', { exact: true })).toHaveCount(1);
        expect(state.seen[0]).toBe('2027-01-01 00:00:00.000001');

        await list.first().getByRole('link').click();
        await expect(page.getByRole('button', { name: /^댓글/ })).toHaveAttribute('aria-pressed', 'true');
        await expect(page.getByRole('region', { name: '반응' })).toBeInViewport();
    });

    test('닉네임을 누르면 그 회원이 올린 레시피를 모아 봄', async ({ page }) => {
        const { state, handlers } = communityApi({ isLogin: false });
        await mockApi(page, {
            ...handlers,
            '/member/getDetail': ({ params }) =>
                params.get('nickName') === '술꾼'
                    ? { status: 200, body: { nickName: '술꾼', recipeCount: 1, likeCount: 3, noteCount: 0 } }
                    : { status: 400, code: 306, body: null },
        });
        await page.goto('/recipes/detail?id=1');
        await page.getByRole('link', { name: '술꾼' }).click();
        await expect(page.getByRole('heading', { name: '술꾼' })).toBeVisible();
        await expect(page.getByText('올린 레시피 1개, 받은 좋아요 3개')).toBeVisible();
        await expect(page.getByRole('link', { name: /유자 하이볼/ })).toBeVisible();
        expect(new URLSearchParams(state.lists.at(-1)).get('nickName')).toBe('술꾼');

        await page.goto('/members/detail?nickName=' + encodeURIComponent('없는사람'));
        await expect(page.getByText('이 회원을 찾지 못했어요')).toBeVisible();
    });

    test('관리자가 신고된 글을 가리거나 다시 보임', async ({ page }) => {
        const reported = {
            recipeId: null, commentId: 30, drinkId: null, noteId: null, nickName: '광고꾼', content: '여기로 오세요', placeRecipeId: 1, placeCocktailName: null,
            placeStoryId: null, placeDrinkId: null, placeNoteId: null, isHidden: false, reportCount: 2, reasons: ['SPAM'], createdAt: 1_798_700_000,
        };
        const decided: unknown[] = [];
        await mockApi(page, {
            ...communityApi({ role: 'ROLE_ADMIN' }).handlers,
            '/admin/members': () => ({ status: 200, body: [] }),
            '/admin/reports': () => ({ status: 200, body: [reported] }),
            '/admin/reports/decide': ({ json }) => {
                const body = json() as { isHidden: boolean };
                decided.push(body);
                reported.isHidden = body.isHidden;
                return { status: 200, body: null };
            },
        });
        await page.goto('/admin');
        await expect(page.getByText('여기로 오세요')).toBeVisible();
        await expect(page.getByText(/신고 2번.*광고나 도배/)).toBeVisible();
        await page.getByRole('button', { name: '가리기' }).click();
        await page.getByRole('button', { name: '다시 보이기' }).click();
        await expect(page.getByRole('button', { name: '가리기' })).toBeVisible();
        expect(decided).toEqual([{ commentId: 30, isHidden: true }, { commentId: 30, isHidden: false }]);
    });
});
