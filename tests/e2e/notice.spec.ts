import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('꼬리말에서 처리방침과 약관을 열 수 있고, 두 화면 모두 문의 주소가 있음', async ({ page }) => {
    await mockApi(page);
    await page.goto('/');
    for (const name of ['개인정보 처리방침', '이용약관']) {
        await page.getByRole('contentinfo').getByRole('link', { name }).click();
        await expect(page.getByRole('heading', { level: 1, name })).toBeVisible();
        // 문의 주소를 정하기 전에는 공개하지 않도록 비어 있으면 실패함
        await expect(page.locator('main a[href^="mailto:"]')).toHaveAttribute('href', /^mailto:[^@\s]+@[^@\s]+\.[^@\s]+$/);
    }
});

test('가입 화면에서 약관을 열어도 적던 닉네임이 남아 있음', async ({ page }) => {
    await mockApi(page);
    await page.goto('/join');
    await page.getByLabel('닉네임').fill('새사람');
    const opened = page.waitForEvent('popup');
    await page.locator('main').getByRole('link', { name: '이용약관' }).click();
    await expect((await opened).getByRole('heading', { level: 1, name: '이용약관' })).toBeVisible();
    await expect(page.getByLabel('닉네임')).toHaveValue('새사람');
});
