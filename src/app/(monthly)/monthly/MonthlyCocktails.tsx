"use client";

import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { findLiquorCocktails, findSwap } from "@/app/(common)/liquorSwap";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import CocktailCard from "@/app/(home)/cocktailCard";

const CARD_COUNT = 4;

/** 이 술로 만드는 칵테일. 모자라면 다른 술을 이 술로 바꿔 만드는 칵테일로 채움 */
export default function MonthlyCocktails({ liquorName }: { liquorName: string }) {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll")?.data ?? [];
    const liquor = useLiquors()?.data?.find(({ ingredientName }) => ingredientName === liquorName);

    if (!liquor) {
        return null;
    }
    const own = findLiquorCocktails(cocktails, [liquor]).map((cocktail) => ({ cocktail, swap: undefined }));
    const swapped = cocktails.flatMap((cocktail) => {
        const swap = findSwap(cocktail, liquor);
        return swap ? [{ cocktail, swap }] : [];
    });
    const cards = [...own, ...swapped].slice(0, CARD_COUNT);

    if (cards.length === 0) {
        return null;
    }
    return (
        <section className={`${uiTokenStyles.layout.gutter} pt-10 md:pt-14`}>
            <h2 className={uiTokenStyles.heading.section}>칵테일로도 마셔 보세요</h2>
            <p className="mb-5 mt-1 text-muted">그대로 마시기 낯설다면 한 잔 섞어 보고 노트를 남겨도 좋아요.</p>
            <div className={uiTokenStyles.layout.grid}>
                {cards.map(({ cocktail, swap }) => (
                    <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} swap={swap} />
                ))}
            </div>
        </section>
    );
}
