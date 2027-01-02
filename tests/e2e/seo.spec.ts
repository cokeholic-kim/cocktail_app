import { expect, test } from '@playwright/test';

const SITE = 'https://christmas.dothome.co.kr';

for (const [path, title] of [
    ['/', '술래, 가진 재료로 찾는 칵테일'],
    ['/today', '달토끼의 한 잔, 오늘의 칵테일 추천 | 술래'],
    ['/cocktails', '칵테일 레시피 모음 | 술래'],
    ['/liquors', '우리 술, 전통주 이야기와 칵테일 | 술래'],
    ['/ingredients', '칵테일 재료 | 술래'],
    ['/myingredients', '집에 있는 재료로 칵테일 찾기 | 술래'],
    ['/recipes', '모두의 레시피 | 술래'],
    ['/drinks', '술 노트, 마셔 본 술의 테이스팅 노트 | 술래'],
    ['/stories', '우리 술 이야기 | 술래'],
    ['/privacy', '개인정보 처리방침 | 술래'],
    ['/terms', '이용약관 | 술래'],
]) {
    test(`${path} 화면은 자기 제목과 대표 주소를 알려 줌`, async ({ request }) => {
        // 검색 조건이 붙은 주소도 대표 주소는 하나
        const html = await (await request.get(`${path}?q=a`)).text();
        expect(html).toContain(`<title>${title}</title>`);
        expect(html).toContain(`<link rel="canonical" href="${SITE}${path === '/' ? '' : path}"/>`);
        expect(html.match(/<meta name="description"/g)).toHaveLength(1);
        expect(html).toMatch(/<h1/);
    });
}

test('목록 화면의 설명은 서로 다름', async ({ request }) => {
    const paths = ['/', '/today', '/cocktails', '/liquors', '/ingredients', '/myingredients', '/recipes', '/drinks', '/stories', '/privacy', '/terms'];
    const pages = await Promise.all(paths.map(async (path) => (await request.get(path)).text()));
    const descriptions = pages.map((html) => html.match(/<meta name="description" content="([^"]+)"/)?.[1]);
    expect(new Set(descriptions).size).toBe(paths.length);
});

test('상세 화면의 설명과 대표 주소는 서버가 넣으므로 화면 파일에는 없음', async ({ request }) => {
    for (const path of ['cocktails', 'liquors', 'ingredients', 'recipes', 'stories', 'today', 'drinks']) {
        const html = await (await request.get(`/${path}/detail`)).text();
        expect(html, path).not.toMatch(/<meta name="description"|<link rel="canonical"|<meta property="og:|<meta name="twitter:/);
        expect(html, path).toMatch(/<title>[^<]+ \| 술래<\/title>/);
    }
});

test('로그인, 글쓰기, 회원 화면은 검색에 나오지 않음', async ({ request }) => {
    for (const path of ['/login', '/recipes/edit', '/members/detail', '/stories/edit', '/drinks/edit']) {
        expect(await (await request.get(path)).text(), path).toContain('<meta name="robots" content="noindex"/>');
    }
    expect(await (await request.get('/recipes/edit')).text()).toContain('<title>레시피 올리기 | 술래</title>');
});

test('홈은 사이트 이름을 구조화 데이터로 알려 줌', async ({ request }) => {
    const html = await (await request.get('/')).text();
    const json = html.match(/<script type="application\/ld\+json">(.*?)<\/script>/)?.[1] ?? '{}';
    expect(JSON.parse(json)).toMatchObject({ '@type': 'WebSite', name: '술래', url: `${SITE}/` });
});
