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
    '/ingredients',
    '/ingredients/detail?name=%EC%A7%84',
    '/myingredients',
    '/login',
    '/join',
    '/my',
    '/privacy',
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
