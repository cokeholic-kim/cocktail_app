import { describe, expect, it } from "vitest";
import type { Cocktail } from "../../src/app/(cocktails)/typeinterface";
import { applySwap, findLiquorCocktails, findSwap, swapLabel, type Liquor } from "../../src/app/(common)/liquorSwap";

const cocktail = (cocktailName: string, names: string[]) =>
    ({
        cocktailName,
        ingredients: names.map((ingredientName) => ({ ingredientName, volume: 45, unit: "mL", imagePath: "" })),
    }) as Cocktail;

const liquor = (ingredientName: string, replaced: string[]) =>
    ({ ingredientName, substitutes: replaced.map((name) => ({ ingredientName: name, note: `${name} 이유` })) }) as Liquor;

const mule = cocktail("모스코 뮬", ["보드카", "진저비어"]);
const munbae = liquor("문배주", ["보드카", "진"]);

describe("우리 술로 바꿔 만들기", () => {
    it("칵테일에 든 술과 짝이 맞으면 그 재료만 바꿉니다", () => {
        const swap = findSwap(mule, munbae);
        expect(swap).toEqual({ liquorName: "문배주", replacedName: "보드카", note: "보드카 이유" });
        const names = applySwap(mule, swap!).ingredients.map(({ ingredientName }) => ingredientName);
        expect(names).toEqual(["문배주", "진저비어"]);
        expect(mule.ingredients[0].ingredientName).toBe("보드카");
    });

    it("이름이 비슷한 다른 재료나 이미 그 술을 쓰는 칵테일은 바꾸지 않습니다", () => {
        expect(findSwap(cocktail("홀스 넥", ["코냑", "진저에일"]), munbae)).toBeNull();
        expect(findSwap(cocktail("문배 보드카", ["문배주", "보드카"]), munbae)).toBeNull();
    });

    it("전통주가 든 칵테일만 고릅니다", () => {
        const martini = cocktail("문배 마티니", ["문배주", "드라이 베르무트"]);
        expect(findLiquorCocktails([mule, martini], [munbae])).toEqual([martini]);
    });

    it("받침에 맞는 조사를 붙입니다", () => {
        const label = (liquorName: string) => swapLabel({ liquorName, replacedName: "진", note: "" });
        expect(label("안동소주")).toBe("진 대신 안동소주로");
        expect(label("고소리술")).toBe("진 대신 고소리술로");
        expect(label("매화꽃")).toBe("진 대신 매화꽃으로");
    });
});
