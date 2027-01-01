import { expect, test } from '@playwright/test';
import { mockApi } from './mockApi';

const image = '/assets/questionMark.png';
const lime = { ingredientName: '라임', enName: 'Lime', category: 'Fruit', imagePath: image, usedCocktail: [] };
const gin = { ...lime, ingredientName: '진', enName: 'Gin', category: 'AlchoholStrong' };
const gimlet = {
    cocktailName: '김렛',
    proof: 26,
    glass: 'MARTINI',
    method: 'SHAKE',
    garnish: null,
    description: null,
    imagePath: image,
    status: 'ADMIN_REGISTERED',
    ingredients: ['진', '라임 주스'].map((ingredientName) => ({ ingredientName, volume: 30, unit: 'mL', imagePath: image })),
};
const ok = (body: unknown) => () => ({ status: 200, body });

test.use({ viewport: { width: 390, height: 664 } });

test('라임만 있어도 라임 주스가 들어가는 칵테일을 찾고 준비하는 법을 알려 줌', async ({ page }) => {
    await mockApi(page, { '/ingredient/getAll': ok([gin, lime]), '/cocktail/getAll': ok([gimlet]) });
    await page.goto('/myingredients');
    const common = page.getByRole('region', { name: '집에 흔한 재료' });
    await common.getByRole('button', { name: '라임' }).click();
    await expect(page.getByRole('link', { name: '하나만 더 있으면 되는 칵테일 보기' })).toBeVisible();

    await page.getByRole('button', { name: '진', exact: true }).click();
    await page.getByRole('link', { name: '만들 수 있는 1잔 보기' }).click();
    await expect(page.getByRole('link', { name: /김렛 라임을 짜서/ })).toBeVisible();
});

test('띄어쓰기가 다른 이름으로 찾고, 없는 칵테일이면 재료로 찾기로 이어짐', async ({ page }) => {
    await mockApi(page);
    await page.goto('/cocktails');
    const search = page.getByLabel('칵테일 이름이나 재료로 찾기');
    await search.fill('진 토닉');
    await expect(page.getByRole('link', { name: /^진토닉/ })).toBeVisible();

    await search.fill('없는 이름');
    await expect(page.getByText('‘없는 이름’ 칵테일은 아직 없어요')).toBeVisible();
    await page.getByRole('main').getByRole('link', { name: '재료로 찾기' }).click();
    await expect(page).toHaveURL('/myingredients');
});

for (const { path, link, reason, target } of [
    { path: '/recipes', link: '레시피 올리기', reason: '레시피를 올리고', target: '/recipes/edit' },
    { path: '/drinks', link: '술 올리기', reason: '마셔 본 술을 올리고', target: '/drinks/edit' },
]) {
    test(`로그인하지 않고 ${link}를 누르면 까닭을 적은 로그인 화면으로 바로 감`, async ({ page }) => {
        await mockApi(page, { '/my': () => ({ status: 401, body: null }) });
        const checked = page.waitForResponse((response) => response.url().endsWith('/my'));
        await page.goto(path);
        await checked;
        await page.getByRole('link', { name: link, exact: true }).first().click();
        await expect(page.getByText(reason)).toBeVisible();
        await expect(page).toHaveURL(new RegExp(`returnTo=${encodeURIComponent(target)}`));
    });
}
