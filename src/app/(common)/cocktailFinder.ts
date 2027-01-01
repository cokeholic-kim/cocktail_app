import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { findSwap, type Liquor, type Swap } from "./liquorSwap";

export interface MissingOne {
    ingredientName: string;
    cocktailNames: string[];
}

export interface ReadyCocktail {
    cocktail: Cocktail;
    /** 가진 전통주로 재료 하나를 바꿔야 만들 수 있을 때 */
    swap?: Swap;
}

/**
 * 가진 재료로 만들 수 있는 칵테일과, 하나만 더 있으면 되는 재료(만들 수 있는 잔이 많은 순)를 찾음.
 * 가진 전통주는 짝이 되는 술 하나를 대신할 수 있고, 원래 레시피대로 만드는 칵테일이 먼저 나옴
 */
export function findCocktails(cocktails: Cocktail[], owned: string[], liquors: Liquor[] = []) {
    const ownedNames = new Set(owned);
    const ownedLiquors = liquors.filter(({ ingredientName }) => ownedNames.has(ingredientName));
    const ready: ReadyCocktail[] = [];
    const swapped: ReadyCocktail[] = [];
    const byMissing = new Map<string, string[]>();

    if (owned.length > 0) {
        for (const cocktail of cocktails) {
            const names = [...new Set(cocktail.ingredients.map(({ ingredientName }) => ingredientName))];
            const missing = names.filter((name) => !ownedNames.has(name));

            if (names.length > 0 && missing.length === 0) {
                ready.push({ cocktail });
                continue;
            }

            const swap = ownedLiquors
                .map((liquor) => findSwap(cocktail, liquor))
                .find((found) => found !== null && missing.includes(found.replacedName));
            const stillMissing = swap ? missing.filter((name) => name !== swap.replacedName) : missing;

            if (swap && stillMissing.length === 0) {
                swapped.push({ cocktail, swap });
            } else if (stillMissing.length === 1 && names.length > 1) {
                byMissing.set(stillMissing[0], [...(byMissing.get(stillMissing[0]) ?? []), cocktail.cocktailName]);
            }
        }
    }

    const missingOne = [...byMissing]
        .map(([ingredientName, cocktailNames]): MissingOne => ({ ingredientName, cocktailNames }))
        .sort((a, b) => b.cocktailNames.length - a.cocktailNames.length);

    return { ready: [...ready, ...swapped], missingOne };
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
