"use client";

import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { countIngredientUses, findCocktails, summarizeNames } from "@/app/(common)/cocktailFinder";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import IngredientChip from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, liquorDetailPath } from "@/app/(common)/detailPaths";
import { findLiquorCocktails, type Liquor } from "@/app/(common)/liquorSwap";
import { usePantry } from "@/app/(common)/usePantry";

const CHIP_COUNT = 12;
const MOBILE_CHIP_COUNT = 8;
const LIQUOR_CHIP_COUNT = 6;
const MOBILE_LIQUOR_CHIP_COUNT = 4;
const RESULT_COUNT = 3;

interface ChipRowProps {
    label: string;
    names: string[];
    mobileCount: number;
    owned: string[];
    onToggle: (name: string) => void;
}

function ChipRow({ label, names, mobileCount, owned, onToggle }: ChipRowProps) {
    if (names.length === 0) {
        return null;
    }

    return (
        <div>
            <p aria-hidden="true" className="mb-2 text-[15px] font-semibold">
                {label}
            </p>
            <div role="group" aria-label={label} className="flex flex-wrap gap-2 md:gap-2.5">
                {names.map((name, index) => (
                    <span key={name} className={index < mobileCount ? "" : "hidden md:block"}>
                        <IngredientChip
                            onDark
                            name={name}
                            selected={owned.includes(name)}
                            onToggle={() => onToggle(name)}
                        />
                    </span>
                ))}
            </div>
        </div>
    );
}

/** 홈 첫 화면. 재료를 누르면 만들 수 있는 칵테일을 바로 보여 줌 */
export default function PantryHero({ cocktails, liquors }: { cocktails: Cocktail[]; liquors: Liquor[] }) {
    const { owned, toggle } = usePantry();
    const { ready, missingOne } = findCocktails(cocktails, owned);
    const liquorNames = liquors.map(({ ingredientName }) => ingredientName);
    const popular = [...countIngredientUses(cocktails)]
        .filter(([name]) => !liquorNames.includes(name))
        .sort((a, b) => b[1] - a[1])
        .slice(0, CHIP_COUNT)
        .map(([name]) => name);

    // 바로 만들 수 있는 전통주 칵테일이 있는 술만 앞에 보여 줌
    const liquorChips = liquorNames
        .filter((_, index) => findLiquorCocktails(cocktails, [liquors[index]]).length > 0)
        .slice(0, LIQUOR_CHIP_COUNT);
    const ownedLiquor = liquorNames.findLast((name) => owned.includes(name));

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
                <ChipRow
                    label="우리 술"
                    names={liquorChips}
                    mobileCount={MOBILE_LIQUOR_CHIP_COUNT}
                    owned={owned}
                    onToggle={toggle}
                />
                <ChipRow
                    label="많이 쓰는 재료"
                    names={popular}
                    mobileCount={MOBILE_CHIP_COUNT}
                    owned={owned}
                    onToggle={toggle}
                />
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
                    {ownedLiquor && (
                        <Link
                            href={liquorDetailPath(ownedLiquor)}
                            className={`${uiTokenStyles.button.text} self-start font-semibold`}
                        >
                            {ownedLiquor} 칵테일 모두 보기
                        </Link>
                    )}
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
