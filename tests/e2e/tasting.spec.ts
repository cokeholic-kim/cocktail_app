import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

type Json = Record<string, unknown>;

const DETAIL = `/cocktails/detail?name=${encodeURIComponent('진토닉')}`;

/** 서버처럼 기록을 기억하는 가짜 API */
function tastingApi() {
    const state = { mine: null as Json | null, sent: [] as Json[], isBroken: false };
    const ok = (body: unknown = null) => ({ status: 200, body });
    const handlers: Record<string, ApiHandler> = {
        '/my': () => ok({ nickName: '술래', role: 'ROLE_USER', ingredients: [], favorites: [], hasNewReaction: false }),
        '/comment/getAll': () => ok({ comments: [], hasMore: false }),
        '/my/tastings': () => ok(state.mine ? [state.mine] : []),
        '/tasting/getMine': () => ok({ tasting: state.mine }),
        '/tasting/save': ({ json }) => {
            if (state.isBroken) {
                return { status: 500, body: null };
            }
            const body = json() as Json;
            state.sent.push(body);
            state.mine = { id: 1, recipeId: null, name: '진토닉', createdAt: 1_798_700_000, rating: body.rating, tastes: body.tastes, memo: body.memo };
            return ok(state.mine);
        },
        '/tasting/delete': () => {
            state.mine = null;
            return ok();
        },
    };
    return { state, handlers };
}

test('단추 두 번으로 기록하고, 메모를 더한 뒤 내 기록에서 찾아 지움', async ({ page }) => {
    const { state, handlers } = tastingApi();
    await mockApi(page, handlers);
    await page.goto(DETAIL);
    await page.getByRole('link', { name: '만들어 봤어요' }).click();
    await page.getByRole('button', { name: '또 만들래요' }).click();
    await page.getByRole('button', { name: '새콤해요' }).click();
    await page.getByRole('button', { name: '산뜻해요' }).click();
    await expect(page.getByText('저장했어요.')).toBeVisible();
    expect(state.sent.at(-1)).toEqual({ target: 'COCKTAIL', cocktailName: '진토닉', rating: 'AGAIN', tastes: ['SOUR', 'FRESH'], memo: '' });

    await page.getByLabel('나만 보는 메모').fill('라임을 더 넣기');
    await page.getByRole('button', { name: '메모 저장' }).click();
    await expect.poll(() => state.mine?.memo).toBe('라임을 더 넣기');

    await page.goto('/my');
    await page.getByRole('link', { name: '내 한 잔 기록 보기' }).click();
    await expect(page.getByText('새콤해요, 산뜻해요')).toBeVisible();
    await expect(page.getByText('라임을 더 넣기')).toBeVisible();
    await page.getByRole('button', { name: '아쉬워요' }).click();
    await expect(page.getByText('이렇게 남긴 잔은 아직 없어요.')).toBeVisible();
    await page.getByRole('button', { name: '전체' }).click();

    await page.getByRole('link', { name: '진토닉 기록 고치기' }).click();
    await expect(page.getByRole('button', { name: '또 만들래요' })).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByLabel('나만 보는 메모')).toHaveValue('라임을 더 넣기');
    await page.getByRole('button', { name: '기록 지우기' }).click();
    await page.getByRole('button', { name: '지우기', exact: true }).click();
    await expect(page.getByText('기록을 지웠어요.')).toBeVisible();
    expect(state.mine).toBeNull();
});

test('기록을 지우는 동안에는 단추를 잠가 지운 기록이 다시 생기지 않음', async ({ page }) => {
    const { state, handlers } = tastingApi();
    await mockApi(page, handlers);
    let release = () => {};
    const held = new Promise<void>((resolve) => {
        release = resolve;
    });
    await page.route('**/tasting/delete', async (route) => {
        await held;
        await route.fallback();
    });
    await page.goto(DETAIL);
    await page.getByRole('button', { name: '괜찮아요' }).click();
    await expect(page.getByText('저장했어요.')).toBeVisible();
    await page.getByRole('button', { name: '기록 지우기' }).click();
    await page.getByRole('button', { name: '지우기', exact: true }).click();
    await expect(page.getByRole('button', { name: '아쉬워요' })).toBeDisabled();
    release();
    await expect(page.getByText('기록을 지웠어요.')).toBeVisible();
    await expect(page.getByRole('button', { name: '아쉬워요' })).toBeEnabled();
    expect(state.mine).toBeNull();
});

test('저장하지 못하면 저장된 기록으로 되돌리고 알림', async ({ page }) => {
    const { state, handlers } = tastingApi();
    await mockApi(page, handlers);
    await page.goto(DETAIL);
    await page.getByRole('button', { name: '괜찮아요' }).click();
    await expect(page.getByText('저장했어요.')).toBeVisible();
    state.isBroken = true;
    await page.getByRole('button', { name: '아쉬워요' }).click();
    await expect(page.getByText(/저장하지 못했어요/)).toBeVisible();
    await expect(page.getByRole('button', { name: '괜찮아요' })).toHaveAttribute('aria-pressed', 'true');
});

test('여러 명이 모인 맛은 로그인하지 않아도 보이고, 기록 단추는 로그인해야 보임', async ({ page }) => {
    await mockApi(page, {
        '/tasting/getSummary': () => ({
            status: 200,
            body: { summary: { count: 7, againCount: 5, tastes: [{ taste: 'SOUR', count: 6 }, { taste: 'SWEET', count: 2 }] } },
        }),
    });
    await page.goto(DETAIL);
    await expect(page.getByText('만든 사람들은 새콤하다고 해요.')).toBeVisible();
    await expect(page.getByText('만들어 본 7명 가운데 5명이 또 만들겠대요.')).toBeVisible();
    await expect(page.getByText('내 한 잔 기록')).toHaveCount(0);
    await expect(page.getByRole('link', { name: '로그인하고 남기기' })).toBeVisible();
});
