"use client";

import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import CocktailCard from "./cocktailCard";
import LiquorSection from "./LiquorSection";
import MainBanner, { type HomeBanner } from "./MainBanner";
import PantryHero from "./PantryHero";

const CARD_COUNT = 8;

export default function Home() {
    const banners = useApiBody<HomeBanner[]>("/banner/getAllBanner");
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    // 전통주 정보를 받지 못해도 홈의 나머지는 그대로 보여 줌
    const liquors = useLiquors()?.data ?? [];
    const list = cocktails?.data ?? [];

    return (
        <>
            <PantryHero cocktails={list} liquors={liquors} />
            {banners?.data && banners.data.length > 0 && <MainBanner banners={banners.data} />}
            <LiquorSection cocktails={list} liquors={liquors} />
            <section className={`${uiTokenStyles.layout.gutter} pb-14 pt-8 md:pt-14`}>
                <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                    <h2 className={uiTokenStyles.heading.section}>칵테일 둘러보기</h2>
                    {list.length > 0 && (
                        <Link href="/cocktails" className={`${uiTokenStyles.button.text} font-semibold text-ink`}>
                            칵테일 {list.length}개 모두 보기
                        </Link>
                    )}
                </div>
                <DataStateNotice state={resolveListState(cocktails)} pageLabel="칵테일" />
                <div className={uiTokenStyles.layout.grid}>
                    {list.slice(0, CARD_COUNT).map((cocktail) => (
                        <CocktailCard key={cocktail.cocktailName} cocktail={cocktail} />
                    ))}
                </div>
            </section>
        </>
    );
}
