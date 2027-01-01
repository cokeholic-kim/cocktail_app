import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('컴퓨터에서는 공유를 누르면 주소를 복사함', async ({ page, context }) => {
    await context.grantPermissions(['clipboard-read', 'clipboard-write']);
    await mockApi(page);
    const query = `?name=${encodeURIComponent('진토닉')}&swap=${encodeURIComponent('송화백일주')}`;
    await page.goto(`/cocktails/detail${query}`);
    await expect(page).toHaveTitle('진토닉 레시피와 만드는 법 | 술래');
    await page.getByRole('button', { name: '공유' }).click();
    await expect(page.getByText('주소를 복사했어요.')).toBeVisible();
    const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
    expect(copied.pathname).toBe('/cocktails/detail');
    expect(Object.fromEntries(copied.searchParams)).toEqual({ name: '진토닉', swap: '송화백일주' });
});

test('휴대폰에서는 앱을 고르는 창을 열고, 창을 닫으면 아무 말도 하지 않음', async ({ browser }) => {
    const context = await browser.newContext({ hasTouch: true, isMobile: true, viewport: { width: 390, height: 800 } });
    const page = await context.newPage();
    await page.addInitScript(() => {
        Object.defineProperty(navigator, 'share', {
            value: (data: ShareData) => {
                document.documentElement.dataset.shared = data.title;
                return Promise.reject(new DOMException('', 'AbortError'));
            },
        });
    });
    await mockApi(page);
    await page.goto('/liquors/detail?name=' + encodeURIComponent('청명주'));
    await page.getByRole('button', { name: '공유' }).click();
    await expect(page.locator('html')).toHaveAttribute('data-shared', '청명주');
    await expect(page.getByText(/복사/)).toHaveCount(0);
    await context.close();
});

test('재료로 찾기에서 가진 우리 술로 바꿔 만들 칵테일을 보여 줌', async ({ page }) => {
    await mockApi(page);
    await page.goto('/liquors/detail?name=' + encodeURIComponent('송화백일주'));
    await page.getByRole('button', { name: '내 재료에 추가' }).click();
    await page.goto('/myingredients');
    await page.getByRole('button', { name: '토닉워터', exact: true }).click();
    const swapped = page.getByRole('link', { name: /진토닉 진 대신 송화백일주로/ });
    await expect(swapped).toBeVisible();
    await swapped.click();
    await expect(page.getByText('진 대신 송화백일주로 바꾼 레시피')).toBeVisible();
});
