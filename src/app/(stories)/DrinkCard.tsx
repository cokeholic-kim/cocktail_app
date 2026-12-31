"use client";

import Link from "next/link";
import type { ReactNode } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailPicture from "@/app/(common)/components/CocktailPicture";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { cocktailDetailPath, ingredientDetailPath, liquorDetailPath } from "@/app/(common)/detailPaths";
import { proofLabel } from "@/app/(common)/drinkLabels";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";

interface CardFrameProps {
    href: string;
    picture: ReactNode;
    name: string;
    detail?: string | null;
    linkLabel: string;
}

function CardFrame({ href, picture, name, detail, linkLabel }: CardFrameProps) {
    return (
        <Link href={href} className="group flex items-center gap-5 rounded-md bg-okbit px-5 py-4 text-ink">
            <span className="flex w-[72px] shrink-0 justify-center">{picture}</span>
            <span className="flex min-w-0 flex-col gap-0.5">
                <span className="font-display text-xl font-semibold group-hover:text-seokganju">{name}</span>
                {detail && <span className="line-clamp-2 text-[15px]">{detail}</span>}
                <span className="text-[15px] underline underline-offset-4">{linkLabel}</span>
            </span>
        </Link>
    );
}

function IngredientStoryCard({ name }: { name: string }) {
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll")?.data ?? [];
    const found = ingredients.find(({ ingredientName }) => ingredientName === name);
    const liquor = useLiquors()?.data?.find(({ ingredientName }) => ingredientName === name);

    return (
        <CardFrame
            href={liquor ? liquorDetailPath(name) : ingredientDetailPath(name)}
            picture={<IngredientDot name={name} className="h-14 w-14 border-2 border-ink" />}
            name={name}
            detail={found?.description}
            linkLabel={liquor ? "어떤 술인지 보기" : "어떤 재료인지 보기"}
        />
    );
}

function CocktailStoryCard({ name }: { name: string }) {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const found = cocktails.find(({ cocktailName }) => cocktailName === name);
    const ingredientNames = found?.ingredients.map(({ ingredientName }) => ingredientName).join(", ");

    return (
        <CardFrame
            href={cocktailDetailPath(name)}
            picture={found && <CocktailPicture cocktail={found} className="h-24 w-[72px]" />}
            name={name}
            detail={found && `${proofLabel(found.proof)}, ${ingredientNames}`}
            linkLabel="만드는 법 보기"
        />
    );
}

/** 글 중간에 넣는 술이나 칵테일. 누르면 소개나 레시피로 넘어감 */
export default function DrinkCard({ type, name }: { type: "ingredient" | "cocktail"; name: string }) {
    return type === "cocktail" ? <CocktailStoryCard name={name} /> : <IngredientStoryCard name={name} />;
}
