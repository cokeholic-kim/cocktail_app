"use client";

import Link from "next/link";
import { useState } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { timeLabel } from "@/app/(common)/timeLabel";
import { useApiBody } from "@/app/(common)/useApiBody";
import { recipeDetailPath } from "@/app/(recipes)/recipe";
import { ratingLabel, RATINGS, tasteLabels, type Tasting } from "@/app/(tasting)/tasting";

const ALL = "";

/** 내가 남긴 한 잔 기록. 누르면 그 칵테일로 가고, 고치기는 기록 자리로 바로 감 */
export default function TastingList() {
    const result = useApiBody<Tasting[]>("/my/tastings");
    const [rating, setRating] = useState(ALL);
    const shown = (result?.data ?? []).filter((tasting) => rating === ALL || tasting.rating === rating);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <Link href="/my" className={uiTokenStyles.button.text}>
                내 정보
            </Link>
            <h1 className={uiTokenStyles.heading.page}>만들어 본 잔</h1>
            <p className="mb-5 mt-1">나에게만 보여요.</p>
            {!result?.ok && <DataStateNotice state={result ? "error" : "loading"} pageLabel="내 기록" />}
            {result?.data?.length === 0 && (
                <NoticePanel
                    title="아직 남긴 기록이 없어요"
                    description="칵테일 화면 아래에서 단추를 눌러 맛을 남겨 두면 여기에 모여요."
                >
                    <Link href="/cocktails" className={uiTokenStyles.button.primary}>
                        칵테일 보러 가기
                    </Link>
                </NoticePanel>
            )}
            {result?.ok && result.data.length > 0 && (
                <>
                    <FilterGroup
                        label="보기"
                        options={[{ value: ALL, label: "전체" }, ...RATINGS]}
                        selected={rating}
                        onSelect={setRating}
                    />
                    {shown.length === 0 && <p className="mt-6 text-muted">이렇게 남긴 잔은 아직 없어요.</p>}
                    <ul className="mt-3 max-w-3xl">
                        {shown.map(({ id, recipeId, name, rating: given, tastes, memo, createdAt }) => {
                            const path = recipeId === null ? cocktailDetailPath(name) : recipeDetailPath(recipeId);
                            return (
                                <li key={id} className="border-b border-line py-4">
                                    <div className="flex items-start justify-between gap-4">
                                        <Link
                                            href={path}
                                            className={`${uiTokenStyles.card.title} min-w-0 break-words hover:text-seokganju`}
                                        >
                                            {name}
                                        </Link>
                                        <Link
                                            href={`${path}&reaction=MADE`}
                                            aria-label={`${name} 기록 고치기`}
                                            className={`${uiTokenStyles.button.text} -my-2 shrink-0 text-[15px]`}
                                        >
                                            고치기
                                        </Link>
                                    </div>
                                    <p className="mt-0.5">
                                        <span className="font-semibold text-seokganju">{ratingLabel(given)}</span>
                                        {tastes.length > 0 && <span className="ml-2.5">{tasteLabels(tastes)}</span>}
                                    </p>
                                    {memo && <p className="mt-1 whitespace-pre-line break-words">{memo}</p>}
                                    <p className="mt-1 text-[15px] text-muted">{timeLabel(createdAt)}</p>
                                </li>
                            );
                        })}
                    </ul>
                </>
            )}
        </div>
    );
}
