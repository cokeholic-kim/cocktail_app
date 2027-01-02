import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

const CRASH_HINTS = ['application error', 'hydration', 'minified React error'];

const criticalPaths = [
    '/',
    '/cocktails',
    '/cocktails/detail?name=%EC%A7%84%ED%86%A0%EB%8B%89',
    '/liquors',
    '/liquors/detail?name=%EC%B2%AD%EB%AA%85%EC%A3%BC',
    '/recipes',
    '/recipes/detail?id=1',
    '/recipes/edit',
    '/my/recipes',
    '/my/news',
    '/drinks',
    '/drinks/detail?id=33',
    '/drinks/edit',
    '/my/tastings',
    '/members/detail?nickName=%EC%88%A0%EA%BE%BC',
    '/ingredients',
    '/ingredients/detail?name=%EC%A7%84',
    '/myingredients',
    '/login',
    '/join',
    '/my',
    '/privacy',
    '/terms',
];

test.describe('핵심 경로 접근성 스모크', () => {
    for (const path of criticalPaths) {
        test(`기본 경로 ${path} 로드`, async ({ page }) => {
            await mockApi(page);
            const response = await page.goto(path, { waitUntil: 'domcontentloaded' });

            const status = response?.status() ?? 200;
            expect([200, 204, 301, 302, 307, 308]).toContain(status);

            await expect(page.locator('body')).toBeVisible();

            const text = (await page.textContent('body')) ?? '';
            const lowered = text.toLowerCase();

            for (const hint of CRASH_HINTS) {
                expect(lowered.includes(hint)).toBeFalsy();
            }

            await page.screenshot({ path: `test-results/${path.replace(/[^A-Za-z]/g, '_')}-smoke.png` });
        });
    }
});

test('휴대폰 아래 메뉴는 다섯 칸이고 나머지는 꼬리말에 있음', async ({ page }) => {
    await page.setViewportSize({ width: 360, height: 740 });
    await mockApi(page);
    await page.goto('/');

    const bottomMenu = page.getByRole('navigation', { name: '아래 메뉴', exact: true });
    await expect(bottomMenu.getByRole('link')).toHaveText(['홈', '재료 찾기', '칵테일', '술', '한 잔 추천']);
    await expect(page.getByRole('navigation', { name: '꼬리말 메뉴' }).getByRole('link')).toHaveText(['이야기']);
});

test('한 메뉴에 묶인 목록은 탭으로 오가고, 상세 화면에는 탭이 없음', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    const menu = page.getByRole('navigation', { name: '주 메뉴' });
    await menu.getByRole('link', { name: '술', exact: true }).click();

    const tabs = page.getByRole('navigation', { name: '술 안의 화면' });
    await expect(tabs.getByRole('link')).toHaveText(['우리 술', '술 노트', '이달의 우리 술']);
    await tabs.getByRole('link', { name: '술 노트' }).click();
    await expect(page.getByRole('heading', { name: '술 노트', level: 1 })).toBeVisible();
    await expect(tabs.getByRole('link', { name: '술 노트' })).toHaveAttribute('aria-current', 'page');
    await expect(menu.getByRole('link', { name: '술', exact: true })).toHaveAttribute('aria-current', 'page');

    await page.goto('/drinks/detail?id=33');
    await expect(menu.getByRole('link', { name: '술', exact: true })).toHaveAttribute('aria-current', 'page');
    await expect(tabs).toHaveCount(0);
});

test('아직 글이 없는 자리는 칵테일 목록 아래에 있음', async ({ page }) => {
    await mockApi(page, {
        '/note/getAll': () => ({ status: 200, body: { notes: [], hasMore: false } }),
        '/recipe/getPopular': () => ({ status: 200, body: [] }),
    });
    await page.goto('/');
    await expect(page.getByText('첫 레시피를 기다리고 있어요')).toBeVisible();
    await expect(page.getByRole('heading', { level: 2 }).filter({ hasText: /둘러보기|새 테이스팅|요즘 인기/ })).toHaveText([
        '칵테일 둘러보기',
        '새 테이스팅 노트',
        '요즘 인기 있는 회원 레시피',
    ]);
});
