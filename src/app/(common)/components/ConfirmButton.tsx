"use client";

import { useState } from "react";
import { uiTokenStyles } from "./uiTokens";

interface ConfirmButtonProps {
    label: string;
    question: string;
    confirmLabel: string;
    /** 실패하면 false */
    onConfirm: () => Promise<boolean>;
    className?: string;
}

/** 되돌릴 수 없는 일을 한 번 더 확인하고 함 */
export default function ConfirmButton({ label, question, confirmLabel, onConfirm, className }: ConfirmButtonProps) {
    const [isAsking, setIsAsking] = useState(false);
    const [isFailed, setIsFailed] = useState(false);

    if (!isAsking) {
        return (
            <button type="button" className={className ?? uiTokenStyles.button.text} onClick={() => setIsAsking(true)}>
                {label}
            </button>
        );
    }
    return (
        <div role="group" aria-label={question} className="w-full rounded-md bg-okbit p-4">
            <p className="mb-3">{question}</p>
            <div className="flex flex-wrap gap-3">
                <button
                    type="button"
                    className={uiTokenStyles.button.primary}
                    onClick={async () => setIsFailed(!(await onConfirm()))}
                >
                    {confirmLabel}
                </button>
                <button
                    type="button"
                    className={uiTokenStyles.button.secondary}
                    onClick={() => {
                        setIsAsking(false);
                        setIsFailed(false);
                    }}
                >
                    그만두기
                </button>
            </div>
            {isFailed && (
                <p role="alert" className="mt-3 text-[15px] text-danger">
                    지우지 못했어요. 잠시 뒤 다시 시도해 주세요.
                </p>
            )}
        </div>
    );
}
