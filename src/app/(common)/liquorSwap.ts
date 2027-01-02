import type { Cocktail } from "@/app/(cocktails)/typeinterface";

export interface Liquor {
    ingredientName: string;
    enName: string;
    kind: string;
    area: string;
    region: string;
    proof: number;
    base: string;
    story: string;
    imagePath: string;
    /** 테이스팅 노트를 모은 화면의 번호. 아직 없으면 null */
    drinkId: number | null;
    /** 이 술로 대신할 수 있는 술과 어울리는 이유 */
    substitutes: { ingredientName: string; note: string }[];
}

export interface Swap {
    liquorName: string;
    replacedName: string;
    note: string;
}

const uses = (cocktail: Cocktail, name: string) =>
    cocktail.ingredients.some(({ ingredientName }) => ingredientName === name);

/** 이 칵테일에서 전통주로 대신할 수 있는 술. 대신할 술이 없거나 이미 그 전통주를 쓰면 null */
export function findSwap(cocktail: Cocktail, liquor: Liquor): Swap | null {
    if (uses(cocktail, liquor.ingredientName)) {
        return null;
    }
    const match = liquor.substitutes.find(({ ingredientName }) => uses(cocktail, ingredientName));
    return match ? { liquorName: liquor.ingredientName, replacedName: match.ingredientName, note: match.note } : null;
}

export function applySwap(cocktail: Cocktail, { liquorName, replacedName }: Swap): Cocktail {
    return {
        ...cocktail,
        // 사진은 원래 술로 만든 잔이라, 바꾼 레시피는 재료 비율 그림으로 보여 줌
        imagePath: "",
        ingredients: cocktail.ingredients.map((ingredient) =>
            ingredient.ingredientName === replacedName ? { ...ingredient, ingredientName: liquorName } : ingredient
        ),
    };
}

/** 처음부터 전통주로 만드는 칵테일 */
export function findLiquorCocktails(cocktails: Cocktail[], liquors: Liquor[]): Cocktail[] {
    return cocktails.filter((cocktail) => liquors.some(({ ingredientName }) => uses(cocktail, ingredientName)));
}

export const swapLabel = ({ liquorName, replacedName }: Swap) => `${replacedName} 대신 ${withRo(liquorName)}`;

/** 받침에 맞춰 "로"나 "으로"를 붙임 (문배주로, 고소리술로) */
function withRo(word: string): string {
    const code = word.charCodeAt(word.length - 1) - 0xac00;
    const final = code >= 0 && code < 11172 ? code % 28 : 0;
    // 받침이 없거나 ㄹ이면 "로"
    return word + (final === 0 || final === 8 ? "로" : "으로");
}
