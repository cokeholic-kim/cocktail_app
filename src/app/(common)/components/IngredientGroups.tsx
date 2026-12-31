"use client";

import type { ReactNode } from "react";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { categoryLabel, categoryOrder } from "@/app/(common)/drinkLabels";
import { NoticePanel } from "./dataStateNotice";
import FilterGroup from "./FilterGroup";

interface IngredientGroupsProps {
    ingredients: Ingredient[];
    uses: Map<string, number>;
    search: string;
    /** 이 분류만 보여 줌. 빈 문자열이면 전체 */
    category: string;
    onCategoryChange: (category: string) => void;
    listClassName: string;
    renderItem: (ingredient: Ingredient) => ReactNode;
}

/** 재료를 분류로 묶고 많이 쓰는 순으로 보여 줌. 검색 중에는 고른 분류와 상관없이 모두 찾음 */
export default function IngredientGroups({
    ingredients,
    uses,
    search,
    category: selectedCategory,
    onCategoryChange,
    listClassName,
    renderItem,
}: IngredientGroupsProps) {
    const keyword = search.trim().toLowerCase();
    const found = ingredients.filter(({ ingredientName, enName }) =>
        `${ingredientName}\n${enName ?? ""}`.toLowerCase().includes(keyword)
    );
    const categories = [...new Set(found.map(({ category }) => category))].sort(
        (a, b) => categoryOrder(a) - categoryOrder(b)
    );
    const shownCategories =
        keyword === "" && categories.includes(selectedCategory) ? [selectedCategory] : categories;

    if (found.length === 0) {
        return <NoticePanel title={`‘${search.trim()}’ 재료를 찾지 못했어요`} description="다른 이름으로 찾아 보세요." />;
    }

    return (
        <div className="space-y-7">
            {keyword === "" && categories.length > 1 && (
                <FilterGroup
                    label="분류"
                    options={[
                        { value: "", label: "전체" },
                        ...categories.map((category) => ({ value: category, label: categoryLabel(category) })),
                    ]}
                    selected={categories.includes(selectedCategory) ? selectedCategory : ""}
                    onSelect={onCategoryChange}
                />
            )}
            {shownCategories.map((category) => (
                <section key={category} aria-label={categoryLabel(category)}>
                    <h2 className="mb-2.5 font-semibold">{categoryLabel(category)}</h2>
                    <ul className={listClassName}>
                        {found
                            .filter((ingredient) => ingredient.category === category)
                            .sort((a, b) => (uses.get(b.ingredientName) ?? 0) - (uses.get(a.ingredientName) ?? 0))
                            .map((ingredient) => (
                                <li key={ingredient.ingredientName} className="min-w-0">
                                    {renderItem(ingredient)}
                                </li>
                            ))}
                    </ul>
                </section>
            ))}
        </div>
    );
}
