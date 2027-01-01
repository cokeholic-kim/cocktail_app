"use client";

import Image from "next/image";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { splitDescription } from "@/app/(common)/cocktailText";
import CocktailPicture, { hasPhoto } from "@/app/(common)/components/CocktailPicture";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import FavoriteButton from "@/app/(common)/components/FavoriteButton";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import LabeledGlass from "@/app/(common)/components/LabeledGlass";
import { IngredientList, Steps } from "@/app/(common)/components/RecipeParts";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath, swappedCocktailPath } from "@/app/(common)/detailPaths";
import { glassLabel, methodLabel, proofLabel } from "@/app/(common)/drinkLabels";
import { applySwap, findSwap, swapLabel, type Swap } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import RelatedStories from "@/app/(stories)/RelatedStories";
import { useLiquors } from "@/app/(common)/useLiquors";
import CommentSection from "@/app/(community)/CommentSection";
import TasteSummaryNote from "@/app/(tasting)/TasteSummaryNote";
import { remixCocktailPath } from "@/app/(recipes)/recipe";
import RemixedRecipes from "@/app/(recipes)/RemixedRecipes";
import { findSimilar } from "./findSimilar";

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

    usePageTitle(result?.data && `${result.data.cocktailName} 레시피와 만드는 법`);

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
                    <TasteSummaryNote target={{ target: "COCKTAIL", cocktailName: original.cocktailName }} />
                    <div className="mt-5 flex flex-wrap items-center gap-3">
                        <FavoriteButton withLabel cocktailName={cocktail.cocktailName} />
                        <Link
                            href={remixCocktailPath(cocktail.cocktailName, swap?.liquorName)}
                            className={uiTokenStyles.button.secondary}
                        >
                            바꿔 만들기
                        </Link>
                        <ShareButton
                            title={cocktail.cocktailName}
                            path={
                                swap
                                    ? swappedCocktailPath(cocktail.cocktailName, swap.liquorName)
                                    : cocktailDetailPath(cocktail.cocktailName)
                            }
                        />
                        <a href="#reaction" className={uiTokenStyles.button.text}>
                            만들어 봤어요
                        </a>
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
                    <IngredientList ingredients={cocktail.ingredients} />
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
            <RemixedRecipes baseQuery={`baseCocktailName=${encodeURIComponent(original.cocktailName)}`} />
            <SimilarCocktails cocktail={original} />
            <RelatedStories type="cocktail" name={original.cocktailName} />
            <CommentSection target={{ target: "COCKTAIL", cocktailName: original.cocktailName }} kinds={["MADE"]} />
        </article>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function CocktailDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <CocktailDetail />
        </Suspense>
    );
}
