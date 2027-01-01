"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { splitDescription } from "@/app/(common)/cocktailText";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { FirstContentSlot } from "@/app/(common)/components/FirstContent";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { cocktailDetailPath } from "@/app/(common)/detailPaths";
import { useApiBody } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import TodayScene from "../TodayScene";
import TodayStage from "../TodayStage";

/** 친구가 공유한 결과. 고른 답은 주소에 없으므로 칵테일만 보여 줌 */
function TodayResult() {
    const name = useSearchParams().get("name") ?? "";
    const result = useApiBody<Cocktail>(`/cocktail/getDetail?name=${encodeURIComponent(name)}`);
    usePageTitle(result?.data && `달토끼가 골라 준 한 잔, ${result.data.cocktailName}`);

    if (!result?.ok) {
        return <DetailNotice result={result} name={name} listPath="/today" listLabel="달토끼의 한 잔" />;
    }

    const cocktail = result.data;
    return (
        <TodayStage scene={<TodayScene cocktail={cocktail} />}>
            <div>
                <p className="text-muted">달토끼가 골라 준 한 잔</p>
                <h1 className="font-display text-[34px] font-semibold leading-tight md:text-5xl">
                    {cocktail.cocktailName}
                </h1>
                <p className="mt-2">{splitDescription(cocktail.description).intro}</p>
                <p className="mt-2 text-[15px] text-muted">
                    약 {cocktail.proof}도, {cocktail.ingredients.map(({ ingredientName }) => ingredientName).join(", ")}
                </p>
            </div>
            <div className="flex flex-wrap gap-2.5">
                <Link href="/today" className={uiTokenStyles.button.primary}>
                    나도 골라 보기
                </Link>
                <Link href={cocktailDetailPath(cocktail.cocktailName)} className={uiTokenStyles.button.secondary}>
                    만드는 법 보기
                </Link>
            </div>
        </TodayStage>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function TodayResultPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <TodayResult />
        </Suspense>
    );
}
