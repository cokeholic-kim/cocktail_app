import Link from "next/link";
import { summarizeNames, type MissingOne, type ReadyCocktail } from "@/app/(common)/cocktailFinder";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, swappedCocktailPath } from "@/app/(common)/detailPaths";
import { applySwap, swapLabel } from "@/app/(common)/liquorSwap";

const MISSING_COUNT = 5;

interface FinderResultProps {
    ready: ReadyCocktail[];
    missingOne: MissingOne[];
    hasOwned: boolean;
    onAdd: (ingredientName: string) => void;
}

export default function FinderResult({ ready, missingOne, hasOwned, onAdd }: FinderResultProps) {
    let headline = "재료를 고르면 여기에 칵테일이 나와요";
    if (ready.length > 0) {
        headline = `지금 만들 수 있는 ${ready.length}잔`;
    } else if (hasOwned) {
        headline = "아직 만들 수 있는 칵테일이 없어요";
    }

    return (
        <>
            <h2 role="status" className={`${uiTokenStyles.heading.section} mb-6`}>
                {headline}
            </h2>
            <ul className="grid grid-cols-2 gap-x-5 gap-y-7 sm:grid-cols-3">
                {ready.map(({ cocktail, swap, standIns }) => (
                    <li key={cocktail.cocktailName} className="min-w-0">
                        <Link
                            href={
                                swap
                                    ? swappedCocktailPath(cocktail.cocktailName, swap.liquorName)
                                    : cocktailDetailPath(cocktail.cocktailName)
                            }
                            className="flex flex-col items-center gap-2 text-center hover:text-chija"
                        >
                            <CocktailPicture
                                cocktail={swap ? applySwap(cocktail, swap) : cocktail}
                                className="h-[140px] w-full md:h-[160px]"
                            />
                            <span className="font-display text-lg font-semibold leading-snug">
                                {cocktail.cocktailName}
                            </span>
                            {swap && <span className="text-[15px] font-semibold text-chija">{swapLabel(swap)}</span>}
                            {standIns?.map(({ neededName, note }) => (
                                <span key={neededName} className="text-[15px] text-noerok-pale">
                                    {note}
                                </span>
                            ))}
                        </Link>
                    </li>
                ))}
            </ul>
            {missingOne.length > 0 && (
                <section className={ready.length > 0 ? "mt-11" : ""}>
                    <h2 className="mb-2.5 font-display text-[22px] font-semibold">하나만 더 있으면</h2>
                    <ul>
                        {missingOne.slice(0, MISSING_COUNT).map(({ ingredientName, cocktailNames }) => (
                            <li key={ingredientName} className="flex items-center gap-4 border-t border-noerok-line py-3">
                                <IngredientDot name={ingredientName} className="h-[30px] w-[30px] border-white" />
                                <p className="min-w-0 flex-1">
                                    <span className="block font-semibold">
                                        {ingredientName} 하나면 {cocktailNames.length}잔 더
                                    </span>
                                    <span className="block text-sm text-noerok-pale">{summarizeNames(cocktailNames)}</span>
                                </p>
                                <button
                                    type="button"
                                    aria-label={`${ingredientName} 추가`}
                                    className="min-h-[44px] shrink-0 rounded-md border-[1.5px] border-noerok-soft px-4 hover:border-white"
                                    onClick={() => onAdd(ingredientName)}
                                >
                                    추가
                                </button>
                            </li>
                        ))}
                    </ul>
                </section>
            )}
        </>
    );
}
