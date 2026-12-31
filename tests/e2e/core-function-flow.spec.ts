import { expect, test } from '@playwright/test';
import { mockApi, SPECIAL_NAME } from './mockApi';

test.describe('핵심 기능 플로우', () => {
    test.beforeEach(async ({ page }) => {
        await mockApi(page);
    });

    test('홈에서 칵테일 상세로 이동', async ({ page }) => {
        await page.goto('/');

        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();
        await page.getByRole('link', { name: /Read more/i }).first().click();

        await expect(page).toHaveURL(/\/cocktails\/detail\?name=/);
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
        await expect(page.getByRole('heading', { name: /^Ingredients$/i })).toBeVisible();
        await expect(page.getByText('120 mL')).toBeVisible();
    });

    test('특수문자가 든 이름의 상세 화면을 카드와 주소로 열기', async ({ page }) => {
        await page.goto('/cocktails');
        await page.getByRole('link', { name: /Read more/i }).nth(1).click();
        await expect(page.getByRole('heading', { name: SPECIAL_NAME })).toBeVisible();

        await page.reload();
        await expect(page.getByRole('heading', { name: SPECIAL_NAME })).toBeVisible();
    });

    test('재료 상세에서 사용한 칵테일로 이동', async ({ page }) => {
        await page.goto('/ingredients/detail?name=' + encodeURIComponent('진'));

        await expect(page.getByRole('heading', { name: '진', exact: true })).toBeVisible();
        await page.getByRole('link', { name: '진토닉' }).click();

        await expect(page).toHaveURL(/\/cocktails\/detail\?name=/);
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
    });

    test('없는 이름의 상세 화면은 찾을 수 없다고 안내', async ({ page }) => {
        for (const path of ['/cocktails/detail?name=none', '/ingredients/detail?name=none', '/cocktails/detail']) {
            await page.goto(path);
            await expect(page.getByText(/찾을 수 없습니다/)).toBeVisible();
            await expect(page.getByText(/Sample/)).toHaveCount(0);
        }
    });

    test('재료 검색 필터 동작 확인', async ({ page }) => {
        await page.goto('/ingredients');
        await expect(page.getByText('토닉워터', { exact: true })).toBeVisible();

        await page.getByPlaceholder('재료 검색').fill('토닉');

        await expect(page.getByText('토닉워터', { exact: true })).toBeVisible();
        await expect(page.getByText('진', { exact: true })).toHaveCount(0);
    });

    test('칵테일 검색 결과 필터 동작 확인', async ({ page }) => {
        await page.goto('/cocktails');
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();

        await page.getByPlaceholder('칵테일 검색').fill('콜라');

        await expect(page.getByText(SPECIAL_NAME)).toBeVisible();
        await expect(page.getByText('진토닉', { exact: true })).toHaveCount(0);
    });

    test('목록이 비면 샘플 대신 빈 상태 안내', async ({ page }) => {
        const empty = () => ({ status: 200, body: [] });
        await mockApi(page, {
            '/banner/getAllBanner': empty,
            '/cocktail/getAll': empty,
            '/ingredient/getAll': empty,
        });

        for (const path of ['/', '/cocktails', '/ingredients', '/myingredients']) {
            await page.goto(path);
            await expect(page.getByText(/등록된 내용이 없습니다/)).toBeVisible();
            await expect(page.getByText(/Sample/)).toHaveCount(0);
        }
    });

    test('API가 실패하면 샘플 대신 오류 안내', async ({ page }) => {
        const fail = () => ({ status: 500, body: null });
        await mockApi(page, {
            '/cocktail/getAll': fail,
            '/cocktail/getDetail': fail,
            '/ingredient/getAll': fail,
            '/ingredient/getDetail': fail,
        });

        for (const path of [
            '/',
            '/cocktails',
            '/ingredients',
            '/myingredients',
            '/cocktails/detail?name=a',
            '/ingredients/detail?name=a',
        ]) {
            await page.goto(path);
            await expect(page.getByText(/불러오지 못했습니다/).first()).toBeVisible();
            await expect(page.getByText(/Sample|HTTP error/)).toHaveCount(0);
        }
    });

    test('칵테일 등록 정보를 불러오지 못해도 목록은 표시', async ({ page }) => {
        await mockApi(page, { '/cocktail/glass': () => ({ status: 500, body: null }) });

        await page.goto('/cocktails');

        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();
        await expect(page.getByText(/칵테일 등록 정보: 불러오지 못했습니다/)).toBeVisible();
    });

    test('회원가입 폼 유효성 검사 플로우', async ({ page }) => {
        // 로그인 상태 확인 요청은 화면이 입력을 받을 준비가 된 뒤에 나감
        const ready = page.waitForRequest('**/back/my');
        await page.goto('/join');
        await ready;

        const nameInput = page.locator('input[name="name"]');
        const emailInput = page.locator('input[name="email"]');
        const passwordInput = page.locator('input[name="password"]');
        const submitButton = page.locator('button[type="submit"]');

        await expect(submitButton).toBeDisabled();

        await nameInput.fill('sample-user');
        await emailInput.fill('not-an-email');
        await passwordInput.fill('Abcdef1!');
        await expect(submitButton).toBeDisabled();

        await emailInput.fill('user@example.com');
        await expect(submitButton).toBeEnabled();
    });

    test('내 재료를 고르면 추천 칵테일을 표시', async ({ page }) => {
        await page.goto('/myingredients');
        await page.getByText('진', { exact: true }).click();
        await page.getByRole('link', { name: '칵테일 추천 보기' }).click();

        await expect(page).toHaveURL(/\/myingredients\/fitCocktail\?checkedIngredients=/);
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();

        await page.getByRole('button', { name: '재료 조회' }).click();
        await page.getByRole('link', { name: '토닉워터 상세 보기' }).click();

        await expect(page).toHaveURL(/\/ingredients\/detail\?name=/);
        await expect(page.getByRole('heading', { name: '토닉워터' })).toBeVisible();
    });

    test('로그인 화면 기본 입력 처리', async ({ page }) => {
        await page.goto('/login');

        const usernameInput = page.getByPlaceholder('Email');
        const passwordInput = page.getByPlaceholder('Password');
        const loginButton = page.getByRole('button', { name: 'Log In' });

        await expect(usernameInput).toBeVisible();
        await expect(passwordInput).toBeVisible();
        await expect(loginButton).toBeVisible();

        await usernameInput.fill('user@example.com');
        await passwordInput.fill('Passw0rd!');
    });
});
