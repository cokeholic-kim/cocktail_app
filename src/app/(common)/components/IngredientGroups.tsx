"use client";

import { useState, type ReactNode } from "react";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { categoryLabel, categoryOrder } from "@/app/(common)/drinkLabels";
import { NoticePanel } from "./dataStateNotice";

const FIRST_COUNT = 8;

interface IngredientGroupsProps {
    ingredients: Ingredient[];
    uses: Map<string, number>;
    search: string;
    /** 접혀 있어도 늘 보여 줄 재료 */
    pinned?: string[];
    listClassName: string;
    renderItem: (ingredient: Ingredient) => ReactNode;
    moreClassName?: string;
}

/** 재료를 분류로 묶고 많이 쓰는 순으로 보여 줌. 분류마다 8개까지만 펼쳐 두고, 검색 중에는 모두 보여 줌 */
export default function IngredientGroups({
    ingredients,
    uses,
    search,
    pinned = [],
    listClassName,
    renderItem,
    moreClassName = "",
}: IngredientGroupsProps) {
    const [opened, setOpened] = useState<string[]>([]);
    const keyword = search.trim().toLowerCase();
    const found = ingredients.filter(({ ingredientName, enName }) =>
        `${ingredientName}\n${enName ?? ""}`.toLowerCase().includes(keyword)
    );
    const categories = [...new Set(found.map(({ category }) => category))].sort(
        (a, b) => categoryOrder(a) - categoryOrder(b)
    );

    if (found.length === 0) {
        return <NoticePanel title={`‘${search.trim()}’ 재료를 찾지 못했어요`} description="다른 이름으로 찾아 보세요." />;
    }

    return (
        <div className="space-y-7">
            {categories.map((category) => {
                const items = found
                    .filter((ingredient) => ingredient.category === category)
                    .sort((a, b) => (uses.get(b.ingredientName) ?? 0) - (uses.get(a.ingredientName) ?? 0));
                const isOpen = keyword !== "" || opened.includes(category);
                const shown = isOpen
                    ? items
                    : items.filter(
                          ({ ingredientName }, index) => index < FIRST_COUNT || pinned.includes(ingredientName)
                      );
                const hiddenCount = items.length - shown.length;

                return (
                    <section key={category} aria-label={categoryLabel(category)}>
                        <h2 className="mb-2.5 font-semibold">{categoryLabel(category)}</h2>
                        <ul className={listClassName}>
                            {shown.map((ingredient) => (
                                <li key={ingredient.ingredientName} className="min-w-0">
                                    {renderItem(ingredient)}
                                </li>
                            ))}
                            {hiddenCount > 0 && (
                                <li className={moreClassName}>
                                    <button
                                        type="button"
                                        className="min-h-[44px] px-2 text-[15px] font-semibold text-navy underline underline-offset-4"
                                        onClick={() => setOpened((current) => [...current, category])}
                                    >
                                        {categoryLabel(category)} {hiddenCount}개 더 보기
                                    </button>
                                </li>
                            )}
                        </ul>
                    </section>
                );
            })}
        </div>
    );
}
