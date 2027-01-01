"use client";

import Link from "next/link";
import { useState } from "react";
import type { Ingredient } from "@/app/(cocktails)/typeinterface";
import { ingredientDetailPath } from "@/app/(common)/detailPaths";
import { amountLabel } from "@/app/(common)/drinkLabels";
import { IngredientDot } from "./IngredientChip";
import { uiTokenStyles } from "./uiTokens";

const SERVINGS = [1, 2, 4];

interface IngredientListProps {
    /** isRegistered가 false면 재료 화면이 없는, 회원이 직접 적은 재료 */
    ingredients: (Ingredient & { isRegistered?: boolean })[];
}

export function IngredientList({ ingredients }: IngredientListProps) {
    const [servings, setServings] = useState(1);

    return (
        <section aria-label="재료" className="min-w-0">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
                <h2 className={uiTokenStyles.heading.section}>재료</h2>
                <div
                    role="group"
                    aria-label="몇 잔을 만들까요"
                    className="flex divide-x-[1.5px] divide-ink rounded-md border-[1.5px] border-ink"
                >
                    {SERVINGS.map((count) => (
                        <button
                            key={count}
                            type="button"
                            aria-pressed={servings === count}
                            onClick={() => setServings(count)}
                            className={`min-h-[44px] px-4 ${servings === count ? "bg-noerok text-white" : "text-ink hover:bg-okbit"}`}
                        >
                            {count}잔
                        </button>
                    ))}
                </div>
            </div>
            <ul>
                {ingredients.map(({ ingredientName, volume, unit, isRegistered = true }) => (
                    <li key={ingredientName} className="flex min-h-[60px] items-center gap-3.5 border-b border-line">
                        <IngredientDot name={ingredientName} className="h-[26px] w-[26px] border-[1.5px] border-ink" />
                        {isRegistered ? (
                            <Link
                                href={ingredientDetailPath(ingredientName)}
                                className="flex min-h-[44px] min-w-0 flex-1 items-center font-semibold hover:text-seokganju"
                            >
                                {ingredientName}
                            </Link>
                        ) : (
                            <span className="min-w-0 flex-1 break-words font-semibold">{ingredientName}</span>
                        )}
                        <span className="shrink-0">{amountLabel(volume, unit, servings)}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

export function Steps({ steps }: { steps: string[] }) {
    if (steps.length === 0) {
        return null;
    }

    return (
        <section aria-label="만드는 법" className="min-w-0">
            <h2 className={`${uiTokenStyles.heading.section} mb-4`}>만드는 법</h2>
            {steps.length === 1 ? (
                <p className="break-words text-lg">{steps[0]}</p>
            ) : (
                <ol className="space-y-4">
                    {steps.map((step, index) => (
                        <li key={index} className="flex gap-4 text-lg">
                            <span aria-hidden="true" className="min-w-[1.2em] font-display font-semibold text-seokganju">
                                {index + 1}
                            </span>
                            <span className="min-w-0 break-words">{step}</span>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}
