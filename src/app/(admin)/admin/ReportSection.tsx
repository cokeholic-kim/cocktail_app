"use client";

import Link from "next/link";
import { useState } from "react";
import { cocktailDetailPath, storyDetailPath } from "@/app/(common)/detailPaths";
import { DataStateNotice } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { postApi } from "@/app/(common)/memberApi";
import { timeLabel } from "@/app/(common)/timeLabel";
import { clearApiCache, useApiBody } from "@/app/(common)/useApiBody";
import { REPORT_REASONS } from "@/app/(community)/ReportButton";
import { recipeDetailPath } from "@/app/(recipes)/recipe";

interface Reported {
    recipeId: number | null;
    commentId: number | null;
    nickName: string;
    content: string;
    placeRecipeId: number | null;
    placeCocktailName: string | null;
    placeStoryId: number | null;
    isHidden: boolean;
    reportCount: number;
    reasons: string[];
    createdAt: number;
}

function placePath({ placeRecipeId, placeCocktailName, placeStoryId }: Reported): string {
    if (placeRecipeId !== null) {
        return recipeDetailPath(placeRecipeId);
    }
    if (placeStoryId !== null) {
        return storyDetailPath(placeStoryId);
    }
    return cocktailDetailPath(placeCocktailName ?? "");
}

/** 신고를 받은 글을 가리거나 다시 보임. 결정하면 지금까지의 신고는 처리한 것이 됨 */
export default function ReportSection() {
    const reported = useApiBody<Reported[]>("/admin/reports");
    // 결정한 글은 목록을 다시 받을 때까지 그 자리에서 상태만 바꿔, 잘못 누른 것을 바로 되돌릴 수 있게 함
    const [decided, setDecided] = useState<Record<string, boolean>>({});
    const [isFailed, setIsFailed] = useState(false);

    const decide = async ({ recipeId, commentId }: Reported, isHidden: boolean) => {
        const target = recipeId === null ? { commentId } : { recipeId };
        const result = await postApi("/admin/reports/decide", { ...target, isHidden });
        setIsFailed(!result.ok);
        if (result.ok) {
            clearApiCache();
            setDecided((now) => ({ ...now, [`${recipeId}/${commentId}`]: isHidden }));
        }
    };

    return (
        <section aria-label="신고된 글" className="max-w-2xl">
            <h2 className={uiTokenStyles.heading.section}>신고된 글</h2>
            <p className="mt-1 text-muted">서로 다른 회원 3명이 신고하면 먼저 가려져요. 여기서 계속 가릴지 정해 주세요.</p>
            {!reported?.ok && <DataStateNotice state={reported ? "error" : "loading"} pageLabel="신고" />}
            {reported?.data?.length === 0 && <p className="mt-4">기다리는 신고가 없어요.</p>}
            {isFailed && (
                <p role="alert" className="mt-3 text-danger">
                    바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.
                </p>
            )}
            <ul className="mt-3">
                {reported?.data?.map((item) => {
                    const key = `${item.recipeId}/${item.commentId}`;
                    const isDecided = key in decided;
                    const isHidden = isDecided ? decided[key] : item.isHidden;
                    return (
                        <li key={key} className="border-b border-line py-4">
                            <p className="text-[15px] text-muted">
                                {item.recipeId === null ? "댓글" : "레시피"}, {item.nickName}, {timeLabel(item.createdAt)}
                            </p>
                            <p className="mt-1 whitespace-pre-line break-words">{item.content}</p>
                            <p className="mt-1 font-semibold">
                                {isDecided || item.reportCount === 0
                                    ? "신고 처리함"
                                    : `신고 ${item.reportCount}번: ${item.reasons.map((reason) => REPORT_REASONS[reason] ?? reason).join(", ")}`}
                                {isHidden && <span className="ml-3 text-danger">가려짐</span>}
                            </p>
                            <div className="mt-2 flex flex-wrap items-center gap-x-5 gap-y-2">
                                {(isHidden || (!isDecided && item.reportCount > 0)) && (
                                    <button
                                        type="button"
                                        className={uiTokenStyles.button.secondary}
                                        onClick={() => decide(item, false)}
                                    >
                                        {isHidden ? "다시 보이기" : "그대로 두기"}
                                    </button>
                                )}
                                {(!isHidden || (!isDecided && item.reportCount > 0)) && (
                                    <button
                                        type="button"
                                        className={uiTokenStyles.button.secondary}
                                        onClick={() => decide(item, true)}
                                    >
                                        {isHidden ? "계속 가리기" : "가리기"}
                                    </button>
                                )}
                                <Link href={placePath(item)} className={uiTokenStyles.button.text}>
                                    글이 있는 곳 보기
                                </Link>
                            </div>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
