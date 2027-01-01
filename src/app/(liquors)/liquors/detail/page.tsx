"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useState } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import CocktailCard from "@/app/(home)/cocktailCard";
import { NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import { IngredientDot } from "@/app/(common)/components/IngredientChip";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { liquorDetailPath } from "@/app/(common)/detailPaths";
import { proofLabel } from "@/app/(common)/drinkLabels";
import { findLiquorCocktails, findSwap, type Liquor } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import { usePantry } from "@/app/(common)/usePantry";
import { drinkDetailPath } from "@/app/(drinks)/drink";
import RelatedStories from "@/app/(stories)/RelatedStories";

const CARD_COUNT = 8;

function LiquorCocktails({ liquor }: { liquor: Liquor }) {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const [showAll, setShowAll] = useState(false);
    const own = findLiquorCocktails(cocktails, [liquor]);
    const swapped = cocktails.flatMap((cocktail) => {
        const swap = findSwap(cocktail, liquor);
        return swap ? [{ cocktail, swap }] : [];
    });

    return (
        <div className={`${uiTokenStyles.layout.gutter} space-y-12 py-8 md:py-12`}>
            {own.length > 0 && (
                <section>
                    <h2 className={`${uiTokenStyles.heading.section} mb-5`}>이 술로 만드는 칵테일</h2>
                    <div className={uiTokenStyles.layout.grid}>
                        {own.map((cocktail) => (
                            <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                        ))}
                    </div>
                </section>
            )}
            {swapped.length > 0 && (
                <section>
                    <h2 className={uiTokenStyles.heading.section}>우리 술로 바꿔 만들기</h2>
                    <ul className="mb-5 mt-1.5 text-muted">
                        {liquor.substitutes.map(({ ingredientName, note }) => (
                            <li key={ingredientName}>
                                {ingredientName} 대신: {note}.
                            </li>
                        ))}
                    </ul>
                    <div className={uiTokenStyles.layout.grid}>
                        {(showAll ? swapped : swapped.slice(0, CARD_COUNT)).map(({ cocktail, swap }) => (
                            <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} swap={swap} />
                        ))}
                    </div>
                    {!showAll && swapped.length > CARD_COUNT && (
                        <button
                            type="button"
                            className={`${uiTokenStyles.button.secondary} mt-7`}
                            onClick={() => setShowAll(true)}
                        >
                            {swapped.length}개 모두 보기
                        </button>
                    )}
                </section>
            )}
        </div>
    );
}

function LiquorDetail() {
    const name = useSearchParams().get("name") ?? "";
    const result = useLiquors();
    const { owned, toggle } = usePantry();

    const liquor = result?.data?.find(({ ingredientName }) => ingredientName === name);
    usePageTitle(liquor && `${liquor.ingredientName} 이야기와 칵테일`);

    if (!result?.ok) {
        return <DetailNotice result={result} name={name} listPath="/liquors" listLabel="우리 술" />;
    }

    if (!liquor) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                <NoticePanel title={name ? `‘${name}’ 정보를 찾지 못했어요` : "찾는 이름이 없어요"}>
                    <Link href="/liquors" className={uiTokenStyles.button.primary}>
                        우리 술 보기
                    </Link>
                </NoticePanel>
            </div>
        );
    }

    const isOwned = owned.includes(name);
    const facts = [
        ["지역", liquor.region],
        ["종류", liquor.kind],
        ["도수", `${proofLabel(liquor.proof)} (제품에 따라 달라요)`],
        ["원료", liquor.base],
    ];

    return (
        <article key={name}>
            <div className={`${uiTokenStyles.layout.gutter} bg-okbit pb-8 pt-3 md:pb-12`}>
                <Link href="/liquors" className={`${uiTokenStyles.button.text} text-ink`}>
                    우리 술 목록
                </Link>
                <div className="mt-2 grid gap-x-14 gap-y-6 md:grid-cols-2">
                    <div className="flex min-w-0 items-start gap-4 md:gap-6">
                        <IngredientDot name={name} className="mt-1 h-14 w-14 border-2 border-ink md:h-20 md:w-20" />
                        <div className="min-w-0">
                            <h1 className="font-display text-[32px] font-semibold leading-tight md:text-[44px]">{name}</h1>
                            <p className="mt-1 text-muted">{liquor.enName}</p>
                            <dl className="mt-4 grid grid-cols-[auto_1fr] gap-x-6 gap-y-1.5">
                                {facts.map(([label, value]) => (
                                    <div key={label} className="contents">
                                        <dt className="shrink-0 text-muted">{label}</dt>
                                        <dd className="font-semibold">{value}</dd>
                                    </div>
                                ))}
                            </dl>
                        </div>
                    </div>
                    <div className="min-w-0">
                        <p className="max-w-[40em] text-lg">{liquor.story}</p>
                        <div className="mt-5 flex flex-wrap items-center gap-3">
                            <button
                                type="button"
                                aria-pressed={isOwned}
                                className={isOwned ? uiTokenStyles.button.primary : uiTokenStyles.button.secondary}
                                onClick={() => toggle(name)}
                            >
                                {isOwned ? "내 재료에 있어요" : "내 재료에 추가"}
                            </button>
                            {liquor.drinkId && (
                                <Link href={drinkDetailPath(liquor.drinkId)} className={uiTokenStyles.button.secondary}>
                                    테이스팅 노트
                                </Link>
                            )}
                            <ShareButton title={name} path={liquorDetailPath(name)} />
                        </div>
                    </div>
                </div>
            </div>
            <LiquorCocktails liquor={liquor} />
            <RelatedStories type="ingredient" name={name} />
        </article>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function LiquorDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <LiquorDetail />
        </Suspense>
    );
}
