import { describe, expect, it } from "vitest";
import { tasteSentence, tastingQuery } from "../../src/app/(tasting)/tasting";

describe("한 잔 기록", () => {
    it("절반이 넘게 고른 맛을 두 가지까지만 말합니다", () => {
        const summary = (...counts: [("SWEET" | "SOUR" | "BITTER"), number][]) => ({
            count: 6,
            againCount: 3,
            tastes: counts.map(([taste, count]) => ({ taste, count })),
        });
        expect(tasteSentence(summary(["SOUR", 6], ["SWEET", 5], ["BITTER", 4]))).toBe("만든 사람들은 새콤하고 달콤하다고 해요.");
        expect(tasteSentence(summary(["BITTER", 4], ["SWEET", 3]))).toBe("만든 사람들은 쌉쌀하다고 해요.");
        expect(tasteSentence(summary(["SWEET", 3]))).toBeNull();
        expect(tasteSentence(summary())).toBeNull();
    });

    it("기록할 곳을 주소에 담습니다", () => {
        expect(tastingQuery({ target: "RECIPE", recipeId: 3 })).toBe("target=RECIPE&recipeId=3");
    });
});
