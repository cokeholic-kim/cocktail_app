import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

const story = {
    id: 7,
    title: '진으로 여는 첫 잔',
    summary: '가볍게 시작하는 법',
    coverPath: null,
    author: '나으리',
    publishedAt: '2026-12-31T16:00:00Z',
    status: 'PUBLISHED',
    blocks: [
        { type: 'heading', text: '준비' },
        { type: 'paragraph', text: '<b>얼음</b>을 넉넉히 넣어요.' },
        { type: 'ingredient', name: '진' },
        { type: 'cocktail', name: '진토닉' },
        { type: 'future', text: '아직 모르는 조각' },
    ],
};

const ok = (body: unknown): ReturnType<ApiHandler> => ({ status: 200, body });
const loginAs = (role: string): ApiHandler => () => ok({ nickName: '나으리', role, ingredients: [], favorites: [] });

test.describe('우리 술 이야기', () => {
    test('메뉴에서 목록을 거쳐 글을 읽고 칵테일로 이동', async ({ page }) => {
        await mockApi(page, { '/story/getAll': () => ok([story]), '/story/getDetail': () => ok(story) });
        await page.goto('/');
        await page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '이야기' }).click();
        await page.getByRole('link', { name: /진으로 여는 첫 잔/ }).click();

        await expect(page).toHaveURL(/\/stories\/detail\?id=7$/);
        await expect(page).toHaveTitle('진으로 여는 첫 잔 | 술래');
        // 한국 시각으로는 다음 날
        await expect(page.getByText('나으리, 2027년 1월 1일')).toBeVisible();
        await expect(page.getByText('<b>얼음</b>을 넉넉히 넣어요.')).toBeVisible();
        await expect(page.getByText('아직 모르는 조각')).toHaveCount(0);
        await page.getByRole('link', { name: /진토닉.*만드는 법 보기/ }).click();
        await expect(page).toHaveURL(/\/cocktails\/detail/);
    });

    test('홈에는 최신 글 3개만, 글이 없으면 자리를 만들지 않음', async ({ page }) => {
        await mockApi(page, { '/story/getAll': () => ok([1, 2, 3, 4].map((id) => ({ ...story, id, title: `글 ${id}` }))) });
        await page.goto('/');
        const section = page.getByRole('region', { name: '우리 술 이야기' });
        await expect(section.getByText(/^글 \d$/)).toHaveText(['글 1', '글 2', '글 3']);

        await mockApi(page);
        await page.goto('/');
        await expect(page.getByRole('link', { name: /^칵테일 \d+개 모두 보기$/ })).toBeVisible();
        await expect(section).toHaveCount(0);
    });

    test('재료 소개에 그 술이 나온 이야기가 모임', async ({ page }) => {
        await mockApi(page, { '/story/getByDrink': () => ok([story]) });
        await page.goto('/ingredients/detail?name=' + encodeURIComponent('진'));
        await expect(page.getByRole('region', { name: '진 이야기' }).getByRole('link', { name: /진으로 여는/ })).toBeVisible();
    });

    test('글 속 전통주 카드는 우리 술 소개로 가고, 소개에도 이야기가 모임', async ({ page }) => {
        const withLiquor = { ...story, blocks: [{ type: 'ingredient', name: '송화백일주' }] };
        await mockApi(page, { '/story/getDetail': () => ok(withLiquor), '/story/getByDrink': () => ok([withLiquor]) });
        await page.goto('/stories/detail?id=7');
        await page.getByRole('link', { name: /송화백일주.*어떤 술인지 보기/ }).click();
        await expect(page).toHaveURL(/\/liquors\/detail/);
        await expect(page.getByRole('region', { name: '송화백일주 이야기' }).getByRole('link')).toHaveCount(1);
    });

    test('내렸거나 없는 글은 찾지 못했다고 안내', async ({ page }) => {
        await mockApi(page, { '/story/getDetail': () => ({ status: 400, code: 701, body: null }) });
        await page.goto('/stories/detail?id=99');
        await expect(page.getByText('이 글을 찾지 못했어요')).toBeVisible();
    });

    test('에디터가 아니면 글쓰기 화면을 볼 수 없음', async ({ page }) => {
        await mockApi(page, { '/my': loginAs('ROLE_USER') });
        await page.goto('/stories/edit');
        await expect(page.getByText('에디터만 볼 수 있어요')).toBeVisible();
        await page.goto('/stories');
        await expect(page.getByRole('link', { name: '내 정보' })).toBeVisible();
        await expect(page.getByRole('link', { name: '내가 쓴 글' })).toHaveCount(0);
    });

    test('임시 저장한 뒤 이어서 게시', async ({ page }) => {
        const sent: Record<string, unknown>[] = [];
        await mockApi(page, {
            '/my': loginAs('ROLE_EDITOR'),
            '/story/save': ({ json }) => {
                const body = json() as Record<string, unknown>;
                sent.push(body);
                return ok({ id: 7, status: body.isPublished ? 'PUBLISHED' : 'DRAFT' });
            },
        });
        await page.goto('/stories/edit');
        await page.getByRole('button', { name: '게시하기' }).click();
        await expect(page.getByText('제목과 본문을 써야 게시할 수 있어요.')).toBeVisible();
        expect(sent).toHaveLength(0);

        await page.getByLabel('제목', { exact: true }).fill('첫 잔');
        await page.getByLabel('1번째 문단 내용').fill('얼음부터');
        const add = page.getByRole('group', { name: '본문에 더하기' });
        await add.getByRole('button', { name: '술·칵테일 카드' }).click();
        await add.getByLabel('글에 넣을 술이나 칵테일 찾기').fill('진');
        await add.getByRole('button', { name: '진토닉 칵테일' }).click();
        await page.getByRole('button', { name: '2번째 칵테일 카드 위로' }).click();
        await page.getByRole('button', { name: '임시 저장' }).click();
        await expect(page.getByText('임시 저장했어요.')).toBeVisible();
        await expect(page).toHaveURL(/\/stories\/edit\?id=7$/);

        await page.getByRole('button', { name: '게시하기' }).click();
        await expect(page.getByText('게시했어요.')).toBeVisible();
        expect(sent[0]).toMatchObject({ id: null, isPublished: false });
        expect(sent[1]).toMatchObject({
            id: 7,
            isPublished: true,
            blocks: [{ type: 'cocktail', name: '진토닉' }, { type: 'paragraph', text: '얼음부터' }],
        });
    });

    test('저장에 실패하면 쓴 글을 그대로 두고, 나가기 전에 물어봄', async ({ page }) => {
        await mockApi(page, { '/my': loginAs('ROLE_EDITOR'), '/story/save': () => ({ status: 401, body: null }) });
        await page.goto('/stories/edit');
        await page.getByLabel('제목', { exact: true }).fill('첫 잔');
        await page.getByRole('button', { name: '임시 저장' }).click();
        await expect(page.getByText(/로그인이 끝났어요/)).toBeVisible();
        await expect(page.getByLabel('제목', { exact: true })).toHaveValue('첫 잔');

        const menu = page.getByRole('navigation', { name: '주 메뉴' }).getByRole('link', { name: '칵테일' });
        page.once('dialog', (dialog) => dialog.dismiss());
        await menu.click();
        await expect(page).toHaveURL(/\/stories\/edit$/);
        page.once('dialog', (dialog) => dialog.accept());
        await menu.click();
        await expect(page).toHaveURL(/\/cocktails$/);
    });
});
