import Link from "next/link";
import { RiThumbUpLine } from "react-icons/ri";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { proofLabel } from "@/app/(common)/drinkLabels";
import { recipeDetailPath, type Recipe } from "./recipe";

export default function RecipeCard({ recipe }: { recipe: Recipe }) {
    return (
        <Link href={recipeDetailPath(recipe.id)} className="group flex min-w-0 flex-col gap-3">
            <span className={`${uiTokenStyles.card.picture} relative text-ink`}>
                <CocktailPicture cocktail={recipe} className="h-[130px] w-auto md:h-[168px]" />
                {recipe.hasLiquor && (
                    <span className="absolute left-2.5 top-2.5 rounded-full bg-seokganju px-2.5 py-0.5 text-sm font-semibold text-white">
                        우리 술
                    </span>
                )}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className={`${uiTokenStyles.card.title} break-words group-hover:text-seokganju`}>
                    {recipe.cocktailName}
                </span>
                <span className={`${uiTokenStyles.card.description} truncate`}>{recipe.nickName}</span>
                <span className={`${uiTokenStyles.card.description} flex items-center gap-3`}>
                    {proofLabel(recipe.proof)}
                    <span className="flex items-center gap-1">
                        <RiThumbUpLine aria-hidden="true" className="h-[18px] w-[18px]" />
                        <span className="sr-only">좋아요</span>
                        {recipe.likeCount}
                    </span>
                </span>
            </span>
        </Link>
    );
}
