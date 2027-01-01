import Link from "next/link";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { liquorDetailPath } from "@/app/(common)/detailPaths";
import { proofLabel } from "@/app/(common)/drinkLabels";
import type { Liquor } from "@/app/(common)/liquorSwap";

export default function LiquorCard({ liquor }: { liquor: Liquor }) {
    const { ingredientName, kind, region, proof, base } = liquor;

    return (
        <Link
            href={liquorDetailPath(ingredientName)}
            className="group flex h-full min-w-0 gap-4 rounded-md bg-okbit p-4 md:p-5"
        >
            <IngredientDot name={ingredientName} className="mt-0.5 h-9 w-9 border-[1.5px] border-ink" />
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className={`${uiTokenStyles.card.title} group-hover:text-seokganju`}>{ingredientName}</span>
                <span className="text-[15px]">
                    {region}, {kind}, {proofLabel(proof)}
                </span>
                <span className={uiTokenStyles.card.description}>{base}</span>
            </span>
        </Link>
    );
}
