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

    test('먼저 찾은 결과가 늦게 와도 나중에 찾은 결과를 보여 줌', async ({ page }) => {
        await mockApi(page, { '/my': loginAs('ROLE_ADMIN'), '/admin/members': () => ({ status: 200, body: [] }) });
        await page.route('**/back/admin/members?nickName=*', async (route) => {
            const nickName = new URL(route.request().url()).searchParams.get('nickName');
            if (!nickName) {
                return route.fallback();
            }
            await new Promise((resolve) => setTimeout(resolve, nickName === '느림' ? 1000 : 0));
            await route.fulfill({ json: { result: { resultCode: 200 }, body: [{ nickName, role: 'ROLE_USER' }] } });
        });
        await page.goto('/admin');
        const input = page.getByLabel('닉네임으로 회원 찾기');
        const slow = page.waitForResponse((response) => response.url().includes(encodeURIComponent('느림')));
        await input.fill('느림');
        await input.press('Enter');
        await input.fill('빠름');
        await input.press('Enter');
        await expect(page.getByRole('button', { name: '빠름 에디터로 정하기' })).toBeVisible();
        await slow;
        await expect(page.getByRole('button', { name: '느림 에디터로 정하기' })).toHaveCount(0);
        await expect(page.getByRole('button', { name: '빠름 에디터로 정하기' })).toBeVisible();
    });

    test('백업을 받으면 받은 날을 기억하고, 일주일이 지나면 알려 줌', async ({ page }) => {
        await mockApi(page, { '/my': loginAs('ROLE_ADMIN') });
        await page.route('**/back/admin/backup', (route) =>
            route.fulfill({
                body: 'tar',
                headers: { 'Content-Type': 'application/x-tar', 'Content-Disposition': 'attachment; filename="soolae-2027-01-02.tar"' },
            }),
        );
        await page.clock.setFixedTime(new Date('2027-01-02T12:00:00+09:00'));
        await page.goto('/admin');
        const backup = page.getByRole('region', { name: '백업' });
        await expect(backup.getByText('이 브라우저에서 받은 적이 없어요.')).toBeVisible();
        const download = page.waitForEvent('download');
        await backup.getByRole('link', { name: '백업 받기' }).click();
        expect((await download).suggestedFilename()).toBe('soolae-2027-01-02.tar');
        await expect(backup.getByText(/마지막으로 받은 날: 2027년 1월 2일$/)).toBeVisible();

        await page.clock.setFixedTime(new Date('2027-01-09T12:00:00+09:00'));
        await page.reload();
        await expect(backup.getByText(/일주일이 지났어요/)).toBeVisible();
    });
});
