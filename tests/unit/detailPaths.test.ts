import { describe, expect, it } from "vitest";
import { cocktailDetailPath, ingredientDetailPath, swappedCocktailPath } from "../../src/app/(common)/detailPaths";

describe("상세 화면 주소", () => {
    it("이름을 쿼리로 넣습니다", () => {
        expect(cocktailDetailPath("Margarita")).toBe("/cocktails/detail?name=Margarita");
        expect(ingredientDetailPath("Vodka")).toBe("/ingredients/detail?name=Vodka");
    });

    it("주소에서 뜻이 있는 문자가 들어간 이름도 그대로 되돌릴 수 있습니다", () => {
        const name = "럼 & 콜라 1/2 + 100%?#";
        const url = new URL(cocktailDetailPath(name), "https://example.com");
        expect(url.pathname).toBe("/cocktails/detail");
        expect(url.searchParams.get("name")).toBe(name);
    });

    it("바꾼 레시피 주소는 칵테일과 전통주 이름을 함께 담습니다", () => {
        const url = new URL(swappedCocktailPath("진 & 토닉", "문배주"), "https://example.com");
        expect([url.searchParams.get("name"), url.searchParams.get("swap")]).toEqual(["진 & 토닉", "문배주"]);
    });
});
