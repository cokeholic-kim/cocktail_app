import { expect, test } from '@playwright/test';
import { ginTonic, mockApi, SPECIAL_NAME } from './mockApi';

test.describe('핵심 기능 플로우', () => {
    test.beforeEach(async ({ page }) => {
        await mockApi(page);
    });

    test('홈에서 칵테일 상세로 이동', async ({ page }) => {
        await page.goto('/');

        await page.getByRole('link', { name: /^진토닉 12도/ }).click();

        await expect(page).toHaveURL(/\/cocktails\/detail\?name=/);
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
        await expect(page.getByRole('heading', { name: '재료', exact: true })).toBeVisible();
        await expect(page.getByText('120 mL', { exact: true })).toBeVisible();
        await expect(page.getByText('잔에 바로 붓기')).toBeVisible();

        await page.getByRole('button', { name: '2잔' }).click();
        await expect(page.getByText('240 mL', { exact: true })).toBeVisible();
    });

    test('특수문자가 든 이름의 상세 화면을 카드와 주소로 열기', async ({ page }) => {
        await page.goto('/cocktails');
        await page.getByRole('link', { name: SPECIAL_NAME }).click();
        await expect(page.getByRole('heading', { name: SPECIAL_NAME })).toBeVisible();

        await page.reload();
        await expect(page.getByRole('heading', { name: SPECIAL_NAME })).toBeVisible();
    });

    test('재료 상세에서 사용한 칵테일로 이동', async ({ page }) => {
        await page.goto('/ingredients/detail?name=' + encodeURIComponent('진'));

        await expect(page.getByRole('heading', { name: '진', exact: true })).toBeVisible();
        await page.getByRole('link', { name: /^진토닉 12도/ }).click();

        await expect(page).toHaveURL(/\/cocktails\/detail\?name=/);
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
    });

    test('없는 이름의 상세 화면은 찾을 수 없다고 안내', async ({ page }) => {
        for (const path of ['/cocktails/detail?name=none', '/ingredients/detail?name=none', '/cocktails/detail']) {
            await page.goto(path);
            await expect(page.getByText(/찾지 못했어요|찾는 이름이 없어요/)).toBeVisible();
            await expect(page.getByText(/Sample/)).toHaveCount(0);
        }
    });

    test('재료 검색 필터 동작 확인', async ({ page }) => {
        await page.goto('/ingredients');
        await expect(page.getByText('토닉워터', { exact: true })).toBeVisible();

        await page.getByLabel('재료 이름으로 찾기').fill('토닉');

        await expect(page.getByText('토닉워터', { exact: true })).toBeVisible();
        await expect(page.getByText('진', { exact: true })).toHaveCount(0);
    });

    test('칵테일 검색 결과 필터 동작 확인', async ({ page }) => {
        await page.goto('/cocktails');
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();

        await page.getByLabel('칵테일 이름이나 재료로 찾기').fill('콜라');

        await expect(page.getByText(SPECIAL_NAME)).toBeVisible();
        await expect(page.getByText('진토닉', { exact: true })).toHaveCount(0);
        await expect(page).toHaveURL(/\?q=/);

        // 상세를 보고 돌아와도 검색어가 남아 있음
        await page.getByRole('link', { name: SPECIAL_NAME }).click();
        await expect(page.getByRole('heading', { name: SPECIAL_NAME })).toBeVisible();
        await page.goBack();
        await expect(page.getByLabel('칵테일 이름이나 재료로 찾기')).toHaveValue('콜라');

        // 메뉴를 다시 누르면 처음 상태로 돌아감
        await page.getByRole('link', { name: '칵테일', exact: true }).first().click();
        await expect(page.getByLabel('칵테일 이름이나 재료로 찾기')).toHaveValue('');

        await page.getByRole('button', { name: '25도 초과' }).click();
        await expect(page.getByText('조건에 맞는 칵테일이 없어요')).toBeVisible();
        await page.getByRole('button', { name: '조건 모두 지우기' }).click();
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();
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
            await expect(page.getByText(/정보를 준비하고 있어요/)).toBeVisible();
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
            await expect(page.getByText(/불러오지 못했어요/).first()).toBeVisible();
            await expect(page.getByText(/Sample|HTTP error/)).toHaveCount(0);
        }
    });

    test('등록 단추는 로그인했을 때만 보이고, 등록 정보가 없어도 목록은 표시', async ({ page }) => {
        await page.goto('/cocktails');
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();
        await expect(page.getByRole('button', { name: '내 칵테일 등록' })).toHaveCount(0);

        await mockApi(page, { '/my': () => ({ status: 200, body: {} }) });
        await page.reload();
        await page.getByRole('button', { name: '내 칵테일 등록' }).click();
        await expect(page.getByRole('dialog', { name: '내 칵테일 등록' })).toBeVisible();
        await page.keyboard.press('Escape');
        await expect(page.getByRole('dialog')).toHaveCount(0);

        await mockApi(page, {
            '/my': () => ({ status: 200, body: {} }),
            '/cocktail/glass': () => ({ status: 500, body: null }),
        });
        await page.reload();
        await expect(page.getByText('진토닉', { exact: true })).toBeVisible();
        await expect(page.getByText(/등록에 필요한 정보를 불러오지 못했어요/)).toBeVisible();
    });

    test('내 재료를 고르면 만들 수 있는 칵테일을 표시하고 기억', async ({ page }) => {
        await page.goto('/myingredients');
        await page.getByRole('button', { name: '진', exact: true }).click();
        await expect(page.getByText('토닉워터 하나면 2잔 더')).toBeVisible();

        await page.getByRole('button', { name: '토닉워터 추가' }).click();
        await expect(page.getByText('지금 만들 수 있는 2잔')).toBeVisible();

        await page.reload();
        await expect(page.getByText('지금 만들 수 있는 2잔')).toBeVisible();
        await page.getByRole('link', { name: '진토닉' }).click();
        await expect(page.getByRole('heading', { name: '진토닉' })).toBeVisible();
    });

    test('휴대폰에서는 재료 고르기와 결과를 나눠 표시', async ({ page }) => {
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/myingredients');
        await page.getByRole('button', { name: '진', exact: true }).click();
        await page.getByRole('button', { name: '토닉워터', exact: true }).click();
        await page.getByRole('link', { name: '만들 수 있는 2잔 보기' }).click();
        await expect(page.getByText('지금 만들 수 있는 2잔')).toBeVisible();

        await page.goBack();
        await expect(page.getByRole('button', { name: '진', exact: true })).toHaveAttribute('aria-pressed', 'true');
    });

    test('칵테일 목록은 스크롤하면 이어서 나오고 돌아와도 보던 자리를 유지', async ({ page }) => {
        const cocktails = Array.from({ length: 60 }, (_, index) => ({
            ...ginTonic,
            cocktailName: `칵테일 ${index + 1}번`,
        }));
        await mockApi(page, {
            '/cocktail/getAll': () => ({ status: 200, body: cocktails }),
            '/cocktail/getDetail': ({ name }) => ({
                status: 200,
                body: cocktails.find(({ cocktailName }) => cocktailName === name),
            }),
        });
        await page.setViewportSize({ width: 390, height: 844 });
        await page.goto('/cocktails');
        const cards = page.getByRole('link', { name: /^칵테일 \d+번/ });
        await expect(cards.first()).toBeVisible();
        expect(await cards.count()).toBeLessThan(60);

        // 끝까지 내리면 모두 나오고 꼬리말에 닿음
        await expect(async () => {
            await page.mouse.wheel(0, 3000);
            await expect(cards).toHaveCount(60, { timeout: 300 });
        }).toPass();
        await page.getByText('지나친 음주는').scrollIntoViewIfNeeded();
        await expect(page.getByText('지나친 음주는')).toBeInViewport();

        const target = page.getByRole('link', { name: /^칵테일 41번/ });
        await target.scrollIntoViewIfNeeded();
        await target.click();
        await expect(page.getByRole('heading', { name: '칵테일 41번' })).toBeVisible();
        await page.goBack();
        await expect(target).toBeInViewport();
    });

    test('재료를 분류로 골라 보기', async ({ page }) => {
        await page.goto('/ingredients');
        await page.getByRole('button', { name: '독한 술' }).click();
        await expect(page.getByRole('link', { name: /^진/ })).toBeVisible();
        await expect(page.getByRole('link', { name: /^토닉워터/ })).toHaveCount(0);
    });
});
