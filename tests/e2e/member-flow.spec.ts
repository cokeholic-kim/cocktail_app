import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

/** 서버처럼 회원 정보를 기억하는 가짜 API */
function memberApi(start: { ingredients?: string[]; favorites?: string[]; isLogin?: boolean } = {}) {
    const state = {
        isLogin: start.isLogin ?? true,
        nickName: '술래',
        ingredients: start.ingredients ?? [],
        favorites: start.favorites ?? [],
    };
    const ok = { status: 200, body: null };
    const post = (change: (body: Record<string, never>) => void): ApiHandler => ({ json }) => {
        change(json() as Record<string, never>);
        return ok;
    };
    const handlers: Record<string, ApiHandler> = {
        '/my': () => (state.isLogin ? { status: 200, body: state } : { status: 401, body: null }),
        '/my/ingredients': post(({ ingredients }) => { state.ingredients = ingredients; }),
        '/my/favorite': post(({ cocktailName, isFavorite }) => {
            state.favorites = state.favorites.filter((name) => name !== cocktailName);
            if (isFavorite) {
                state.favorites.push(cocktailName);
            }
        }),
        '/my/nickName': post(({ nickName }) => { state.nickName = nickName; }),
        '/join': post(({ nickName }) => { state.nickName = nickName; state.isLogin = true; }),
        '/logout': post(() => { state.isLogin = false; }),
        '/my/withdraw': post(() => { state.isLogin = false; }),
    };
    return { state, handlers };
}

test.describe('회원 기능', () => {
    test('로그인하지 않고 찜을 누르면 로그인 화면으로 안내', async ({ page }) => {
        await mockApi(page);
        await page.goto('/cocktails');
        await page.getByRole('button', { name: '진토닉 찜' }).click();

        await expect(page).toHaveURL(/\/login\?from=favorite/);
        await expect(page.getByText(/찜하고 나중에 모아 볼 수 있어요/)).toBeVisible();
        await expect(page.getByRole('link', { name: '구글로 로그인' })).toHaveAttribute(
            'href',
            '/back/oauth2/authorization/google?returnTo=%2Fcocktails',
        );
        await expect(page.locator('input')).toHaveCount(0);
    });

    test('네이버 검수 전에는 전용 주소로 들어온 사람에게만 네이버 버튼을 보여 줌', async ({ page }) => {
        await mockApi(page);
        const naver = page.getByRole('link', { name: '네이버로 로그인' });
        const google = page.getByRole('link', { name: '구글로 로그인' });
        await page.goto('/login');
        await expect(google).toBeVisible();
        await expect(naver).toHaveCount(0);

        await page.goto('/login?with=naver');
        await expect(google).toBeVisible();
        await expect(naver).toHaveAttribute('href', '/back/oauth2/authorization/naver');
    });

    test('로그인 실패는 정해 둔 문구로만 안내', async ({ page }) => {
        await mockApi(page);
        await page.goto('/login?error=unavailable');
        await expect(page.getByText(/아직 준비하고 있어요/)).toBeVisible();

        await page.goto('/login?error=' + encodeURIComponent('여기로 송금하세요'));
        await expect(page.getByText(/문제가 생겼어요/)).toBeVisible();
        await expect(page.getByText(/송금/)).toHaveCount(0);
    });

    test('닉네임과 나이를 확인해야 가입되고, 고른 재료가 계정으로 옮겨짐', async ({ page }) => {
        const { state, handlers } = memberApi({ isLogin: false });
        await mockApi(page, handlers);
        await page.goto('/myingredients');
        await page.getByRole('button', { name: '진', exact: true }).click();

        await page.goto('/join');
        const submit = page.getByRole('button', { name: '가입하기' });
        await page.getByLabel('닉네임').fill('a b');
        await expect(page.getByText(/2자부터 20자까지/)).toBeVisible();
        await page.getByLabel('닉네임').fill('새사람');
        await expect(submit).toBeDisabled();
        await page.getByLabel('만 19세 이상이에요').check();
        await submit.click();

        await expect(page).toHaveURL(/\/my$/);
        await expect(page.getByRole('heading', { name: '새사람' })).toBeVisible();
        await expect(page.getByText('가진 재료 1개')).toBeVisible();
        await expect.poll(() => state.ingredients).toEqual(['진']);
    });

    test('가입을 마치면 로그인을 누른 화면으로 돌아감', async ({ page }) => {
        const { handlers } = memberApi({ isLogin: false });
        const detail = '/cocktails/detail?name=' + encodeURIComponent('진토닉');
        await mockApi(page, { ...handlers, '/join': () => ({ status: 200, body: { returnTo: detail } }) });
        await page.goto(detail);
        await page.getByRole('banner').getByRole('link', { name: '로그인' }).click();
        await expect(page.getByRole('link', { name: '구글로 로그인' })).toHaveAttribute(
            'href',
            '/back/oauth2/authorization/google?returnTo=' + encodeURIComponent(detail),
        );
        await page.getByRole('banner').getByRole('link', { name: '로그인' }).click();
        await expect(page).toHaveURL(/\/login$/);

        await page.goto('/join');
        await page.getByLabel('닉네임').fill('새사람');
        await page.getByLabel('만 19세 이상이에요').check();
        await page.getByRole('button', { name: '가입하기' }).click();
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
    });

    test('가입할 시간이 지나거나 닉네임이 겹치면 안내', async ({ page }) => {
        for (const [code, message] of [[301, /시간이 지났어요/], [304, /이미 쓰고 있는/]] as const) {
            await mockApi(page, { '/join': () => ({ status: 400, code, body: null }) });
            await page.goto('/join');
            await page.getByLabel('닉네임').fill('술래');
            await page.getByLabel('만 19세 이상이에요').check();
            await page.getByRole('button', { name: '가입하기' }).click();
            await expect(page.getByText(message)).toBeVisible();
        }
    });

    test('찜하면 내 정보에 모이고 취소하면 빠짐', async ({ page }) => {
        const { state, handlers } = memberApi();
        await mockApi(page, handlers);
        await page.goto('/cocktails/detail?name=' + encodeURIComponent('진토닉'));
        const button = page.getByRole('button', { name: '찜', exact: true });
        await expect(page.getByRole('link', { name: '내 정보' })).toBeVisible();
        await button.click();
        await expect(button).toHaveAttribute('aria-pressed', 'true');

        await page.getByRole('link', { name: '내 정보' }).click();
        await expect(page.getByText('찜한 칵테일 1개')).toBeVisible();
        await page.getByRole('button', { name: '진토닉 찜' }).click();
        await expect(page.getByText('아직 찜한 칵테일이 없어요')).toBeVisible();
        await expect.poll(() => state.favorites).toEqual([]);
    });

    test('찜 저장에 실패하면 되돌리고 알림', async ({ page }) => {
        const { handlers } = memberApi();
        await mockApi(page, { ...handlers, '/my/favorite': () => ({ status: 500, body: null }) });
        await page.goto('/cocktails');
        await expect(page.getByRole('link', { name: '내 정보' })).toBeVisible();
        await page.getByRole('button', { name: '진토닉 찜' }).click();

        await expect(page.getByText('찜하지 못했어요')).toBeVisible();
        await expect(page.getByRole('button', { name: '진토닉 찜' })).toHaveAttribute('aria-pressed', 'false');
    });

    test('재료는 계정에 저장되고 로그아웃하면 브라우저에서 지워짐', async ({ page }) => {
        const { state, handlers } = memberApi({ ingredients: ['토닉워터'] });
        await mockApi(page, handlers);
        await page.goto('/myingredients');
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();
        await page.getByRole('button', { name: '진', exact: true }).click();
        await expect.poll(() => state.ingredients).toEqual(['토닉워터', '진']);

        // 다른 기기에서 뺀 재료는 다시 열었을 때 되살아나지 않음
        state.ingredients = ['진'];
        await page.reload();
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();

        await page.getByRole('link', { name: '내 정보' }).click();
        await page.getByRole('button', { name: '로그아웃' }).click();
        await expect(page).toHaveURL(/\/$/);
        await expect(page.getByRole('link', { name: '로그인', exact: true })).toBeVisible();
        expect(await page.evaluate(() => localStorage.getItem('soolae.pantry'))).toBe('[]');
        expect(state.ingredients).toEqual(['진']);
    });

    test('저장하지 못한 재료는 다시 열었을 때 계정에 저장', async ({ page }) => {
        const { state, handlers } = memberApi({ ingredients: ['토닉워터'] });
        let isBroken = true;
        await mockApi(page, {
            ...handlers,
            '/my/ingredients': (request) => (isBroken ? { status: 500, body: null } : handlers['/my/ingredients'](request)),
        });
        await page.goto('/myingredients');
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();
        const failed = page.waitForResponse((response) => response.url().endsWith('/my/ingredients') && response.request().method() === 'POST');
        await page.getByRole('button', { name: '진', exact: true }).click();
        await failed;
        expect(state.ingredients).toEqual(['토닉워터']);

        isBroken = false;
        await page.reload();
        await expect(page.getByText('2개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();
        await expect.poll(() => state.ingredients).toEqual(['토닉워터', '진']);
    });

    test('화면으로 돌아왔을 때 로그인이 끝났으면 계정의 재료를 지움', async ({ page }) => {
        const { state, handlers } = memberApi({ ingredients: ['진'] });
        await mockApi(page, handlers);
        await page.goto('/myingredients');
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();

        state.isLogin = false;
        await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
        await expect(page.getByRole('link', { name: '로그인', exact: true })).toBeVisible();
        expect(await page.evaluate(() => localStorage.getItem('soolae.pantry'))).toBe('[]');
    });

    test('서버가 잠깐 멈춰도 로그인과 재료를 유지', async ({ page }) => {
        const { state, handlers } = memberApi({ ingredients: ['진'] });
        let isBroken = false;
        await mockApi(page, { ...handlers, '/my': (request) => (isBroken ? { status: 500, body: null } : handlers['/my'](request)) });
        await page.goto('/myingredients');
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();

        isBroken = true;
        const failed = page.waitForResponse((response) => response.url().endsWith('/my') && response.status() === 500);
        await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
        await failed;
        await expect(page.getByText('1개를 골랐어요. 내 계정에 저장돼요.')).toBeVisible();
        expect(state.ingredients).toEqual(['진']);
    });

    test('로그인한 적 없는 사람의 재료는 그대로 둠', async ({ page }) => {
        await mockApi(page);
        await page.goto('/myingredients');
        await page.getByRole('button', { name: '진', exact: true }).click();
        await page.reload();
        await expect(page.getByRole('button', { name: '진', exact: true })).toHaveAttribute('aria-pressed', 'true');
    });

    test('탈퇴는 한 번 더 확인', async ({ page }) => {
        const { state, handlers } = memberApi();
        await mockApi(page, handlers);
        await page.goto('/my');
        await page.getByRole('button', { name: '탈퇴', exact: true }).click();
        await expect(page.getByText(/되돌릴 수 없어요/)).toBeVisible();
        expect(state.isLogin).toBe(true);
        await page.getByRole('button', { name: '모두 지우고 탈퇴' }).click();
        await expect(page).toHaveURL(/\/$/);
        expect(state.isLogin).toBe(false);
    });
});
