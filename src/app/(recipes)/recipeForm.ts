import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { splitDescription } from "@/app/(common)/cocktailText";
import { estimateProof } from "./estimateProof";
import type { Recipe } from "./recipe";

/** 입력 칸의 값. 숫자도 적는 동안에는 글자로 둠 */
export interface IngredientValues {
    name: string;
    volume: string;
    unit: string;
    proof: string;
}

export interface RecipeFormValues {
    name: string;
    glass: string;
    method: string;
    garnish: string;
    description: string;
    ingredients: IngredientValues[];
}

export const UNITS_WITHOUT_VOLUME = ["약간", "적당량"];
export const UNITS = ["mL", "OZ", "ts", "TS", "DASH", "개", "장", "조각", "줄기", "방울", "꼬집", "샷", ...UNITS_WITHOUT_VOLUME];

export const EMPTY_FORM: RecipeFormValues = {
    name: "",
    glass: "HIGHBALL",
    method: "BUILD",
    garnish: "",
    description: "",
    ingredients: [],
};

const toNumber = (text: string) => (text.trim() === "" || !Number.isFinite(Number(text)) ? null : Number(text));

const MIN_VOLUME = 0.01;
const MAX_VOLUME = 2000;
const MAX_PROOF = 99;

/** 서버에 보내기 전에 고칠 곳을 알려 줌. 문제가 없으면 null. 공개할 때는 재료와 만드는 법도 있어야 함 */
export function findFormError(values: RecipeFormValues, isPublic: boolean): string | null {
    if (!values.name.trim()) {
        return "이름을 적어 주세요.";
    }
    for (const { name, volume, unit, proof } of values.ingredients) {
        if (!UNITS_WITHOUT_VOLUME.includes(unit)) {
            const amount = toNumber(volume) ?? 0;
            if (amount < MIN_VOLUME) {
                return `${name}의 용량을 적어 주세요.`;
            }
            if (amount > MAX_VOLUME) {
                return `${name}의 용량은 ${MAX_VOLUME}까지 적을 수 있어요.`;
            }
        }
        const alcohol = toNumber(proof) ?? 0;
        if (alcohol < 0 || alcohol > MAX_PROOF) {
            return `${name}의 도수는 0부터 ${MAX_PROOF}까지 적을 수 있어요.`;
        }
    }
    if (isPublic && values.ingredients.length === 0) {
        return "재료를 하나 이상 넣어 주세요.";
    }
    if (isPublic && !values.description.trim()) {
        return "만드는 법을 적어 주세요.";
    }
    return null;
}

/** 잔 그림과 예상 도수에 쓰는 재료 */
export const toIngredients = (values: IngredientValues[]) =>
    values.map(({ name, volume, unit, proof }) => ({
        ingredientName: name,
        volume: UNITS_WITHOUT_VOLUME.includes(unit) ? null : (toNumber(volume) ?? 0),
        unit,
        proof: toNumber(proof),
        imagePath: "",
    }));

/** 서버에 보낼 값 */
export function toRecipeBody(values: RecipeFormValues, liquors: Map<string, number>) {
    const ingredients = toIngredients(values.ingredients);
    return {
        name: values.name.trim(),
        proof: estimateProof(ingredients, values.method, liquors),
        glass: values.glass,
        method: values.method,
        garnish: values.garnish.trim(),
        description: values.description.trim(),
        ingredients: ingredients.map(({ ingredientName, volume, unit, proof }) => ({ name: ingredientName, volume, unit, proof })),
    };
}

/** 저장한 레시피나, 바꿔 만들 칵테일의 내용으로 입력 칸을 채움 */
export function toFormValues(source: Recipe | Pick<Cocktail, "cocktailName" | "glass" | "method" | "garnish" | "description" | "ingredients">): RecipeFormValues {
    const isRecipe = "id" in source;
    return {
        name: source.cocktailName,
        glass: source.glass,
        method: source.method,
        garnish: source.garnish === "없음" ? "" : (source.garnish ?? ""),
        // 공식 칵테일의 설명에는 영문 이름과 소개가 함께 있음
        description: isRecipe ? (source.description ?? "") : splitDescription(source.description).steps.join("\n"),
        ingredients: source.ingredients.map((ingredient) => ({
            name: ingredient.ingredientName,
            volume: ingredient.volume === null ? "" : String(ingredient.volume),
            unit: ingredient.unit,
            proof: "proof" in ingredient && ingredient.proof !== null ? String(ingredient.proof) : "",
        })),
    };
}
