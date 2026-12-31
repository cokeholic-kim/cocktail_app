"use client";

import { CocktailCardProps } from "@/app/(common)/commonProps";
import CocktailCard from "./cocktailCard";
import MainBanner from "./MainBanner";
import { useApiBody } from "@/app/(common)/useApiBody";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";

export interface HomeBanner {
    imagePath: string;
    title: string;
    src: string;
    order: number;
}

// 등록된 배너가 없을 때 보여 주는 기본 배너
const defaultBanners: HomeBanner[] = [
    {
        imagePath: "/assets/icon-384x384.png",
        title: "Cocktail App",
        src: "/",
        order: 1,
    },
];

export default function Home() {
    const banners = useApiBody<HomeBanner[]>("/banner/getAllBanner");
    const cocktails = useApiBody<CocktailCardProps[]>("/cocktail/getAll");
    const bannerState = resolveListState(banners);

    return (
        <section className={uiTokenStyles.layout.section}>
            {bannerState !== "empty" && <DataStateNotice state={bannerState} pageLabel="배너" />}
            {banners && <MainBanner banners={banners.data?.length ? banners.data : defaultBanners} />}
            <DataStateNotice state={resolveListState(cocktails)} pageLabel="칵테일" />
            <div className={uiTokenStyles.layout.content}>
                {cocktails?.data?.map((cocktail) => (
                    <CocktailCard
                        key={cocktail.cocktailName}
                        imagePath={cocktail.imagePath}
                        cocktailName={cocktail.cocktailName}
                        description={cocktail.description}
                    />
                ))}
            </div>
        </section>
    );
}
