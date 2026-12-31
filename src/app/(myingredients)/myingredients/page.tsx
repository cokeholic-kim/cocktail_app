"use client";

import MyIngredientBody from "./MyIngredientBody";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";

function MyIngredient() {
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");
    const state = resolveListState(ingredients);

    return (
        <div>
            <DataStateNotice state={state} pageLabel="나의 재료" />
            {/* MyIngredientBody는 처음 받은 목록을 state로 복사하므로 목록이 온 뒤에 그림 */}
            {state === "ready" && <MyIngredientBody ingredients={ingredients?.data ?? []} />}
        </div>
    );
}

export default MyIngredient;
