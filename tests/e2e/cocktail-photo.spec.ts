import { readFileSync } from 'node:fs';
import { expect, test } from '@playwright/test';
import { ginTonic, mockApi } from './mockApi';

const mojito = { ...ginTonic, cocktailName: '모히토', imagePath: '/file/cocktails/mojito.jpg' };
const ok = (body: unknown) => ({ status: 200, body });

test.beforeEach(async ({ page }) => {
    await mockApi(page, {
        '/cocktail/getAll': () => ok([mojito, ginTonic]),
        '/cocktail/getDetail': () => ok(mojito),
    });
    // 개발 서버에는 html/file/ 이 없어 저장소의 파일로 답함
    await page.route('**/file/cocktails/*', (route) =>
        route.fulfill({ contentType: 'image/jpeg', body: readFileSync(`.${new URL(route.request().url()).pathname}`) }),
    );
});

test('사진이 있는 칵테일은 사진과 출처, 재료 비율 그림을 함께 보여 줍니다', async ({ page }) => {
    await page.goto(`/cocktails/detail?name=${encodeURIComponent('모히토')}`);

    await expect(page.getByRole('img', { name: '모히토', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /Ralf Roletschek/ })).toHaveAttribute('href', /RalfR-WLC-0067\.jpg$/);
    await expect(page.getByRole('link', { name: 'CC BY-SA 3.0' })).toBeVisible();
    await expect(page.getByRole('img', { name: '모히토 재료 비율 그림' })).toBeVisible();
});

test('우리 술로 바꾼 레시피는 원래 사진 대신 재료 비율 그림을 보여 줍니다', async ({ page }) => {
    const query = new URLSearchParams({ name: '모히토', swap: '송화백일주' });
    await page.goto(`/cocktails/detail?${query}`);

    await expect(page.getByRole('img', { name: '모히토 재료 비율 그림' })).toBeVisible();
    await expect(page.getByRole('img', { name: '모히토', exact: true })).toHaveCount(0);
});

test('목록에서 사진이 카드를 채웁니다', async ({ page }) => {
    await page.goto('/cocktails');

    const photo = page.locator('img[src="/file/cocktails/mojito.jpg"]').first();
    await expect(photo).toBeVisible();
    expect((await photo.boundingBox())?.height).toBeGreaterThan(180);
});

test('꼬리말의 사진 출처에서 모든 사진의 찍은 사람과 사용 조건을 봅니다', async ({ page }) => {
    await page.goto('/cocktails');
    await page.getByRole('link', { name: '사진 출처' }).click();

    await expect(page.getByRole('heading', { name: '사진 출처', level: 1 })).toBeVisible();
    await expect(page.getByRole('link', { name: /Ralf Roletschek/ })).toHaveCount(14);
});
