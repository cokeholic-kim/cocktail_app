"use client";

import { useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import PhotoButton from "@/app/(common)/components/PhotoButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import SearchBox from "@/app/common/components/searchBox";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import type { StoryBlock } from "../../story";

const TEXT_BLOCKS = [
    { type: "paragraph", label: "문단" },
    { type: "heading", label: "소제목" },
    { type: "quote", label: "인용" },
] as const;

const RESULT_COUNT = 12;

function DrinkPicker({ onPick }: { onPick: (block: StoryBlock) => void }) {
    const [search, setSearch] = useState("");
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll")?.data ?? [];
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const word = search.trim();
    const found = [
        ...ingredients.map(({ ingredientName }) => ({ type: "ingredient" as const, name: ingredientName, label: "재료" })),
        ...cocktails.map(({ cocktailName }) => ({ type: "cocktail" as const, name: cocktailName, label: "칵테일" })),
    ].filter(({ name }) => word && name.includes(word));

    return (
        <div className="mt-4">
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

/** 본문에 넣을 것을 고르는 줄 */
export default function AddBlock({ label, onAdd }: { label: string; onAdd: (block: StoryBlock) => void }) {
    const [isPicking, setIsPicking] = useState(false);

    return (
        <div role="group" aria-label={label} className="rounded-md bg-okbit p-4">
            <p className="mb-3 font-semibold">{label}</p>
            <div className="flex flex-wrap items-start gap-2">
                {TEXT_BLOCKS.map(({ type, label: blockLabel }) => (
                    <button
                        key={type}
                        type="button"
                        className={uiTokenStyles.button.secondary}
                        onClick={() => onAdd({ type, text: "" })}
                    >
                        {blockLabel}
                    </button>
                ))}
                <PhotoButton label="사진" onUploaded={(path) => onAdd({ type: "image", path, caption: "" })} />
                <button
                    type="button"
                    aria-expanded={isPicking}
                    className={uiTokenStyles.button.secondary}
                    onClick={() => setIsPicking(!isPicking)}
                >
                    술·칵테일 카드
                </button>
            </div>
            {isPicking && (
                <DrinkPicker
                    onPick={(block) => {
                        onAdd(block);
                        setIsPicking(false);
                    }}
                />
            )}
        </div>
    );
}
