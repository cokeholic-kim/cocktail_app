import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

test('우리 술을 골라 이야기를 읽고 바꾼 레시피와 원래 레시피를 오갑니다', async ({ page }) => {
    await mockApi(page);
    await page.goto('/liquors');
    await page.getByRole('group', { name: '종류' }).getByRole('button', { name: '증류주' }).click();
    await expect(page.getByText('우리 술 1가지')).toBeVisible();

    await page.getByRole('link', { name: /송화백일주 전북 완주/ }).click();
    await expect(page.getByText('모악산에서 이어 온 술입니다.')).toBeVisible();
    await expect(page.getByRole('link', { name: /송화 토닉/ })).toBeVisible();

    await page.getByRole('link', { name: /진토닉 진 대신 송화백일주로/ }).click();
    await expect(page.getByText('진 대신 송화백일주로 바꾼 레시피')).toBeVisible();
    const ingredients = page.getByRole('region', { name: '재료' });
    await expect(ingredients.getByRole('link', { name: '송화백일주' })).toBeVisible();

    await page.getByRole('link', { name: '원래 레시피 보기' }).click();
    await expect(ingredients.getByRole('link', { name: '진', exact: true })).toBeVisible();
    await expect(page.getByRole('link', { name: /진 대신 송화백일주로/ })).toBeVisible();
});

test('전통주 정보를 받지 못해도 홈과 칵테일 화면은 그대로 나옵니다', async ({ page }) => {
    await mockApi(page, { '/liquor/getAll': () => ({ status: 500, body: null }) });
    await page.goto('/');
    await expect(page.getByRole('heading', { name: '칵테일 둘러보기' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '우리 술 칵테일' })).toHaveCount(0);

    await page.goto(`/cocktails/detail?name=${encodeURIComponent('진토닉')}&swap=${encodeURIComponent('송화백일주')}`);
    await expect(page.getByRole('heading', { name: '진토닉', level: 1 })).toBeVisible();
});
