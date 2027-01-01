import { expect, test } from '@playwright/test';
import { mockApi, type ApiHandler } from './mockApi';

type Json = Record<string, unknown>;

const ok = (body: unknown = null) => ({ status: 200, body });
const drink = (id: number, name: string, rest: Json = {}): Json => ({
    id, name, kind: 'KOREAN', origin: '전북 전주', proof: 25, description: '소개', nickName: null, liquorName: null, imagePath: null,
    noteCount: 0, rating: null, isMine: false, isHidden: false, ...rest,
});
const pick = (month: string, picked: Json, rest: Json = {}): Json => ({
    month, reason: '추운 달에 어울려요.', question: '어떤 향이 먼저 느껴졌나요?', isJoined: false, drink: picked, ...rest,
});
const liquor = drink(1, '송화백일주', { liquorName: '송화백일주' });
const monthly = {
    month: '2027-03',
    current: pick('2027-03', liquor),
    next: pick('2027-04', drink(2, '청명주')),
    past: [pick('2027-02', drink(3, '한산소곡주', { noteCount: 4, rating: 4.5 }), { isJoined: true }), pick('2027-01', drink(4, '이강주'))],
};

test('배너에서 들어가 첫 노트를 남기고 질문과 다음 달 술을 봄', async ({ page }) => {
    let myNote: Json | null = null;
    await mockApi(page, {
        '/my': () => ok({ nickName: '술래', role: 'ROLE_USER', ingredients: [], favorites: [] }),
        '/monthly/get': () => ok(monthly),
        '/drink/getDetail': () => ok({ drink: { ...liquor, noteCount: myNote ? 1 : 0, rating: myNote ? 5 : null }, flavors: [], myNote }),
        '/note/save': ({ json }) => {
            myNote = {
                ...(json() as Json), id: 9, drinkName: '송화백일주', drinkKind: 'KOREAN', nickName: '술래', likeCount: 0, commentCount: 0,
                isMine: true, isLiked: false, isHidden: false, createdAt: 1_798_700_000,
            };
            return ok(myNote);
        },
        '/comment/getAll': ({ params }) => {
            expect(params.get('drinkId')).toBe('1');
            return ok({ comments: [], hasMore: false });
        },
    });
    await page.goto('/');
    const banner = page.getByRole('region', { name: '배너' });
    await banner.getByRole('button', { name: '다음 배너' }).click();
    await expect(banner.getByRole('heading', { name: /3월의 우리 술,\s*송화백일주/ })).toBeVisible();
    await expect(banner.getByRole('heading', { name: /안동소주, 문배주/ })).toHaveCount(0);
    await banner.getByRole('link', { name: '함께 마시기' }).click();

    await expect(page.getByRole('heading', { level: 1, name: /3월의 우리 술\s*송화백일주/ })).toBeVisible();
    await expect(page.getByText('추운 달에 어울려요.')).toBeVisible();
    // 아무도 남기지 않은 달에는 0을 보여 주지 않음
    await expect(page.getByText('이 술의 첫 노트를 남겨 주세요.')).toBeVisible();
    await expect(page.getByText(/노트 0개|0명/)).toHaveCount(0);

    await page.getByRole('radio', { name: /꼭 다시 마실래요/ }).check({ force: true });
    await page.getByRole('region', { name: '테이스팅 노트' }).getByRole('button', { name: '노트 남기기' }).click();
    await expect(page.getByRole('heading', { name: '내 노트' })).toBeVisible();
    await expect(page.getByText('노트 1개')).toBeVisible();

    await expect(page.getByRole('heading', { name: '어떤 향이 먼저 느껴졌나요?' })).toBeVisible();
    await expect(page.getByRole('link', { name: /송화 토닉/ })).toBeVisible();
    await expect(page.getByRole('heading', { name: '4월에는 청명주' })).toBeVisible();
    await expect(page.getByRole('link', { name: /한산소곡주.*노트 4개.*나도 함께했어요/ })).toHaveAttribute('href', '/drinks/detail?id=3');
    await expect(page.getByRole('link', { name: /이강주.*첫 노트를 기다려요/ })).toBeVisible();
});

test('술 화면과 목록에서 이달의 우리 술로 이어지고, 정한 술이 없으면 보이지 않음', async ({ page }) => {
    const handlers: Record<string, ApiHandler> = {
        '/monthly/get': () => ok(monthly),
        '/drink/getAll': () => ok({ drinks: [liquor], hasMore: false }),
        '/drink/getDetail': ({ params }) => ok({ drink: params.get('id') === '1' ? liquor : drink(3, '한산소곡주'), flavors: [], myNote: null }),
        '/comment/getAll': () => ok({ comments: [], hasMore: false }),
    };
    await mockApi(page, handlers);
    for (const path of ['/drinks', '/liquors', '/drinks/detail?id=1']) {
        await page.goto(path);
        await expect(page.getByRole('main').getByRole('link', { name: /이달의 우리 술/ })).toHaveAttribute('href', '/monthly');
    }
    await page.goto('/drinks/detail?id=3');
    await expect(page.getByRole('heading', { level: 1, name: '한산소곡주' })).toBeVisible();
    await expect(page.getByRole('main').getByRole('link', { name: /이달의 우리 술/ })).toHaveCount(0);

    await mockApi(page);
    await page.goto('/monthly');
    await expect(page.getByText('함께 마실 술을 고르고 있어요')).toBeVisible();
});

test('관리자가 다음 달 술을 정하고 비움', async ({ page }) => {
    await page.clock.setFixedTime(new Date('2027-03-10T00:00:00Z'));
    let picks: Json[] = [pick('2027-03', liquor)];
    const drinks = [liquor, drink(2, '청명주')];
    await mockApi(page, {
        '/my': () => ok({ nickName: '나으리', role: 'ROLE_ADMIN', ingredients: [], favorites: [] }),
        '/admin/monthly': () => ok(picks),
        '/drink/getAll': ({ params }) => {
            expect(params.get('kind')).toBe('KOREAN');
            return params.get('page') === '1' ? ok({ drinks: [drinks[0]], hasMore: true }) : ok({ drinks: [drinks[1]], hasMore: false });
        },
        '/admin/monthly/save': ({ json }) => {
            const { month, drinkId, reason, question } = json() as { month: string; drinkId: number; reason: string; question: string };
            picks = [pick(month, drinks.find(({ id }) => id === drinkId)!, { reason, question }), ...picks];
            return ok();
        },
        '/admin/monthly/delete': ({ json }) => {
            picks = picks.filter(({ month }) => month !== (json() as Json).month);
            return ok();
        },
    });
    await page.goto('/admin');
    const section = page.getByRole('region', { name: '이달의 우리 술' });
    await expect(section.getByText('다음 달 술을 아직 정하지 않았어요.')).toBeVisible();
    await expect(section.getByLabel('고른 까닭')).toHaveValue('추운 달에 어울려요.');

    await section.getByLabel('달', { exact: true }).selectOption('2027-04');
    await expect(section.getByRole('button', { name: '2027년 4월 술로 정하기' })).toBeDisabled();
    await section.getByLabel('우리 술', { exact: true }).selectOption({ label: '청명주' });
    await section.getByLabel('고른 까닭').fill('청명에 마시던 술이에요.');
    await section.getByLabel('이달의 질문').fill('차게 마셨나요?');
    await section.getByRole('button', { name: '2027년 4월 술로 정하기' }).click();
    await expect(section.getByText('2027년 4월의 술을 정했어요.')).toBeVisible();
    await expect(section.getByText('다음 달 술을 아직 정하지 않았어요.')).toHaveCount(0);

    await section.getByRole('button', { name: '이 달의 술 비우기' }).click();
    await section.getByRole('button', { name: '비우기', exact: true }).click();
    await expect(section.getByText('2027년 4월의 술을 비웠어요.')).toBeVisible();
    await expect(section.getByLabel('고른 까닭')).toHaveValue('');
});
