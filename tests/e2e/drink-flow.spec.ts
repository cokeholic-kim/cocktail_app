import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

type Json = Record<string, unknown>;

const walker: Json = {
    id: 33, name: '조니워커 블랙 라벨 12년', kind: 'WHISKY', origin: '스코틀랜드', proof: 40, description: '블렌디드 위스키입니다.',
    nickName: null, liquorName: null, imagePath: null, noteCount: 1, rating: 4, isMine: false, isHidden: false,
};
const note = (rest: Json = {}): Json => ({
    id: 7, drinkId: 33, drinkName: walker.name, drinkKind: 'WHISKY', nickName: '손님', rating: 4, flavors: ['SMOKE'], way: 'ROCKS',
    content: '은은한 연기 향이 좋아요.', likeCount: 1, commentCount: 0, isMine: false, isLiked: false, isHidden: false, createdAt: 1_798_700_000, ...rest,
});

/** 서버처럼 술과 노트를 기억하는 가짜 API */
function drinkApi({ isLogin = true }: { isLogin?: boolean } = {}) {
    const state = { drinks: [{ ...walker }], notes: [note()], sent: [] as { path: string; body: Json }[], lists: [] as string[] };
    const ok = (body: unknown = null) => ({ status: 200, body });
    const record = (path: string, reply: (body: Json) => ReturnType<typeof ok>): ApiHandler => ({ json }) => {
        const body = json() as Json;
        state.sent.push({ path, body });
        return reply(body);
    };
    const handlers: Record<string, ApiHandler> = {
        '/my': () => (isLogin ? ok({ nickName: '술래', role: 'ROLE_USER', ingredients: [], favorites: [], hasNewReaction: false }) : { status: 401, body: null }),
        '/drink/getAll': ({ params }) => {
            state.lists.push(params.toString());
            const q = params.get('q') ?? '';
            return ok({ drinks: state.drinks.filter((drink) => String(drink.name).includes(q)), hasMore: false });
        },
        '/drink/getDetail': ({ params }) => {
            const drink = state.drinks.find(({ id }) => id === Number(params.get('id')));
            const own = state.notes.filter(({ drinkId }) => drinkId === drink?.id);
            return drink
                ? ok({
                    drink: { ...drink, noteCount: own.length, rating: own.length ? 4 : null },
                    flavors: own.length ? [{ flavor: 'SMOKE', count: 1 }] : [],
                    myNote: own.find(({ isMine }) => isMine) ?? null,
                })
                : { status: 400, code: 821, body: null };
        },
        '/drink/save': record('/drink/save', (body) => {
            if (state.drinks.some(({ name }) => name === body.name)) {
                return { status: 400, code: 823, body: null } as never;
            }
            state.drinks.push({ ...walker, ...body, id: 51, nickName: '술래', isMine: true });
            return ok({ id: 51 });
        }),
        '/note/getAll': ({ params }) =>
            ok({
                notes: state.notes.filter((item) => (!params.get('drinkId') || item.drinkId === Number(params.get('drinkId'))) && (!params.get('id') || item.id === Number(params.get('id')))),
                hasMore: false,
            }),
        '/note/save': record('/note/save', (body) => {
            const drink = state.drinks.find(({ id }) => id === body.drinkId);
            const saved = note({ ...state.notes.find(({ id }) => id === 8), ...body, id: 8, drinkName: drink?.name, nickName: '술래', isMine: true, likeCount: 0 });
            state.notes = [saved, ...state.notes.filter(({ id }) => id !== 8)];
            return ok(saved);
        }),
        '/note/delete': record('/note/delete', (body) => {
            state.notes = state.notes.filter(({ id }) => id !== body.id);
            return ok();
        }),
        '/note/like': record('/note/like', () => ok()),
        '/comment/getAll': () => ok({ comments: [], hasMore: false }),
        '/comment/save': record('/comment/save', (body) => {
            state.notes = state.notes.map((item) => (item.id === body.noteId ? { ...item, commentCount: Number(item.commentCount) + 1 } : item));
            return ok({ id: 90 });
        }),
    };
    return { state, handlers };
}

test('없는 술을 찾으면 그 이름으로 올리고 바로 노트를 남김', async ({ page }) => {
    const { state, handlers } = drinkApi();
    await mockApi(page, handlers);
    await page.goto('/drinks');
    await expect(page.getByRole('link', { name: /조니워커 블랙 라벨/ })).toBeVisible();
    await page.getByLabel('술 찾기').fill('가쿠빈');
    await expect(page.getByText('‘가쿠빈’ 술은 아직 없어요')).toBeVisible();
    await page.getByRole('link', { name: '이 술 올리기' }).click();

    await expect(page.getByLabel('이름')).toHaveValue('가쿠빈');
    await page.getByRole('button', { name: '술 올리기' }).click();
    await expect(page.getByText('종류를 골라 주세요.')).toBeVisible();
    await page.getByLabel('종류').selectOption('WHISKY');
    await page.getByLabel('도수').fill('40도');
    await page.getByRole('button', { name: '술 올리기' }).click();
    await expect(page.getByRole('heading', { name: '가쿠빈', level: 1 })).toBeVisible();
    expect(state.sent[0].body).toEqual({ name: '가쿠빈', kind: 'WHISKY', origin: '', proof: 40, description: '' });

    await page.getByRole('button', { name: '노트 남기기' }).click();
    await expect(page.getByText('별점을 먼저 골라 주세요.')).toBeVisible();
    await page.getByRole('radio', { name: /^4점/ }).click();
    await page.getByRole('button', { name: '감귤' }).click();
    await page.getByRole('button', { name: '하이볼로' }).click();
    await page.getByLabel('마셔 본 느낌').fill('레몬을 짜면 깔끔해요.');
    await page.getByRole('button', { name: '노트 남기기' }).click();
    await expect(page.getByRole('heading', { name: '내 노트' })).toBeVisible();
    await expect(page.getByText('레몬을 짜면 깔끔해요.')).toHaveCount(1);
    expect(state.sent[1].body).toEqual({ drinkId: 51, rating: 4, flavors: ['CITRUS'], way: 'HIGHBALL', content: '레몬을 짜면 깔끔해요.' });
});

test('내 노트를 고치고 지움', async ({ page }) => {
    const { state, handlers } = drinkApi();
    state.notes.unshift(note({ id: 8, nickName: '술래', isMine: true, content: '처음 느낌', rating: 3 }));
    await mockApi(page, handlers);
    await page.goto('/drinks/detail?id=33');
    const notes = page.getByRole('region', { name: '테이스팅 노트' });
    await notes.getByRole('button', { name: '고치기' }).click();
    await expect(page.getByRole('radio', { name: /^3점/ })).toBeChecked();
    await page.getByLabel('마셔 본 느낌').fill('다시 마시니 더 좋아요.');
    await page.getByRole('button', { name: '고친 내용 저장' }).click();
    await expect(page.getByText('다시 마시니 더 좋아요.')).toBeVisible();
    await notes.getByRole('button', { name: '지우기' }).click();
    await page.getByRole('button', { name: '노트 지우기' }).click();
    await expect(page.getByRole('heading', { name: '마셔 봤다면 노트를 남겨 주세요' })).toBeVisible();
    expect(state.notes.map(({ id }) => id)).toEqual([7]);
});

test('댓글을 단 뒤 노트를 고치거나 그만둬도 댓글 수가 맞음', async ({ page }) => {
    const { state, handlers } = drinkApi();
    state.notes.unshift(note({ id: 8, nickName: '술래', isMine: true }));
    await mockApi(page, handlers);
    await page.goto('/drinks/detail?id=33');
    const card = page.getByRole('article', { name: '술래 님의 조니워커 블랙 라벨 12년 노트' });
    await card.getByRole('button', { name: '댓글 0' }).click();
    await card.getByLabel('댓글 쓰기').fill('덧붙여요.');
    await card.getByRole('button', { name: '남기기' }).click();
    await expect(card.getByRole('button', { name: '댓글 1' })).toBeVisible();
    for (const button of ['그만두기', '고친 내용 저장']) {
        await card.getByRole('button', { name: '고치기' }).click();
        await page.getByRole('button', { name: button }).click();
        await expect(card.getByRole('button', { name: '댓글 1' })).toBeVisible();
    }
});

test('다른 사람의 노트에 공감하고 댓글을 남김', async ({ page }) => {
    const { state, handlers } = drinkApi();
    await mockApi(page, handlers);
    await page.goto('/drinks/detail?id=33');
    const card = page.getByRole('article', { name: '손님 님의 조니워커 블랙 라벨 12년 노트' });
    await card.getByRole('button', { name: '공감 1' }).click();
    await expect(card.getByRole('button', { name: '공감 2' })).toHaveAttribute('aria-pressed', 'true');
    await card.getByRole('button', { name: '댓글 0' }).click();
    await card.getByLabel('댓글 쓰기').fill('얼음은 몇 개 넣으세요?');
    await card.getByRole('button', { name: '남기기' }).click();
    await expect(card.getByText('얼음은 몇 개 넣으세요?')).toBeVisible();
    await expect(card.getByRole('button', { name: '댓글 1' })).toBeVisible();
    expect(state.sent).toEqual([
        { path: '/note/like', body: { id: 7, isOn: true } },
        { path: '/comment/save', body: { target: 'NOTE', noteId: 7, kind: 'COMMENT', content: '얼음은 몇 개 넣으세요?' } },
    ]);
});

test('소식에서 온 노트는 댓글을 펼쳐 맨 위에 한 번만 보임', async ({ page }) => {
    const { state, handlers } = drinkApi();
    state.notes.unshift(note({ id: 9, nickName: '다른손님', content: '더 새 노트' }));
    await mockApi(page, handlers);
    await page.goto('/drinks/detail?id=33&note=7');
    const notes = page.getByRole('region', { name: '테이스팅 노트' }).getByRole('article');
    await expect(notes).toHaveCount(2);
    await expect(notes.first()).toContainText('은은한 연기 향이 좋아요.');
    await expect(notes.first().getByRole('button', { name: /^댓글/ })).toHaveAttribute('aria-expanded', 'true');
    await expect(notes.first()).toBeInViewport();
});

test('이미 있는 술을 올리려 하면 그 술로 안내함', async ({ page }) => {
    const { handlers } = drinkApi();
    await mockApi(page, handlers);
    await page.goto('/drinks/edit');
    await page.getByLabel('이름').fill(String(walker.name));
    await expect(page.getByText(/혹시 이 술인가요/)).toBeVisible();
    await page.getByLabel('종류').selectOption('WHISKY');
    await page.getByRole('button', { name: '술 올리기' }).click();
    await expect(page.getByText(/같은 이름의 술이 이미 있어요/)).toBeVisible();
    await page.getByRole('link', { name: String(walker.name) }).click();
    await expect(page).toHaveURL(/\/drinks\/detail\?id=33/);
});

test('로그인하지 않아도 읽고, 남기려면 로그인 뒤 이 술로 돌아옴', async ({ page }) => {
    const { handlers } = drinkApi({ isLogin: false });
    await mockApi(page, handlers);
    await page.goto('/drinks/detail?id=33');
    await expect(page.getByText('은은한 연기 향이 좋아요.')).toBeVisible();
    await page.getByRole('link', { name: '로그인하고 노트 남기기' }).click();
    await expect(page).toHaveURL(/\/login\?from=note&returnTo=%2Fdrinks%2Fdetail%3Fid%3D33/);
    await expect(page.getByText(/마셔 본 술에 노트를 남기고/)).toBeVisible();
});

test('종류와 순서를 바꾸면 서버에 그대로 묻고, 새 노트 보기로 바꿈', async ({ page }) => {
    const { state, handlers } = drinkApi();
    await mockApi(page, handlers);
    await page.goto('/drinks');
    await page.getByRole('button', { name: '맥주' }).click();
    await page.getByRole('button', { name: '새로 올라온 순' }).click();
    await expect.poll(() => state.lists.at(-1)).toBe('page=1&kind=BEER&sort=new');
    await page.getByRole('button', { name: '새 노트' }).click();
    await expect(page.getByRole('link', { name: /조니워커 블랙 라벨/ })).toHaveAttribute('href', '/drinks/detail?id=33');
    await expect(page.getByText('은은한 연기 향이 좋아요.')).toBeVisible();
});

test('우리 술 화면과 홈에서 노트로 이어짐', async ({ page }) => {
    const { handlers } = drinkApi();
    await mockApi(page, handlers);
    await page.goto('/');
    await expect(page.getByRole('link', { name: /조니워커 블랙 라벨.*은은한 연기/ })).toHaveAttribute('href', '/drinks/detail?id=33&note=7');
    await page.goto('/liquors/detail?name=' + encodeURIComponent('송화백일주'));
    await expect(page.getByRole('link', { name: '테이스팅 노트' })).toHaveAttribute('href', '/drinks/detail?id=1');
});

test('관리자는 신고된 술과 노트를 따로 가림', async ({ page }) => {
    const reported = {
        recipeId: null, commentId: null, drinkId: null, noteId: null, nickName: null, content: '', placeRecipeId: null, placeCocktailName: null,
        placeStoryId: null, placeDrinkId: 33, placeNoteId: null, isHidden: false, reportCount: 1, reasons: ['SPAM'], createdAt: 1_798_700_000,
    };
    const decided: unknown[] = [];
    await mockApi(page, {
        ...drinkApi().handlers,
        '/my': () => ({ status: 200, body: { nickName: '관리자', role: 'ROLE_ADMIN', ingredients: [], favorites: [], hasNewReaction: false } }),
        '/admin/members': () => ({ status: 200, body: [] }),
        '/admin/reports': () => ({
            status: 200,
            body: [{ ...reported, drinkId: 33, content: '가짜 술' }, { ...reported, noteId: 7, placeNoteId: 7, nickName: '손님' }],
        }),
        '/admin/reports/decide': ({ json }) => {
            decided.push(json());
            return { status: 200, body: null };
        },
    });
    await page.goto('/admin');
    const items = page.getByRole('region', { name: '신고된 글' }).getByRole('listitem');
    await expect(items.nth(1).getByRole('link')).toHaveAttribute('href', '/drinks/detail?id=33&note=7');
    await items.nth(0).getByRole('button', { name: '가리기' }).click();
    await expect(items.nth(0).getByText('가려짐')).toBeVisible();
    await expect(items.nth(1).getByText('가려짐')).toHaveCount(0);
    await items.nth(1).getByRole('button', { name: '가리기' }).click();
    await expect(items.nth(1).getByText('가려짐')).toBeVisible();
    expect(decided).toEqual([{ drinkId: 33, isHidden: true }, { noteId: 7, isHidden: true }]);
});
