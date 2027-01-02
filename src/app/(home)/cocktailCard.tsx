import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailPicture, { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import FavoriteButton from "@/app/(common)/components/FavoriteButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, swappedCocktailPath } from "@/app/(common)/detailPaths";
import { glassLabel, proofLabel } from "@/app/(common)/drinkLabels";
import { applySwap, swapLabel, type Swap } from "@/app/(common)/liquorSwap";

interface CocktailCardProps {
    cocktail: Cocktail;
    /** 전통주로 바꾼 레시피로 보여 줄 때 */
    swap?: Swap;
}

export default function CocktailCard({ cocktail: original, swap }: CocktailCardProps) {
    const cocktail = swap ? applySwap(original, swap) : original;
    const ingredientNames = cocktail.ingredients.map(({ ingredientName }) => ingredientName).join(", ");

    return (
        <div className="relative min-w-0">
            <Link
                href={
                    swap
                        ? swappedCocktailPath(cocktail.cocktailName, swap.liquorName)
                        : cocktailDetailPath(cocktail.cocktailName)
                }
                className="group flex min-w-0 flex-col gap-3"
            >
                {hasPhoto(cocktail.imagePath) ? (
                    <CocktailPicture cocktail={cocktail} className={`${uiTokenStyles.card.photo} w-full`} />
                ) : (
                    <span className={`${uiTokenStyles.card.picture} text-ink`}>
                        <CocktailPicture cocktail={cocktail} className="h-[130px] w-auto md:h-[168px]" />
                    </span>
                )}
                <span className="flex min-w-0 flex-col gap-0.5">
                    <span className={`${uiTokenStyles.card.title} group-hover:text-seokganju`}>
                        {cocktail.cocktailName}
                    </span>
                    {swap ? (
                        <span className="text-[15px] font-semibold text-seokganju">{swapLabel(swap)}</span>
                    ) : (
                        <span className={uiTokenStyles.card.description}>
                            {proofLabel(cocktail.proof)}, {glassLabel(cocktail.glass)}
                        </span>
                    )}
                    <span className={`${uiTokenStyles.card.description} truncate`}>{ingredientNames}</span>
                </span>
            </Link>
            <FavoriteButton cocktailName={cocktail.cocktailName} />
        </div>
    );
}
