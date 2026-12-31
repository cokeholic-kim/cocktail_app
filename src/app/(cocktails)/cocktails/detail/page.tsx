"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { splitDescription } from "@/app/(common)/cocktailText";
import CocktailPicture, { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import FavoriteButton from "@/app/(common)/components/FavoriteButton";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import LabeledGlass from "@/app/(common)/components/LabeledGlass";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, ingredientDetailPath, swappedCocktailPath } from "@/app/(common)/detailPaths";
import { amountLabel, glassLabel, methodLabel, proofLabel } from "@/app/(common)/drinkLabels";
import { applySwap, findSwap, swapLabel, type Swap } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import RelatedStories from "@/app/(stories)/RelatedStories";
import { useLiquors } from "@/app/(common)/useLiquors";
import { findSimilar } from "./findSimilar";

const SERVINGS = [1, 2, 4];

function IngredientList({ cocktail }: { cocktail: Cocktail }) {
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
                {cocktail.ingredients.map(({ ingredientName, volume, unit }) => (
                    <li key={ingredientName} className="flex min-h-[60px] items-center gap-3.5 border-b border-line">
                        <IngredientDot name={ingredientName} className="h-[26px] w-[26px] border-[1.5px] border-ink" />
                        <Link
                            href={ingredientDetailPath(ingredientName)}
                            className="flex min-h-[44px] flex-1 items-center font-semibold hover:text-seokganju"
                        >
                            {ingredientName}
                        </Link>
                        <span className="shrink-0">{amountLabel(volume, unit, servings)}</span>
                    </li>
                ))}
            </ul>
        </section>
    );
}

/** 이 칵테일을 만들 수 있는 전통주. 누르면 바꾼 레시피를 보여 줌 */
function SwapOptions({ cocktailName, swaps }: { cocktailName: string; swaps: Swap[] }) {
    if (swaps.length === 0) {
        return null;
    }

    return (
        <section aria-label="우리 술로 바꿔 만들기" className="mt-9">
            <h2 className="mb-2.5 font-display text-[22px] font-semibold">우리 술로 바꿔 만들기</h2>
            <ul>
                {swaps.map((swap) => (
                    <li key={swap.liquorName} className="border-b border-line">
                        <Link
                            href={swappedCocktailPath(cocktailName, swap.liquorName)}
                            className="flex min-h-[60px] items-center gap-3.5 py-2 hover:text-seokganju"
                        >
                            <IngredientDot name={swap.liquorName} className="h-[26px] w-[26px] border-[1.5px] border-ink" />
                            <span className="min-w-0">
                                <span className="block font-semibold">{swapLabel(swap)}</span>
                                <span className="block text-[15px] text-muted">{swap.note}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function Steps({ steps }: { steps: string[] }) {
    if (steps.length === 0) {
        return null;
    }

    return (
        <section aria-label="만드는 법" className="min-w-0">
            <h2 className={`${uiTokenStyles.heading.section} mb-4`}>만드는 법</h2>
            {steps.length === 1 ? (
                <p className="text-lg">{steps[0]}</p>
            ) : (
                <ol className="space-y-4">
                    {steps.map((step, index) => (
                        <li key={index} className="flex gap-4 text-lg">
                            <span aria-hidden="true" className="min-w-[1.2em] font-display font-semibold text-seokganju">
                                {index + 1}
                            </span>
                            <span>{step}</span>
                        </li>
                    ))}
                </ol>
            )}
        </section>
    );
}

function SimilarCocktails({ cocktail }: { cocktail: Cocktail }) {
    const similar = findSimilar(useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [], cocktail);

    if (similar.length === 0) {
        return null;
    }

    return (
        <section className={`${uiTokenStyles.layout.gutter} pb-16`}>
            <h2 className={`${uiTokenStyles.heading.section} mb-4`}>같은 재료를 쓰는 칵테일</h2>
            <ul className="grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-4">
                {similar.map(({ cocktail: other, shared }) => (
                    <li key={other.cocktailName} className="min-w-0">
                        <Link
                            href={cocktailDetailPath(other.cocktailName)}
                            className="flex items-center gap-4 text-ink hover:text-seokganju"
                        >
                            <CocktailPicture cocktail={other} className="h-[110px] w-[84px]" />
                            <span className="min-w-0">
                                <span className={`${uiTokenStyles.card.title} block text-ink`}>
                                    {other.cocktailName}
                                </span>
                                <span className={`${uiTokenStyles.card.description} block`}>{shared.join(", ")}</span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}

function CocktailDetail() {
    const params = useSearchParams();
    const name = params.get("name") ?? "";
    const swapName = params.get("swap");
    const liquors = useLiquors();
    const result = useApiBody<Cocktail>(`/cocktail/getDetail?name=${encodeURIComponent(name)}`);

    if (!result?.ok) {
        return <DetailNotice result={result} name={name} listPath="/cocktails" listLabel="칵테일 목록" />;
    }

    if (swapName && !liquors) {
        return <DetailNotice result={null} name={name} listPath="/cocktails" listLabel="칵테일 목록" />;
    }

    const original = result.data;
    const swaps = (liquors?.data ?? []).flatMap((liquor) => findSwap(original, liquor) ?? []);
    // 짝이 아닌 술이 주소에 있으면 원래 레시피를 보여 줌
    const swap = swaps.find(({ liquorName }) => liquorName === swapName);
    const cocktail = swap ? applySwap(original, swap) : original;
    const { englishName, intro, steps } = splitDescription(cocktail.description);
    const facts = [
        [swap ? "원래 도수" : "도수", proofLabel(cocktail.proof)],
        ["잔", glassLabel(cocktail.glass)],
        ["방법", methodLabel(cocktail.method)],
        ["가니시", cocktail.garnish],
    ].filter(([, value]) => value);

    return (
        <article key={`${cocktail.cocktailName}/${swap?.liquorName ?? ""}`}>
            <div
                className={`${uiTokenStyles.layout.gutter} grid items-center gap-x-14 gap-y-2 bg-okbit pb-7 pt-3 md:grid-cols-2 md:py-10`}
            >
                <div className="min-w-0 md:order-2">
                    <Link href="/cocktails" className={`${uiTokenStyles.button.text} text-ink`}>
                        칵테일 목록
                    </Link>
                    <h1 className="mt-1 font-display text-[34px] font-semibold leading-tight md:text-5xl">
                        {cocktail.cocktailName}
                    </h1>
                    {englishName && <p className="mt-1 text-muted">{englishName}</p>}
                    {swap && (
                        <div className="mt-4 border-l-4 border-seokganju bg-white px-4 py-3">
                            <p className="font-semibold text-seokganju">{swapLabel(swap)} 바꾼 레시피</p>
                            <p className="mt-0.5 text-[15px]">{swap.note}.</p>
                            <Link
                                href={cocktailDetailPath(cocktail.cocktailName)}
                                className={`${uiTokenStyles.button.text} text-[15px] text-ink`}
                            >
                                원래 레시피 보기
                            </Link>
                        </div>
                    )}
                    {intro && <p className="mt-3 text-lg">{intro}</p>}
                    <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
                        {facts.map(([label, value]) => (
                            <div key={label} className="contents">
                                <dt className="text-muted">{label}</dt>
                                <dd className="font-semibold">{value}</dd>
                            </div>
                        ))}
                    </dl>
                    <div className="mt-5 flex items-center gap-3">
                        <FavoriteButton withLabel cocktailName={cocktail.cocktailName} />
                    </div>
                </div>
                {hasPhoto(cocktail.imagePath) ? (
                    <Image
                        src={cocktail.imagePath}
                        alt={cocktail.cocktailName}
                        width={640}
                        height={480}
                        className="max-h-[420px] w-full rounded-md object-contain"
                    />
                ) : (
                    <LabeledGlass cocktail={cocktail} className="mx-auto w-full max-w-[600px]" />
                )}
            </div>
            <div className={`${uiTokenStyles.layout.gutter} grid gap-x-16 gap-y-10 py-8 md:grid-cols-2 md:py-14`}>
                <div className="min-w-0">
                    <IngredientList cocktail={cocktail} />
                    {!swap && <SwapOptions cocktailName={cocktail.cocktailName} swaps={swaps} />}
                </div>
                <div className="min-w-0">
                    <Steps steps={steps} />
                    {swap && (
                        <p className="mt-5 text-muted">
                            만드는 법은 원래 레시피와 같아요. {swapLabel(swap)} 바꿔 넣으세요.
                        </p>
                    )}
                </div>
            </div>
            <SimilarCocktails cocktail={original} />
            <RelatedStories type="cocktail" name={original.cocktailName} />
        </article>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function CocktailDetailPage() {
    return (
        <Suspense>
            <CocktailDetail />
        </Suspense>
    );
}
