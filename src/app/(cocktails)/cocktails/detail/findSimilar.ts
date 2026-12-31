import type { Cocktail } from "../../typeinterface";

/** 겹치는 재료가 많은 순으로 다른 칵테일을 고름 */
export function findSimilar(cocktails: Cocktail[], target: Cocktail, max = 4) {
    const targetNames = new Set(target.ingredients.map(({ ingredientName }) => ingredientName));

    return cocktails
        .filter(({ cocktailName }) => cocktailName !== target.cocktailName)
        .map((cocktail) => ({
            cocktail,
            shared: cocktail.ingredients
                .map(({ ingredientName }) => ingredientName)
                .filter((name) => targetNames.has(name)),
        }))
        .filter(({ shared }) => shared.length > 0)
        .sort((a, b) => b.shared.length - a.shared.length)
        .slice(0, max);
}
