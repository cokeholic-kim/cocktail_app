import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import FavoriteButton from "@/app/(common)/components/FavoriteButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { glassLabel, proofLabel } from "@/app/(common)/drinkLabels";

export default function CocktailCard({ cocktail }: { cocktail: Cocktail }) {
    const ingredientNames = cocktail.ingredients.map(({ ingredientName }) => ingredientName).join(", ");

    return (
        <div className="relative min-w-0">
            <Link href={cocktailDetailPath(cocktail.cocktailName)} className="group flex min-w-0 flex-col gap-3">
                <span className={`${uiTokenStyles.card.picture} text-ink`}>
                    <CocktailPicture cocktail={cocktail} className="h-[130px] w-auto md:h-[168px]" />
                </span>
                <span className="flex min-w-0 flex-col gap-0.5">
                    <span className={`${uiTokenStyles.card.title} group-hover:text-seokganju`}>
                        {cocktail.cocktailName}
                    </span>
                    <span className={uiTokenStyles.card.description}>
                        {proofLabel(cocktail.proof)}, {glassLabel(cocktail.glass)}
                    </span>
                    <span className={`${uiTokenStyles.card.description} truncate`}>{ingredientNames}</span>
                </span>
            </Link>
            <FavoriteButton cocktailName={cocktail.cocktailName} />
        </div>
    );
}
