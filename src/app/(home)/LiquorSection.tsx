import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { findLiquorCocktails, type Liquor } from "@/app/(common)/liquorSwap";
import CocktailCard from "./cocktailCard";

const CARD_COUNT = 4;

/** 홈의 우리 술 칵테일 자리. 보여 줄 것이 없으면 자리도 만들지 않음 */
export default function LiquorSection({ cocktails, liquors }: { cocktails: Cocktail[]; liquors: Liquor[] }) {
    const cards = findLiquorCocktails(cocktails, liquors).slice(0, CARD_COUNT);

    if (cards.length === 0) {
        return null;
    }

    return (
        <section className={`${uiTokenStyles.layout.gutter} pt-8 md:pt-14`}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className={uiTokenStyles.heading.section}>우리 술 칵테일</h2>
                <Link href="/liquors" className={`${uiTokenStyles.button.text} font-semibold text-ink`}>
                    우리 술 {liquors.length}가지 보기
                </Link>
            </div>
            <div className={uiTokenStyles.layout.grid}>
                {cards.map((cocktail) => (
                    <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                ))}
            </div>
        </section>
    );
}
