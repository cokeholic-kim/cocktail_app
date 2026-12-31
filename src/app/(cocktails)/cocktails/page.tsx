"use client";

import CocktailPageBody from "./CocktailPageBody";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";

function CocktailsPage() {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const glass = useApiBody<string[]>("/cocktail/glass");
    const method = useApiBody<string[]>("/cocktail/method");
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");

    const addForm = glass?.ok && method?.ok && ingredients?.ok
        ? { glass: glass.data, method: method.data, ingredients: ingredients.data }
        : null;
    const isAddFormFailed = [glass, method, ingredients].some((result) => result?.ok === false);

    return (
        <>
            <DataStateNotice state={resolveListState(cocktails)} pageLabel="칵테일" />
            {isAddFormFailed && <DataStateNotice state="error" pageLabel="칵테일 등록 정보" />}
            <CocktailPageBody cocktails={cocktails?.data ?? []} addForm={addForm} />
        </>
    );
}

export default CocktailsPage;
