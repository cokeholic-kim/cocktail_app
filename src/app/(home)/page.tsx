"use client";

import Link from "next/link";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import type { StorySummary } from "@/app/(stories)/story";
import StoryList from "@/app/(stories)/StoryList";
import { useLiquors } from "@/app/(common)/useLiquors";
import CocktailCard from "./cocktailCard";
import LatestNotes from "@/app/(drinks)/LatestNotes";
import { MONTHLY_API, type Monthly } from "@/app/(monthly)/monthly";
import LiquorSection from "./LiquorSection";
import MainBanner, { type HomeBanner } from "./MainBanner";
import PopularRecipes from "./PopularRecipes";
import QuickStart from "./QuickStart";

const CARD_COUNT = 8;
const STORY_COUNT = 3;

export default function Home() {
    const banners = useApiBody<HomeBanner[]>("/banner/getAllBanner");
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    const stories = useApiBody<StorySummary[]>("/story/getAll")?.data ?? [];
    // 전통주 정보를 받지 못해도 홈의 나머지는 그대로 보여 줌
    const liquors = useLiquors()?.data ?? [];
    const monthly = useApiBody<Monthly>(MONTHLY_API)?.data ?? null;
    const list = cocktails?.data ?? [];

    return (
        <>
            <MainBanner cocktails={list} liquors={liquors} monthly={monthly} stories={stories} banners={banners?.data ?? []} />
            <QuickStart />
            <LiquorSection cocktails={list} liquors={liquors} />
            <LatestNotes when="filled" />
            <PopularRecipes when="filled" />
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
            <StoryList
                title="우리 술 이야기"
                stories={stories.slice(0, STORY_COUNT)}
                action={
                    <Link href="/stories" className={`${uiTokenStyles.button.text} font-semibold text-ink`}>
                        이야기 모두 보기
                    </Link>
                }
            />
            {/* 아직 글이 없는 자리는 볼거리 아래에서 첫 글을 기다림 */}
            <div className="pb-14 empty:hidden">
                <LatestNotes when="empty" />
                <PopularRecipes when="empty" />
            </div>
        </>
    );
}
