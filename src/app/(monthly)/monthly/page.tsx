"use client";

import Link from "next/link";
import { Suspense, useCallback, useEffect, useState } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import ListFallback from "@/app/(common)/components/ListFallback";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { liquorDetailPath } from "@/app/(common)/detailPaths";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { useApiBody } from "@/app/(common)/useApiBody";
import CommentSection from "@/app/(community)/CommentSection";
import { drinkFacts, type DrinkDetail } from "@/app/(drinks)/drink";
import DrinkPicture from "@/app/(drinks)/DrinkPicture";
import DrinkNotes from "@/app/(drinks)/drinks/detail/DrinkNotes";
import Stars from "@/app/(drinks)/Stars";
import { MONTHLY_API, MONTHLY_PATH, monthLabel, type Monthly, type MonthlyPick } from "../monthly";
import MonthSeal from "../MonthSeal";
import MonthlyCocktails from "./MonthlyCocktails";
import { NextMonth, PastMonths } from "./OtherMonths";

const TITLE = "이달의 우리 술";
const DESCRIPTION = "매달 전통주 하나를 정해 다 같이 마셔 보고 노트를 나눠요.";

const STEPS = [
    { title: "술을 구해요", text: "전통주는 성인 인증을 하면 인터넷으로도 살 수 있어요." },
    { title: "마셔 보고 노트를 남겨요", text: "별점 하나만 남겨도 좋아요. 정답은 없어요." },
    { title: "이달의 질문에 답해요", text: "같은 술을 다르게 느낀 이야기를 나눠요." },
];

function MonthlyHero({ month, pick, detail }: { month: string; pick: MonthlyPick; detail: DrinkDetail | null }) {
    const drink = detail?.drink ?? pick.drink;
    return (
        <div className={`${uiTokenStyles.layout.gutter} grid items-center gap-x-14 gap-y-5 bg-okbit pb-8 pt-6 md:grid-cols-[2fr_3fr] md:py-12`}>
            <div className="relative mx-auto">
                <DrinkPicture drink={drink} className="h-[220px] w-auto max-w-full rounded-md text-ink md:h-[380px]" />
                <MonthSeal month={month} className="absolute -left-10 top-1 h-14 w-[68px] text-2xl md:-left-14 md:h-[72px] md:w-[88px] md:text-[32px]" />
            </div>
            <div className="min-w-0">
                <h1 className="font-display font-semibold leading-tight">
                    <span className="block text-xl md:text-2xl">{monthLabel(month)}의 우리 술</span>
                    <span className="mt-1 block break-words text-[34px] md:text-[48px]">{drink.name}</span>
                </h1>
                <p className="mt-1.5">{drinkFacts(drink)} (제품에 따라 달라요)</p>
                <p className="mt-4 max-w-[36em] whitespace-pre-line text-lg">{pick.reason}</p>
                {drink.rating === null ? (
                    <p className="mt-4 font-semibold">이 술의 첫 노트를 남겨 주세요.</p>
                ) : (
                    <p className="mt-4 flex flex-wrap items-center gap-x-2.5">
                        <Stars rating={drink.rating} className="h-7 w-7" />
                        <span className="text-2xl font-semibold">{drink.rating}</span>
                        <span>노트 {drink.noteCount}개</span>
                    </p>
                )}
                <div className="mt-5 flex flex-wrap items-center gap-3">
                    <a href="#notes" className={uiTokenStyles.button.primary}>
                        {detail?.myNote ? "내 노트 보기" : "노트 남기기"}
                    </a>
                    {drink.liquorName && (
                        <Link href={liquorDetailPath(drink.liquorName)} className={uiTokenStyles.button.secondary}>
                            술 이야기 읽기
                        </Link>
                    )}
                    <ShareButton title={`${monthLabel(month)}의 우리 술, ${drink.name}`} path={MONTHLY_PATH} />
                </div>
            </div>
        </div>
    );
}

function CurrentMonth({ month, pick }: { month: string; pick: MonthlyPick }) {
    const [detail, setDetail] = useState<DrinkDetail | null>(null);
    const [isFailed, setIsFailed] = useState(false);
    const drinkId = pick.drink.id;

    // 노트를 남기면 별점 평균도 함께 바뀌어 다시 받음
    const load = useCallback(async () => {
        const result = await fetchApiBody<DrinkDetail>(`/drink/getDetail?id=${drinkId}`);
        setIsFailed(!result.ok);
        if (result.ok) {
            setDetail(result.data);
        }
    }, [drinkId]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    return (
        <>
            <MonthlyHero month={month} pick={pick} detail={detail} />
            <section aria-label="함께하는 방법" className={`${uiTokenStyles.layout.gutter} pt-8 md:pt-12`}>
                <ol className="grid gap-4 md:grid-cols-3 md:gap-8">
                    {STEPS.map(({ title, text }, index) => (
                        <li key={title} className="flex gap-3.5">
                            <span aria-hidden="true" className="font-display text-[28px] font-semibold leading-none text-seokganju">
                                {index + 1}
                            </span>
                            <span>
                                <span className="block font-semibold">{title}</span>
                                <span className="block text-muted">{text}</span>
                            </span>
                        </li>
                    ))}
                </ol>
            </section>
            {detail ? (
                <DrinkNotes drink={detail.drink} myNote={detail.myNote} onChanged={load} />
            ) : (
                <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                    <DataStateNotice state={isFailed ? "error" : "loading"} pageLabel="노트" />
                </div>
            )}
            <CommentSection
                target={{ target: "DRINK", drinkId }}
                kinds={["COMMENT"]}
                title={pick.question}
                description={`${monthLabel(month)}의 질문이에요. 느낀 그대로 편하게 답해 주세요.`}
            />
            {pick.drink.liquorName && <MonthlyCocktails liquorName={pick.drink.liquorName} />}
        </>
    );
}

function MonthlyView() {
    const result = useApiBody<Monthly>(MONTHLY_API);

    if (!result?.ok || !result.data.current) {
        return (
            <>
                <ListFallback title={TITLE} description={DESCRIPTION} />
                <div className={`${uiTokenStyles.layout.gutter} -mt-10 pb-16`}>
                    {result?.ok ? (
                        <NoticePanel title="함께 마실 술을 고르고 있어요" description="그동안 다른 우리 술을 둘러보세요.">
                            <Link href="/liquors" className={uiTokenStyles.button.primary}>
                                우리 술 보기
                            </Link>
                        </NoticePanel>
                    ) : (
                        <DataStateNotice state={result ? "error" : "loading"} pageLabel={TITLE} />
                    )}
                </div>
            </>
        );
    }
    const { month, current, next, past } = result.data;
    return (
        <div className="pb-16">
            <CurrentMonth key={current.drink.id} month={month} pick={current} />
            {next && <NextMonth pick={next} />}
            {past.length > 0 && <PastMonths picks={past} />}
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function MonthlyPage() {
    return (
        <Suspense fallback={<ListFallback title={TITLE} description={DESCRIPTION} />}>
            <MonthlyView />
        </Suspense>
    );
}
