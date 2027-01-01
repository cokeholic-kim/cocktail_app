import { describe, expect, it } from "vitest";
import type { Cocktail } from "../../src/app/(cocktails)/typeinterface";
import type { Liquor } from "../../src/app/(common)/liquorSwap";
import { BARTENDER_MS, bartenderFrame } from "../../src/app/(today)/today/bartenderFrame";
import { flavorProfile } from "../../src/app/(today)/today/flavorProfile";
import { sceneSentence } from "../../src/app/(today)/today/questions";
import { createRecommender, pouredProof } from "../../src/app/(today)/today/recommend";

type Item = [name: string, volume: number | null, unit?: string];

const cocktail = (cocktailName: string, proof: number, items: Item[]): Cocktail => ({
    cocktailName,
    proof,
    glass: "HIGHBALL",
    method: "BUILD",
    garnish: null,
    description: null,
    imagePath: "",
    status: "ADMIN_REGISTERED",
    ingredients: items.map(([ingredientName, volume, unit = "mL"]) => ({ ingredientName, volume, unit, imagePath: "" })),
});

const highball = cocktail("하이볼", 9, [["버번 위스키", 45], ["탄산수", 120]]);
const sour = cocktail("사워", 16, [["버번 위스키", 45], ["레몬 주스", 25], ["설탕 시럽", 20]]);
const alexander = cocktail("알렉산더", 17, [["코냑", 30], ["크렘 드 카카오", 30], ["생크림", 30]]);
const martini = cocktail("마티니", 31, [["진", 60], ["드라이 베르무트", 10]]);
const munbae = cocktail("문배 마티니", 29, [["문배주", 60], ["드라이 베르무트", 10]]);
const all = [highball, sour, alexander, martini, munbae];
const liquors = [{ ingredientName: "문배주", substitutes: [] }] as unknown as Liquor[];

const HANOK = [1, 0, 0, 2];
const FOREST = [1, 0, 2, 2];
const names = (choices: number[], pour: number, day = "2027-01-01") =>
    createRecommender(all, liquors, day)
        .rank(choices, pour)
        .map((drink) => drink.cocktail.cocktailName);

describe("맛 어림", () => {
    it("재료의 비율로 맛의 세기를 정합니다", () => {
        expect(flavorProfile(sour).sour).toBeGreaterThan(0.5);
        expect(flavorProfile(sour).fizzy).toBe(0);
        expect(flavorProfile(highball).fizzy).toBe(1);
        expect(flavorProfile(alexander).soft).toBeGreaterThan(0.5);
        expect(flavorProfile({ ingredients: [] }).sweet).toBe(0);
    });

    it("부피를 적지 않은 과일과 허브도 맛에 넣습니다", () => {
        expect(flavorProfile(cocktail("카이피리냐", 30, [["카샤사", 60], ["라임", 1, "개"]])).sour).toBeGreaterThan(0.3);
    });
});

describe("오늘의 칵테일 추천", () => {
    it("따른 만큼의 도수에 가까운 칵테일을 권합니다", () => {
        expect(pouredProof(0)).toBe(5);
        expect(pouredProof(1)).toBe(34);
        for (const choices of [HANOK, FOREST, [0, 2, 3, 3], [3, 3, 1, 1]]) {
            const proofOf = (pour: number) => all.find((drink) => drink.cocktailName === names(choices, pour)[0])?.proof;
            expect(proofOf(0.1)).toBeLessThan(20);
            expect(proofOf(0.95)).toBeGreaterThan(25);
        }
    });

    it("한옥을 고르면 우리 술 칵테일을 먼저 권하고 까닭을 말합니다", () => {
        const recommender = createRecommender(all, liquors, "2027-01-01");
        const [drink] = recommender.rank(HANOK, 0.9);
        expect(drink.cocktail).toBe(munbae);
        expect(recommender.reasons(HANOK, drink)).toContainEqual({ because: "한옥 마루를 골랐으니", flavor: "우리 술로" });
    });

    it("같은 날 같은 답에는 같은 순서로 권합니다", () => {
        expect(names(FOREST, 0.4)).toEqual(names(FOREST, 0.4));
    });

    it("까닭은 그 칵테일에서 실제로 나는 맛만 말합니다", () => {
        const recommender = createRecommender(all, liquors, "2027-01-01");
        const choices = [0, 2, 1, 3];
        const drink = recommender.rank(choices, 0.1)[0];
        expect(drink.cocktail).toBe(highball);
        expect(recommender.reasons(choices, drink).map(({ flavor }) => flavor)).toEqual(["톡 쏘게"]);
    });

    it("이름이 민망한 칵테일은 권하지 않고, 목록이 비어도 멈추지 않습니다", () => {
        const recommender = createRecommender([...all, cocktail("섹스 온 더 비치", 13, [["보드카", 40]])], [], "2027-01-01");
        expect(recommender.rank(HANOK, 0.3)).toHaveLength(all.length);
        expect(createRecommender([], [], "2027-01-01").rank(HANOK, 0.3)).toEqual([]);
    });

    it("날씨와 장소로 한 줄을 만듭니다", () => {
        expect(sceneSentence([2, 0, 0, 0])).toBe("소나기 같던 하루, 한옥 마루에 앉아 마시는 한 잔");
    });
});

describe("셰이커 흔드는 동작", () => {
    it("장면이 바뀔 때 토끼와 셰이커가 순간 이동하지 않습니다", () => {
        const STEP = 16;
        for (let time = STEP; time < BARTENDER_MS; time += STEP) {
            const before = bartenderFrame(time - STEP, 220);
            const after = bartenderFrame(time, 220);
            expect(Math.abs(after.rabbitX - before.rabbitX), `토끼 ${time}ms`).toBeLessThan(15);
            expect(Math.hypot(after.tin.x - before.tin.x, after.tin.y - before.tin.y), `셰이커 ${time}ms`).toBeLessThan(40);
        }
        expect(bartenderFrame(BARTENDER_MS, 220).drink?.level).toBe(1);
    });
});
