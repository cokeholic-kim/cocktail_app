import { expect, test, type Page } from '@playwright/test';
import { mockApi } from './mockApi';

async function answerAll(page: Page) {
    await page.goto('/today');
    await page.getByRole('button', { name: '주막에 들어가기' }).click();
    for (const answer of ['소나기 주룩', '꿀 바른 약과', '한옥 대청마루', '오늘도 수고했다']) {
        await page.getByRole('button', { name: answer }).click();
    }
    await expect(page.getByRole('heading', { name: '얼마나 진하게 마실래요?' })).toBeFocused();
}

async function hold(page: Page, time: number) {
    const button = page.getByRole('button', { name: '꾹 눌러 도수 정하기' });
    await button.hover();
    await page.mouse.down();
    await page.waitForTimeout(time);
    await page.mouse.up();
}

test.describe('달토끼의 한 잔', () => {
    test.beforeEach(({ page }) => mockApi(page));

    test('답하고 술을 따르면 셰이커를 흔든 뒤 칵테일을 권함', async ({ page }) => {
        const errors: string[] = [];
        page.on('pageerror', (error) => errors.push(error.message));
        await answerAll(page);
        const done = page.getByRole('button', { name: '이만큼이면 됐어요' });
        await expect(done).toBeDisabled();
        await hold(page, 600);
        const proof = page.getByText(/^\d+도쯤, /);
        await expect(proof).toBeVisible();
        // 손을 떼면 더 차지 않음
        const stopped = await proof.textContent();
        await page.waitForTimeout(300);
        await expect(proof).toHaveText(stopped ?? '');
        await page.getByRole('button', { name: '비우고 다시' }).click();
        await expect(done).toBeDisabled();
        await hold(page, 600);
        await done.click();

        await expect(page.getByRole('heading', { name: '착착, 골고루 섞고' })).toBeVisible();
        await expect(page.getByRole('heading', { name: '송화 토닉' })).toBeVisible();
        await expect(page.getByText('소나기 같던 하루, 한옥 마루에 앉아 마시는 한 잔')).toBeVisible();
        await expect(page.getByText('우리 술로', { exact: true })).toBeVisible();

        await page.getByRole('button', { name: '다른 한 잔' }).click();
        await page.getByRole('button', { name: '바로 결과 보기' }).click();
        await expect(page.getByRole('heading', { name: '송화 토닉' })).toHaveCount(0);
        await expect(page.getByRole('link', { name: /우리 술로 마신다면\s*송화 토닉/ })).toBeVisible();
        await page.getByRole('button', { name: '처음부터 다시' }).click();
        await expect(page.getByRole('button', { name: '주막에 들어가기' })).toBeVisible();
        expect(errors).toEqual([]);
    });

    test('앞 질문으로 돌아가 답을 바꿀 수 있음', async ({ page }) => {
        await page.goto('/today');
        await page.getByRole('button', { name: '주막에 들어가기' }).click();
        await page.getByRole('button', { name: '햇볕 쨍쨍' }).click();
        await expect(page.getByRole('heading', { name: '뭐부터 집을래요?' })).toBeVisible();
        await page.getByRole('button', { name: '앞 질문으로' }).click();
        await expect(page.getByRole('heading', { name: '오늘 하루를 날씨로 치면?' })).toBeVisible();
        await page.getByRole('button', { name: '처음으로' }).click();
        await expect(page.getByRole('button', { name: '주막에 들어가기' })).toBeVisible();
    });

    test('움직임을 줄인 기기와 키보드로도 결과를 봄', async ({ page }) => {
        await page.emulateMedia({ reducedMotion: 'reduce' });
        await answerAll(page);
        await page.getByRole('button', { name: '꾹 눌러 도수 정하기' }).focus();
        await page.keyboard.down('Space');
        await page.waitForTimeout(500);
        await page.keyboard.up('Space');
        await page.getByRole('button', { name: '이만큼이면 됐어요' }).click();
        await expect(page.getByRole('link', { name: '만드는 법 보기' })).toBeVisible({ timeout: 2000 });
    });

    test('결과를 그림으로 저장하거나 링크로 공유하고, 친구는 그 링크에서 게임을 시작함', async ({ page, context }) => {
        await context.grantPermissions(['clipboard-read', 'clipboard-write']);
        await answerAll(page);
        await hold(page, 600);
        await page.getByRole('button', { name: '이만큼이면 됐어요' }).click();
        await page.getByRole('button', { name: '바로 결과 보기' }).click();
        await page.getByRole('button', { name: '결과 공유' }).click();
        const dialog = page.getByRole('dialog', { name: '내 한 잔 자랑하기' });
        await expect(dialog.getByRole('img', { name: /송화 토닉/ })).toBeVisible();

        const download = page.waitForEvent('download');
        await dialog.getByRole('button', { name: '그림 저장' }).click();
        expect((await download).suggestedFilename()).toBe('soolae-today.png');

        await dialog.getByRole('button', { name: '링크 복사' }).click();
        await expect(dialog.getByText('링크를 복사했어요.')).toBeVisible();
        const copied = new URL(await page.evaluate(() => navigator.clipboard.readText()));
        expect([copied.pathname, [...copied.searchParams]]).toEqual(['/today/detail', [['name', '송화 토닉']]]);
        await dialog.getByRole('button', { name: '닫기' }).click();
        await expect(dialog).toBeHidden();

        await page.goto(copied.pathname + copied.search);
        await expect(page.getByRole('heading', { name: '송화 토닉' })).toBeVisible();
        await expect(page).toHaveTitle('달토끼가 골라 준 한 잔, 송화 토닉 | 술래');
        await page.getByRole('link', { name: '나도 골라 보기' }).click();
        await expect(page.getByRole('button', { name: '주막에 들어가기' })).toBeVisible();
    });
});
