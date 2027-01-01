"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { loginPathFromHere } from "@/app/(common)/loginPath";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { communityErrorMessage } from "@/app/(recipes)/recipe";

export const REPORT_REASONS: Record<string, string> = {
    SPAM: "광고나 도배",
    ABUSE: "욕설이나 비방",
    SEXUAL: "성적인 내용",
    DANGER: "따라 하면 위험함",
    COPY: "남의 글이나 사진",
    ETC: "그 밖의 문제",
};

type ReportTarget = { recipeId: number } | { commentId: number } | { drinkId: number } | { noteId: number };

type Step = { name: "closed" | "open" | "sent" } | { name: "failed"; message: string };

/** 올라온 글 하나를 신고. 이유만 고르고 글은 받지 않음 */
export default function ReportButton({ target }: { target: ReportTarget }) {
    const router = useRouter();
    const { isLogin } = useLoginContext();
    const [step, setStep] = useState<Step>({ name: "closed" });

    const report = async (reason: string) => {
        const result = await postApi("/report/save", { ...target, reason });
        if (result.ok) {
            // 이 신고로 글이 가려졌을 수 있어 다음 화면은 새로 받음
            clearApiCache();
        }
        setStep(result.ok ? { name: "sent" } : { name: "failed", message: communityErrorMessage(result.code) });
    };

    if (step.name === "sent") {
        return (
            <p role="status" className="flex min-h-[44px] items-center text-[15px]">
                신고했어요. 관리자가 확인할게요.
            </p>
        );
    }
    if (step.name === "closed") {
        return (
            <button
                type="button"
                className={`${uiTokenStyles.button.text} text-[15px]`}
                onClick={() => (isLogin ? setStep({ name: "open" }) : router.push(loginPathFromHere("recipe")))}
            >
                신고
            </button>
        );
    }
    return (
        <div role="group" aria-label="신고하는 이유" className="w-full rounded-md bg-okbit p-4">
            <p className="mb-3 font-semibold">어떤 문제가 있나요?</p>
            <div className="flex flex-wrap gap-2">
                {Object.entries(REPORT_REASONS).map(([reason, label]) => (
                    <button
                        key={reason}
                        type="button"
                        className="min-h-[44px] rounded-full border-[1.5px] border-line-strong bg-white px-4 text-[15px] hover:border-ink"
                        onClick={() => report(reason)}
                    >
                        {label}
                    </button>
                ))}
                <button
                    type="button"
                    className={`${uiTokenStyles.button.text} px-2 text-[15px]`}
                    onClick={() => setStep({ name: "closed" })}
                >
                    그만두기
                </button>
            </div>
            {step.name === "failed" && (
                <p role="alert" className="mt-3 text-[15px] text-danger">
                    {step.message}
                </p>
            )}
        </div>
    );
}
