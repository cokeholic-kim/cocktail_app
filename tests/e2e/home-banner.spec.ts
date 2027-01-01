import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test.describe('홈 배너', () => {
    test.beforeEach(async ({ page }) => {
        await mockApi(page);
        await page.goto('/');
    });

    test('옆으로 넘기며 여러 배너를 보고 누르면 그 화면으로 이동', async ({ page }) => {
        const banner = page.getByRole('region', { name: '배너' });
        await expect(banner.getByRole('heading', { name: /집에 있는 재료로/ })).toBeVisible();
        await banner.getByRole('button', { name: '다음 배너' }).click();
        await expect(banner.getByText('2 / 5')).toBeVisible();
        // 보이지 않는 배너의 링크는 키보드와 화면 읽기에서도 빠짐
        await expect(banner.locator('a')).toHaveCount(5);
        await expect(banner.locator('[inert] a')).toHaveCount(4);
        await expect(banner.locator('[inert]', { hasText: '한 잔 골라 받기' })).toHaveCount(0);
        await banner.getByRole('button', { name: '이전 배너' }).click();
        await banner.getByRole('button', { name: '이전 배너' }).click();
        await expect(banner.getByText('5 / 5')).toBeVisible();
        await banner.getByRole('link', { name: '칵테일 둘러보기' }).click();
        await expect(page).toHaveURL(/\/cocktails$/);
    });

    test('저절로 넘어가고, 멈추면 그 자리에 있음', async ({ page }) => {
        const banner = page.getByRole('region', { name: '배너' });
        await expect(banner.getByText('2 / 5')).toBeVisible();
        await banner.getByRole('button', { name: '배너 멈추기' }).click();
        await page.waitForTimeout(6500);
        await expect(banner.getByText('2 / 5')).toBeVisible();
    });
});
