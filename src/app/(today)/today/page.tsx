"use client";

import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLiquors } from "@/app/(common)/useLiquors";
import TodayGame from "./TodayGame";

export default function TodayPage() {
    const cocktails = useApiBody<Cocktail[]>("/cocktail/getAll");
    // 전통주 정보를 받지 못해도 추천은 할 수 있음
    const liquors = useLiquors();
    const state = liquors ? resolveListState(cocktails) : "loading";

    if (state !== "ready" || !cocktails?.data || !liquors) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                <h1 className={uiTokenStyles.heading.page}>달토끼의 한 잔</h1>
                <p className="mb-4 mt-2">오늘 기분을 몇 가지만 답하면 달토끼 주모가 꼭 맞는 칵테일을 골라 드려요.</p>
                <DataStateNotice
                    state={state}
                    pageLabel="칵테일"
                    message={state === "loading" ? "달토끼가 술상을 차리고 있어요." : undefined}
                />
            </div>
        );
    }
    return <TodayGame cocktails={cocktails.data} liquors={liquors.data ?? []} />;
}
