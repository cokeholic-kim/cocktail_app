"use client";

import { useApiBody } from "@/app/(common)/useApiBody";
import IngredientPageBody from "./IngredientPageBody";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";

export interface Ingredient {
    ingredientName: string;
    enName: string;
    category: string;
    imagePath: string;
    usedCocktail: [UsedCocktail] | null;
}

interface UsedCocktail {
    cocktailName: string;
    imagePath: string;
}

function IngredientsPage() {
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");

    return (
        <div>
            <DataStateNotice state={resolveListState(ingredients)} pageLabel="재료" />
            <IngredientPageBody ingredients={ingredients?.data ?? []} />
        </div>
    );
}

export default IngredientsPage;
