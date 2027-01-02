import type { Liquor } from "../../src/app/(common)/liquorSwap";
import { describe, expect, it } from "vitest";
import type { Cocktail } from "../../src/app/(cocktails)/typeinterface";
import { filterCocktails } from "../../src/app/(cocktails)/cocktails/filterCocktails";
import { findSimilar } from "../../src/app/(cocktails)/cocktails/detail/findSimilar";
import { countIngredientUses, findCocktails, summarizeNames } from "../../src/app/(common)/cocktailFinder";
import { splitDescription } from "../../src/app/(common)/cocktailText";
import { amountLabel, glassLabel } from "../../src/app/(common)/drinkLabels";
import { drawGlass } from "../../src/app/(common)/glassDrawing";

type Item = [name: string, volume: number | null, unit: string];

function cocktail(cocktailName: string, items: Item[], rest: Partial<Cocktail> = {}): Cocktail {
    return {
        cocktailName,
        proof: 20,
        glass: "HIGHBALL",
        method: "BUILD",
        garnish: null,
        description: null,
        imagePath: "/assets/questionMark.png",
        status: "ADMIN_REGISTERED",
        ingredients: items.map(([ingredientName, volume, unit]) => ({ ingredientName, volume, unit, imagePath: "" })),
        ...rest,
    } as Cocktail;
}

const ginTonic = cocktail("진토닉", [["진", 45, "mL"], ["토닉워터", 120, "mL"]], { proof: 12 });
const gimlet = cocktail("김렛", [["진", 60, "mL"], ["라임 주스", 20, "mL"]], { proof: 26, method: "SHAKE" });
const mule = cocktail("모스코 뮬", [["보드카", 45, "mL"], ["진저비어", 120, "mL"]], { proof: 15 });
const all = [ginTonic, gimlet, mule];

describe("재료로 찾기", () => {
    it("재료를 모두 가진 칵테일과 하나만 모자란 칵테일을 나눕니다", () => {
        const { ready, missingOne } = findCocktails(all, ["진", "토닉워터"]);

        expect(ready.map(({ cocktail }) => cocktail.cocktailName)).toEqual(["진토닉"]);
        expect(missingOne).toEqual([{ ingredientName: "라임 주스", cocktailNames: ["김렛"] }]);
    });

    it("고른 재료가 없으면 아무것도 추천하지 않습니다", () => {
        expect(findCocktails(all, [])).toEqual({ ready: [], missingOne: [] });
    });

    it("가진 전통주가 모자란 술을 대신하고, 원래 레시피대로 만드는 칵테일이 먼저 나옵니다", () => {
        const munbae = {
            ingredientName: "문배주",
            substitutes: ["보드카", "진"].map((ingredientName) => ({ ingredientName, note: "" })),
        } as Liquor;
        const find = (owned: string[]) => findCocktails(all, owned, [munbae]);

        const { ready, missingOne } = find(["문배주", "진저비어", "라임 주스", "진"]);
        expect(ready.map(({ cocktail, swap }) => [cocktail.cocktailName, swap?.replacedName])).toEqual([
            ["김렛", undefined],
            ["모스코 뮬", "보드카"],
        ]);
        expect(missingOne).toEqual([{ ingredientName: "토닉워터", cocktailNames: ["진토닉"] }]);

        expect(find(["문배주"]).missingOne.map(({ ingredientName }) => ingredientName)).toEqual([
            "토닉워터",
            "라임 주스",
            "진저비어",
        ]);
        expect(find(["진저비어"]).ready).toEqual([]);
    });

    it("과일과 설탕을 주스와 시럽 대신 쓰고, 그대로 만드는 칵테일 뒤에 보여 줍니다", () => {
        const sour = cocktail("사워", [["라임 주스", 20, "mL"], ["설탕 시럽", 10, "mL"]]);
        const find = (owned: string[]) => findCocktails([sour, ...all], owned);

        const { ready, missingOne } = find(["진", "토닉워터", "라임", "설탕"]);
        expect(ready.map(({ cocktail, standIns }) => [cocktail.cocktailName, standIns?.map(({ note }) => note)])).toEqual([
            ["진토닉", undefined],
            ["사워", ["라임을 짜서", "설탕을 물에 녹여서"]],
            ["김렛", ["라임을 짜서"]],
        ]);
        expect(missingOne).toEqual([]);

        // 주스가 있어도 과일이 있는 것으로 보지는 않음
        expect(findCocktails([cocktail("카이피리냐", [["라임", 1, "개"]])], ["라임 주스"]).ready).toEqual([]);
    });

    it("재료마다 쓰는 칵테일 수를 셉니다", () => {
        expect(countIngredientUses(all).get("진")).toBe(2);
    });

    it("이름이 많으면 나머지는 잔 수로 줄입니다", () => {
        expect(summarizeNames(["가", "나", "다", "라", "마"])).toBe("가, 나, 다 외 2잔");
    });
});

describe("filterCocktails", () => {
    const names = (filters: Partial<Parameters<typeof filterCocktails>[1]>) =>
        filterCocktails(all, { search: "", proof: "", method: "", ingredient: "", ...filters }).map(
            ({ cocktailName }) => cocktailName
        );

    it("이름과 재료를 검색합니다", () => {
        expect(names({ search: " 김렛 " })).toEqual(["김렛"]);
        expect(names({ search: "토닉워터" })).toEqual(["진토닉"]);
    });

    it("띄어쓰기가 다르거나 비슷한 소리로 적어도 찾습니다", () => {
        expect(names({ search: "진 토닉" })).toEqual(["진토닉"]);
        expect(names({ search: "모스코뮬" })).toEqual(["모스코 뮬"]);
        expect(names({ search: "진도닉" })).toEqual(["진토닉"]);
        expect(names({ search: "보트카" })).toEqual(["모스코 뮬"]);
        expect(names({ search: "친" })).toEqual([]);
    });

    it("다른 이름으로 불러도 찾습니다", () => {
        const blackRussian = cocktail("블랙 러시안", [["보드카", 50, "mL"], ["커피 리큐르", 20, "mL"]]);
        const filters = { proof: "", method: "", ingredient: "" };
        expect(filterCocktails([...all, blackRussian], { ...filters, search: "깔루아" })).toEqual([blackRussian]);
        const kahluaMilk = cocktail("깔루아 밀크", [["커피 리큐르", 40, "mL"], ["우유", 120, "mL"]]);
        expect(filterCocktails([blackRussian, kahluaMilk], { ...filters, search: "깔루아" })).toHaveLength(2);
        expect(filterCocktails(all, { ...filters, search: "constructor" })).toEqual([]);
    });

    it("재료 필터는 이름이 똑같은 재료만 찾습니다", () => {
        expect(names({ ingredient: "진" })).toEqual(["진토닉", "김렛"]);
    });

    it("도수 15도와 25도는 가운데 구간입니다", () => {
        expect(names({ proof: "low" })).toEqual(["진토닉"]);
        expect(names({ proof: "mid" })).toEqual(["모스코 뮬"]);
        expect(names({ proof: "high" })).toEqual(["김렛"]);
    });
});

describe("findSimilar", () => {
    it("자신을 빼고 겹치는 재료가 있는 칵테일만 고릅니다", () => {
        const similar = findSimilar(all, ginTonic);
        expect(similar.map(({ cocktail, shared }) => [cocktail.cocktailName, shared])).toEqual([["김렛", ["진"]]]);
    });
});

describe("splitDescription", () => {
    it("영문 이름, 소개, 만드는 법을 나눕니다", () => {
        expect(splitDescription("Mojito. 상쾌한 칵테일입니다. 민트를 섞습니다. 탄산수를 붓습니다.")).toEqual({
            englishName: "Mojito",
            intro: "상쾌한 칵테일입니다.",
            steps: ["민트를 섞습니다.", "탄산수를 붓습니다."],
        });
    });

    it("형식이 다르면 모두 만드는 법으로 봅니다", () => {
        expect(splitDescription("진과 토닉워터를 섞습니다.")).toEqual({
            englishName: null,
            intro: null,
            steps: ["진과 토닉워터를 섞습니다."],
        });
        expect(splitDescription(null).steps).toEqual([]);
    });
});

describe("표기", () => {
    it("용량을 잔 수만큼 곱하고, 숫자가 없는 용량은 그대로 둡니다", () => {
        expect(amountLabel(22.5, "mL", 2)).toBe("45 mL");
        expect(amountLabel(2, "ts")).toBe("2 작은술");
        expect(amountLabel(null, "적당량", 4)).toBe("적당량");
    });

    it("모르는 코드는 받은 그대로 보여 줍니다", () => {
        expect(glassLabel("COUPE")).toBe("쿠페 글라스");
        expect(glassLabel("NEWGLASS")).toBe("NEWGLASS");
    });
});

describe("drawGlass", () => {
    it("첫 재료를 맨 아래에 두고 용량이 많은 층을 더 두껍게 그립니다", () => {
        const { layers } = drawGlass("HIGHBALL", ginTonic.ingredients);
        expect(layers.map(({ ingredient }) => ingredient.ingredientName)).toEqual(["진", "토닉워터"]);
        expect(layers[0].middle).toBeGreaterThan(layers[1].middle);
        // 층 가운데와 바닥(141)까지의 거리로 두께를 비교
        const ginHeight = (141 - layers[0].middle) * 2;
        expect(ginHeight).toBeLessThan((141 - 30) / 2);
    });

    it("조각처럼 부피를 모르는 재료는 그리지 않습니다", () => {
        const { ingredients } = cocktail("모히토", [["민트", 6, "줄기"], ["탄산수", null, "적당량"]]);
        expect(drawGlass("HIGHBALL", ingredients).layers).toHaveLength(1);
    });

    it("모르는 잔이나 재료가 없는 칵테일도 잔은 그립니다", () => {
        for (const glass of ["SHOT", "PARFAIT", "NEWGLASS"]) {
            const { layers, bowl } = drawGlass(glass, []);
            expect(layers).toEqual([]);
            expect(bowl).not.toContain("NaN");
        }
    });
});
