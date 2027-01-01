"use client";

import { useApiBody } from "@/app/(common)/useApiBody";
import { tasteSentence, tastingQuery, type TasteSummary, type TastingTarget } from "./tasting";

/** 만들어 본 사람들이 고른 맛. 기록이 모이기 전에는 아무것도 보여 주지 않음 */
export default function TasteSummaryNote({ target }: { target: TastingTarget }) {
    const summary = useApiBody<{ summary: TasteSummary | null }>(`/tasting/getSummary?${tastingQuery(target)}`)?.data?.summary;

    if (!summary) {
        return null;
    }
    const sentence = tasteSentence(summary);
    return (
        <p className="mt-4">
            {sentence && <span className="block font-semibold">{sentence}</span>}
            <span className="text-[15px]">
                만들어 본 {summary.count}명 가운데 {summary.againCount}명이 또 만들겠대요.
            </span>
        </p>
    );
}
