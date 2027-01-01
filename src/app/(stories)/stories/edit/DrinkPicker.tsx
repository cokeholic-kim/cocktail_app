"use client";

import { useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { useApiBody } from "@/app/(common)/useApiBody";
import SearchBox from "@/app/common/components/searchBox";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";

const RESULT_COUNT = 12;

export default function DrinkPicker({ onPick }: { onPick: (drink: { type: "ingredient" | "cocktail"; name: string }) => void }) {
    const [search, setSearch] = useState("");
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll")?.data ?? [];
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const word = search.trim();
    const found = [
        ...ingredients.map(({ ingredientName }) => ({ type: "ingredient" as const, name: ingredientName, label: "재료" })),
        ...cocktails.map(({ cocktailName }) => ({ type: "cocktail" as const, name: cocktailName, label: "칵테일" })),
    ].filter(({ name }) => word && name.includes(word));

    return (
        <div>
            <SearchBox label="글에 넣을 술이나 칵테일 찾기" placeHolder="예: 안동소주" value={search} setSearchValue={setSearch} />
            {word && found.length === 0 && <p className="mt-3 text-muted">맞는 술이나 칵테일이 없어요.</p>}
            <ul className="mt-3 flex flex-wrap gap-2">
                {found.slice(0, RESULT_COUNT).map(({ type, name, label }) => (
                    <li key={`${type}-${name}`}>
                        <button
                            type="button"
                            className="min-h-[44px] rounded-md border-[1.5px] border-ink bg-white px-3.5 hover:bg-okbit"
                            onClick={() => onPick({ type, name })}
                        >
                            {name} <span className="text-[15px] text-muted">{label}</span>
                        </button>
                    </li>
                ))}
            </ul>
        </div>
    );
}
