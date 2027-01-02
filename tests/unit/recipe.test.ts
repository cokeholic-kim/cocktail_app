import { describe, expect, it } from "vitest";
import { estimateProof } from "../../src/app/(recipes)/estimateProof";
import { findFormError, toFormValues, toRecipeBody, type RecipeFormValues } from "../../src/app/(recipes)/recipeForm";
import { timeLabel } from "../../src/app/(common)/timeLabel";

const item = (name: string, volume: number | null, unit = "mL", proof: number | null = null) => ({
    ingredientName: name,
    volume,
    unit,
    proof,
});

describe("estimateProof", () => {
    const liquors = new Map([["안동소주", 45]]);

    it("실제 레시피의 도수와 비슷하게 계산", () => {
        const daiquiri = [item("화이트 럼", 60), item("라임 주스", 20), item("설탕", 2, "ts")];
        expect(estimateProof(daiquiri, "SHAKE", liquors)).toBeCloseTo(21, 0);
        expect(estimateProof([item("진", 30), item("캄파리", 30), item("스위트 베르무트", 30)], "BUILD", liquors)).toBe(25);
    });

    it("전통주와 직접 적은 재료의 도수를 씀", () => {
        expect(estimateProof([item("안동소주", 50), item("탄산수", 50)], "FLOAT", liquors)).toBe(23);
        expect(estimateProof([item("담금주", 50, "mL", 30), item("탄산수", 50)], "FLOAT", liquors)).toBe(15);
    });

    it("소주와 맥주, 블루 큐라소의 도수를 씀", () => {
        expect(estimateProof([item("소주", 45), item("맥주", 105)], "FLOAT", liquors)).toBe(8);
        expect(estimateProof([item("블루 큐라소", 30)], "FLOAT", liquors)).toBe(25);
    });

    it("술이 없거나 양을 적지 않았으면 0", () => {
        expect(estimateProof([], "BUILD", liquors)).toBe(0);
        expect(estimateProof([item("라임 주스", 30)], "BUILD", liquors)).toBe(0);
        expect(estimateProof([item("진", null, "약간")], "BUILD", liquors)).toBe(0);
    });

    it("진저비어와 와인 식초를 술로 잘못 보지 않음", () => {
        expect(estimateProof([item("진저비어", 100), item("유자청", 10)], "BUILD", liquors)).toBe(0);
    });
});

describe("레시피 입력", () => {
    const values: RecipeFormValues = {
        name: " 유자 하이볼 ",
        glass: "HIGHBALL",
        method: "BUILD",
        garnish: "",
        description: "얼음을 채워요.\n모두 부어요.",
        ingredients: [
            { name: "진", volume: "45", unit: "mL", proof: "" },
            { name: "담금주", volume: "1.5", unit: "OZ", proof: "30" },
            { name: "설탕", volume: "3", unit: "약간", proof: "" },
        ],
    };

    it("서버에 보낼 값으로 바꿈", () => {
        expect(toRecipeBody(values, new Map())).toMatchObject({
            name: "유자 하이볼",
            ingredients: [
                { name: "진", volume: 45, unit: "mL", proof: null },
                { name: "담금주", volume: 1.5, unit: "OZ", proof: 30 },
                // 약간, 적당량에는 숫자를 보내지 않음
                { name: "설탕", volume: null, unit: "약간", proof: null },
            ],
        });
    });

    it("공식 칵테일의 설명에서 만드는 법만 가져옴", () => {
        const form = toFormValues({
            cocktailName: "모히토",
            glass: "HIGHBALL",
            method: "BUILD",
            garnish: "없음",
            description: "Mojito. 상쾌한 칵테일입니다. 잔에 민트를 넣습니다. 럼을 붓습니다.",
            ingredients: [{ ingredientName: "화이트 럼", volume: 45, unit: "mL", imagePath: "" }],
        });
        expect(form.description).toBe("잔에 민트를 넣습니다.\n럼을 붓습니다.");
        expect(form.garnish).toBe("");
        expect(form.ingredients).toEqual([{ name: "화이트 럼", volume: "45", unit: "mL", proof: "" }]);
    });
});

describe("timeLabel", () => {
    const now = Date.parse("2027-01-10T12:00:00Z") / 1000;

    it("얼마 전인지 알려 주고 오래되면 날짜로 보여 줌", () => {
        expect(timeLabel(now - 20, now)).toBe("방금");
        expect(timeLabel(now + 5, now)).toBe("방금");
        expect(timeLabel(now - 5 * 60, now)).toBe("5분 전");
        expect(timeLabel(now - 3 * 3600, now)).toBe("3시간 전");
        expect(timeLabel(now - 2 * 86400, now)).toBe("2일 전");
        expect(timeLabel(Date.parse("2026-12-01T03:00:00Z") / 1000, now)).toBe("2026년 12월 1일");
    });
});

describe("저장하기 전 확인", () => {
    const filled: RecipeFormValues = {
        name: "유자 하이볼",
        glass: "HIGHBALL",
        method: "BUILD",
        garnish: "",
        description: "저어요.",
        ingredients: [{ name: "진", volume: "45", unit: "mL", proof: "" }],
    };
    const withIngredient = (patch: Partial<RecipeFormValues["ingredients"][number]>) => ({
        ...filled,
        ingredients: [{ ...filled.ingredients[0], ...patch }],
    });

    it("공개하려면 이름, 재료, 만드는 법이 있어야 함", () => {
        expect(findFormError(filled, true)).toBeNull();
        expect(findFormError({ ...filled, name: " " }, true)).toBe("이름을 적어 주세요.");
        expect(findFormError({ ...filled, ingredients: [] }, true)).toBe("재료를 하나 이상 넣어 주세요.");
        expect(findFormError({ ...filled, description: "\n" }, true)).toBe("만드는 법을 적어 주세요.");
    });

    it("임시 저장은 이름만 있으면 됨", () => {
        expect(findFormError({ ...filled, ingredients: [], description: "" }, false)).toBeNull();
        expect(findFormError({ ...filled, name: "" }, false)).toBe("이름을 적어 주세요.");
    });

    it("용량과 도수의 범위를 확인", () => {
        expect(findFormError(withIngredient({ volume: "" }), false)).toBe("진의 용량을 적어 주세요.");
        expect(findFormError(withIngredient({ volume: "2001" }), false)).toBe("진의 용량은 2000까지 적을 수 있어요.");
        expect(findFormError(withIngredient({ volume: "0.001" }), false)).toBe("진의 용량을 적어 주세요.");
        expect(findFormError(withIngredient({ proof: "120" }), false)).toBe("진의 도수는 0부터 99까지 적을 수 있어요.");
        expect(findFormError(withIngredient({ volume: "", unit: "약간" }), true)).toBeNull();
    });
});
