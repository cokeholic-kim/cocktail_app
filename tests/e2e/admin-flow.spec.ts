import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

const loginAs = (role: string): ApiHandler => () => ({
    status: 200,
    body: { nickName: '나으리', role, ingredients: [], favorites: [] },
});

test.describe('관리자 화면', () => {
    test('관리자가 아니면 볼 수 없음', async ({ page }) => {
        await mockApi(page);
        await page.goto('/admin');
        await expect(page.getByText('로그인하면 볼 수 있어요')).toBeVisible();

        await mockApi(page, { '/my': loginAs('ROLE_EDITOR') });
        await page.goto('/admin');
        await expect(page.getByText('관리자만 볼 수 있어요')).toBeVisible();
        await page.goto('/my');
        await expect(page.getByRole('heading', { name: '나으리' })).toBeVisible();
        await expect(page.getByRole('link', { name: '관리자 화면' })).toHaveCount(0);
    });

    test('회원을 찾아 에디터로 정하고 다시 뺌', async ({ page }) => {
        const member = { nickName: '술꾼', role: 'ROLE_USER' };
        await mockApi(page, {
            '/my': loginAs('ROLE_ADMIN'),
            '/admin/members': () => ({ status: 200, body: [{ nickName: '나으리', role: 'ROLE_ADMIN' }, member] }),
            '/admin/role': ({ json }) => {
                const { nickName, role } = json() as { nickName: string; role: string };
                expect(nickName).toBe('술꾼');
                member.role = role;
                return { status: 200, body: null };
            },
        });
        await page.goto('/my');
        await page.getByRole('link', { name: '관리자 화면' }).click();
        await page.getByLabel('닉네임으로 회원 찾기').fill('술꾼');
        await page.getByRole('button', { name: '찾기', exact: true }).click();
        await expect(page.getByRole('heading', { name: '‘술꾼’ 찾은 결과' })).toBeVisible();

        await page.getByRole('button', { name: '술꾼 에디터로 정하기' }).click();
        await expect(page.getByText('술꾼 님을 에디터로 정했어요.')).toBeVisible();
        await page.getByRole('button', { name: '술꾼 에디터에서 빼기' }).click();
        await expect(page.getByText('술꾼 님을 에디터에서 뺐어요.')).toBeVisible();
        await expect(page.getByRole('button', { name: /나으리/ })).toHaveCount(0);
    });
});
