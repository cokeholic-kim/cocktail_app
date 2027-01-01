import { searchByText } from "@/app/(common)/searchText";
import type { Cocktail } from "../typeinterface";

export const PROOF_OPTIONS = [
    { value: "", label: "전체" },
    { value: "low", label: "15도 미만" },
    { value: "mid", label: "15도에서 25도" },
    { value: "high", label: "25도 초과" },
];

interface CocktailFilters {
    search: string;
    proof: string;
    method: string;
    /** 이 이름과 똑같은 재료가 들어간 칵테일만 */
    ingredient: string;
}

function proofRange(proof: number): string {
    if (proof < 15) return "low";
    return proof <= 25 ? "mid" : "high";
}

export function filterCocktails(cocktails: Cocktail[], filters: CocktailFilters): Cocktail[] {
    const found = searchByText(cocktails, filters.search, ({ cocktailName, ingredients }) => [
        cocktailName,
        ...ingredients.map(({ ingredientName }) => ingredientName),
    ]);

    return found.filter(({ proof, method, ingredients }) => {
        const names = ingredients.map(({ ingredientName }) => ingredientName);
        return (
            (!filters.proof || proofRange(proof) === filters.proof) &&
            (!filters.method || method === filters.method) &&
            (!filters.ingredient || names.includes(filters.ingredient))
        );
    });
}
