import { describe, expect, it } from "vitest";
import { cocktailDetailPath, ingredientDetailPath } from "../../src/app/(common)/detailPaths";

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
});
