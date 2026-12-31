import type { Cocktail } from "@/app/(cocktails)/typeinterface";

export interface MissingOne {
    ingredientName: string;
    cocktailNames: string[];
}

/** 가진 재료로 만들 수 있는 칵테일과, 하나만 더 있으면 되는 재료(만들 수 있는 잔이 많은 순)를 찾음 */
export function findCocktails(cocktails: Cocktail[], owned: string[]) {
    const ownedNames = new Set(owned);
    const ready: Cocktail[] = [];
    const byMissing = new Map<string, string[]>();

    if (owned.length > 0) {
        for (const cocktail of cocktails) {
            const names = [...new Set(cocktail.ingredients.map(({ ingredientName }) => ingredientName))];
            const missing = names.filter((name) => !ownedNames.has(name));

            if (names.length > 0 && missing.length === 0) {
                ready.push(cocktail);
            } else if (missing.length === 1 && names.length > 1) {
                byMissing.set(missing[0], [...(byMissing.get(missing[0]) ?? []), cocktail.cocktailName]);
            }
        }
    }

    const missingOne = [...byMissing]
        .map(([ingredientName, cocktailNames]): MissingOne => ({ ingredientName, cocktailNames }))
        .sort((a, b) => b.cocktailNames.length - a.cocktailNames.length);

    return { ready, missingOne };
}

/** 재료마다 몇 개의 칵테일에 쓰이는지 셈 */
export function countIngredientUses(cocktails: Cocktail[]): Map<string, number> {
    const uses = new Map<string, number>();
    for (const cocktail of cocktails) {
        for (const name of new Set(cocktail.ingredients.map(({ ingredientName }) => ingredientName))) {
            uses.set(name, (uses.get(name) ?? 0) + 1);
        }
    }
    return uses;
}

/** "네그로니, 가리발디, 모히토 외 2잔" */
export function summarizeNames(names: string[], max = 3): string {
    const shown = names.slice(0, max).join(", ");
    return names.length > max ? `${shown} 외 ${names.length - max}잔` : shown;
}
