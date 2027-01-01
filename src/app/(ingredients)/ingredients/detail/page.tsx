"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailCard from "@/app/(home)/cocktailCard";
import { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, liquorDetailPath } from "@/app/(common)/detailPaths";
import { categoryLabel } from "@/app/(common)/drinkLabels";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import { usePantry } from "@/app/(common)/usePantry";
import RelatedStories from "@/app/(stories)/RelatedStories";
import type { Ingredient } from "../page";

const CARD_COUNT = 8;

function UsedCocktails({ ingredient }: { ingredient: Ingredient }) {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const names = ingredient.usedCocktail?.map(({ cocktailName }) => cocktailName) ?? [];
    const cards = cocktails.filter(({ cocktailName }) => names.includes(cocktailName));

    return (
        <section className={`${uiTokenStyles.layout.gutter} py-8 md:py-12`}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6">
                <h2 className={uiTokenStyles.heading.section}>
                    {names.length > 0 ? `이 재료를 쓰는 칵테일 ${names.length}개` : "아직 이 재료를 쓰는 칵테일이 없어요"}
                </h2>
                {cards.length > CARD_COUNT && (
                    <Link
                        href={`/cocktails?ingredient=${encodeURIComponent(ingredient.ingredientName)}`}
                        className={`${uiTokenStyles.button.text} font-semibold text-ink`}
                    >
                        {names.length}개 모두 보기
                    </Link>
                )}
            </div>
            {cards.length > 0 ? (
                <div className={uiTokenStyles.layout.grid}>
                    {cards.slice(0, CARD_COUNT).map((cocktail) => (
                        <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                    ))}
                </div>
            ) : (
                // 전체 목록을 아직 받지 못했으면 이름만 보여 줌
                <ul className="flex flex-wrap gap-x-5">
                    {names.map((name) => (
                        <li key={name}>
                            <Link href={cocktailDetailPath(name)} className={`${uiTokenStyles.button.text} text-ink`}>
                                {name}
                            </Link>
                        </li>
                    ))}
                </ul>
            )}
        </section>
    );
}

function IngredientDetail() {
    const name = useSearchParams().get("name") ?? "";
    const result = useApiBody<Ingredient>(`/ingredient/getDetail?name=${encodeURIComponent(name)}`);
    const liquors = useLiquors()?.data ?? [];
    const { owned, toggle } = usePantry();

    usePageTitle(result?.data && `${result.data.ingredientName} 들어간 칵테일 레시피`);

    if (!result?.ok) {
        return <DetailNotice result={result} name={name} listPath="/ingredients" listLabel="재료 목록" />;
    }

    const ingredient = result.data;
    const isOwned = owned.includes(ingredient.ingredientName);

    return (
        <article>
            <div className={`${uiTokenStyles.layout.gutter} bg-okbit pb-8 pt-3 md:pb-10`}>
                <Link href="/ingredients" className={`${uiTokenStyles.button.text} text-ink`}>
                    재료 목록
                </Link>
                <div className="mt-2 flex items-start gap-4 md:gap-8">
                    {hasPhoto(ingredient.imagePath) ? (
                        <Image
                            src={ingredient.imagePath}
                            alt=""
                            width={160}
                            height={160}
                            className="h-20 w-20 shrink-0 rounded-md bg-white object-contain md:h-40 md:w-40"
                        />
                    ) : (
                        <IngredientDot
                            name={ingredient.ingredientName}
                            className="mt-1 h-14 w-14 border-2 border-ink md:h-20 md:w-20"
                        />
                    )}
                    <div className="min-w-0">
                        <h1 className="font-display text-[32px] font-semibold leading-tight md:text-[44px]">
                            {ingredient.ingredientName}
                        </h1>
                        <p className="mt-1 text-muted">
                            {[ingredient.enName, categoryLabel(ingredient.category)].filter(Boolean).join(", ")}
                        </p>
                        {ingredient.description && <p className="mt-3 max-w-[40em]">{ingredient.description}</p>}
                        <button
                            type="button"
                            aria-pressed={isOwned}
                            className={`${isOwned ? uiTokenStyles.button.primary : uiTokenStyles.button.secondary} mt-5`}
                            onClick={() => toggle(ingredient.ingredientName)}
                        >
                            {isOwned ? "내 재료에 있어요" : "내 재료에 추가"}
                        </button>
                        {liquors.some(({ ingredientName }) => ingredientName === ingredient.ingredientName) && (
                            <Link
                                href={liquorDetailPath(ingredient.ingredientName)}
                                className={`${uiTokenStyles.button.text} ml-5 text-ink`}
                            >
                                이 술 이야기 보기
                            </Link>
                        )}
                    </div>
                </div>
            </div>
            <UsedCocktails ingredient={ingredient} />
            <RelatedStories type="ingredient" name={ingredient.ingredientName} />
        </article>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function IngredientDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <IngredientDetail />
        </Suspense>
    );
}
