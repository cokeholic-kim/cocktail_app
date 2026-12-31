"use client";

import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { countIngredientUses, findCocktails, summarizeNames } from "@/app/(common)/cocktailFinder";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import IngredientChip from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { usePantry } from "@/app/(common)/usePantry";

const CHIP_COUNT = 12;
const MOBILE_CHIP_COUNT = 8;
const RESULT_COUNT = 3;

/** 홈 첫 화면. 재료를 누르면 만들 수 있는 칵테일을 바로 보여 줌 */
export default function PantryHero({ cocktails }: { cocktails: Cocktail[] }) {
    const { owned, toggle } = usePantry();
    const { ready, missingOne } = findCocktails(cocktails, owned);
    const popular = [...countIngredientUses(cocktails)]
        .sort((a, b) => b[1] - a[1])
        .slice(0, CHIP_COUNT)
        .map(([name]) => name);

    let headline = "재료를 하나 이상 골라 주세요";
    if (ready.length > 0) {
        headline = `지금 ${ready.length}잔을 만들 수 있어요`;
    } else if (owned.length > 0) {
        headline = "아직 만들 수 있는 칵테일이 없어요";
    }

    // 고르기 전에는 예시로 목록 앞의 잔을 보여 줌
    const shown = (ready.length > 0 ? ready : owned.length > 0 ? [] : cocktails).slice(0, RESULT_COUNT);

    return (
        <section
            className={`${uiTokenStyles.layout.gutter} grid items-center gap-x-14 gap-y-8 bg-noerok py-8 text-white md:min-h-[540px] md:grid-cols-2 md:py-12`}
        >
            <div className="flex min-w-0 flex-col items-start gap-4 md:gap-5">
                <h1 className="font-display text-[30px] font-semibold leading-tight md:text-[44px]">
                    집에 있는 재료로
                    <br />뭘 만들 수 있을까요?
                </h1>
                <p className="text-noerok-pale">가진 재료를 누르면 만들 수 있는 칵테일을 바로 찾아 드려요.</p>
                {popular.length > 0 && (
                    <div role="group" aria-label="많이 쓰는 재료" className="flex flex-wrap gap-2 md:gap-2.5">
                        {popular.map((name, index) => (
                            <span key={name} className={index < MOBILE_CHIP_COUNT ? "" : "hidden md:block"}>
                                <IngredientChip
                                    onDark
                                    name={name}
                                    selected={owned.includes(name)}
                                    onToggle={() => toggle(name)}
                                />
                            </span>
                        ))}
                    </div>
                )}
                <Link href="/myingredients" className={uiTokenStyles.button.accent}>
                    전체 재료에서 고르기
                </Link>
            </div>
            {cocktails.length > 0 && (
                <div className="flex min-w-0 flex-col gap-4 md:gap-5">
                    <div role="status">
                        <p className="font-display text-xl font-semibold md:text-[22px]">{headline}</p>
                        {missingOne.length > 0 && (
                            <p className="mt-1 text-noerok-pale">
                                {missingOne[0].ingredientName} 하나면 {missingOne[0].cocktailNames.length}잔 더 만들 수
                                있어요. {summarizeNames(missingOne[0].cocktailNames)}
                            </p>
                        )}
                    </div>
                    {shown.length > 0 && (
                        <div className="grid grid-cols-3 gap-3 md:gap-4">
                            {shown.map((cocktail) => (
                                <Link
                                    key={cocktail.cocktailName}
                                    href={cocktailDetailPath(cocktail.cocktailName)}
                                    className="flex min-w-0 flex-col items-center gap-2 text-center hover:text-chija"
                                >
                                    <CocktailPicture cocktail={cocktail} className="h-[120px] w-full md:h-[200px]" />
                                    <span className="font-display text-base font-semibold leading-snug md:text-lg">
                                        {cocktail.cocktailName}
                                    </span>
                                </Link>
                            ))}
                        </div>
                    )}
                    {ready.length > RESULT_COUNT && (
                        <Link href="/myingredients?view=result" className={`${uiTokenStyles.button.text} self-start`}>
                            {ready.length}잔 모두 보기
                        </Link>
                    )}
                </div>
            )}
        </section>
    );
}
