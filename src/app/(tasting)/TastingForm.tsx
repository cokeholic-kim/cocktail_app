"use client";

import { useEffect, useId, useRef, useState } from "react";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import TextBox from "@/app/(common)/components/TextBox";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { communityErrorMessage } from "@/app/(recipes)/recipe";
import { RATINGS, TASTES, tastingQuery, type Rating, type Taste, type Tasting, type TastingTarget } from "./tasting";

const MEMO_MAX_LENGTH = 300;

type Draft = Pick<Tasting, "rating" | "tastes" | "memo">;

interface ToggleButtonProps {
    label: string;
    isOn: boolean;
    onClick: () => void;
}

function ToggleButton({ label, isOn, onClick }: ToggleButtonProps) {
    return (
        <button
            type="button"
            aria-pressed={isOn}
            onClick={onClick}
            className={`min-h-[44px] rounded-full border-[1.5px] px-4 text-[15px] ${isOn ? "border-noerok bg-noerok text-white" : "border-line-strong bg-white text-ink hover:border-ink"}`}
        >
            {label}
        </button>
    );
}

/** 나만 보는 한 잔 기록. 단추를 누르면 바로 저장함 */
export default function TastingForm({ target }: { target: TastingTarget }) {
    const memoId = useId();
    const query = tastingQuery(target);
    const [isLoaded, setIsLoaded] = useState(false);
    const [saved, setSaved] = useState<Tasting | null>(null);
    const [draft, setDraft] = useState<Draft | null>(null);
    const [memo, setMemo] = useState("");
    const [message, setMessage] = useState("");
    const [error, setError] = useState("");
    const [isRemoving, setIsRemoving] = useState(false);
    // 빠르게 여러 번 눌러도 누른 순서대로 저장되게 하나씩 보냄
    const queue = useRef<Promise<void>>(Promise.resolve());
    const lastSaved = useRef<Tasting | null>(null);
    const sendCount = useRef(0);

    useEffect(() => {
        let ignore = false;
        void fetchApiBody<{ tasting: Tasting | null }>(`/tasting/getMine?${query}`).then((result) => {
            if (ignore) {
                return;
            }
            if (result.ok) {
                const { tasting } = result.data;
                lastSaved.current = tasting;
                setSaved(tasting);
                setDraft(tasting);
                setMemo(tasting?.memo ?? "");
                setIsLoaded(true);
            } else {
                // 이미 남긴 기록이 있는지 모르는 채로 저장하면 메모를 지울 수 있음
                setError("내 기록을 불러오지 못했어요. 새로고침해 주세요.");
            }
        });
        return () => {
            ignore = true;
        };
    }, [query]);

    const save = (next: Draft) => {
        sendCount.current += 1;
        const order = sendCount.current;
        setDraft(next);
        setMessage("");
        setError("");
        queue.current = queue.current.then(async () => {
            const result = await postApi<Tasting>("/tasting/save", { ...target, ...next });
            if (result.ok && result.body) {
                clearApiCache();
                lastSaved.current = result.body;
                setSaved(result.body);
            }
            if (order !== sendCount.current) {
                return;
            }
            if (result.ok) {
                setMessage("저장했어요.");
            } else {
                setDraft(lastSaved.current);
                setError(communityErrorMessage(result.code));
            }
        });
    };

    const remove = async () => {
        setIsRemoving(true);
        await queue.current;
        const result = await postApi("/tasting/delete", { id: lastSaved.current?.id ?? 0 });
        setIsRemoving(false);
        if (result.ok) {
            clearApiCache();
            lastSaved.current = null;
            setSaved(null);
            setDraft(null);
            setMemo("");
            setMessage("기록을 지웠어요.");
        }
        return result.ok;
    };

    const rate = (rating: Rating) => save({ tastes: [], memo: "", ...draft, rating });
    const toggleTaste = (taste: Taste) => {
        if (draft) {
            const tastes = draft.tastes.includes(taste)
                ? draft.tastes.filter((other) => other !== taste)
                : [...draft.tastes, taste];
            save({ ...draft, tastes });
        }
    };

    return (
        <div className="rounded-md bg-white p-4 md:p-5">
            <h3 className="text-lg font-semibold">내 한 잔 기록</h3>
            <p className="text-[15px]">나에게만 보여요. 다섯 명 이상 모이면 메모를 뺀 내용을 닉네임 없이 수로만 보여 줘요.</p>
            {/* 지우는 동안 누른 단추가 지운 기록을 다시 만들지 않게 잠금 */}
            <fieldset disabled={isRemoving} className="min-w-0 disabled:opacity-50">
                {isLoaded && (
                    <div role="group" aria-label="만들어 보니 어땠나요?" className="mt-3 flex flex-wrap gap-2">
                        {RATINGS.map(({ value, label }) => (
                            <ToggleButton key={value} label={label} isOn={draft?.rating === value} onClick={() => rate(value)} />
                        ))}
                    </div>
                )}
                {draft && (
                    <>
                        <div role="group" aria-labelledby={`${memoId}-taste`} className="mt-4">
                            <p id={`${memoId}-taste`} className="mb-2 font-semibold">
                                어떤 맛이었나요?
                            </p>
                            <div className="flex flex-wrap gap-2">
                                {TASTES.map(({ value, label }) => (
                                    <ToggleButton
                                        key={value}
                                        label={label}
                                        isOn={draft.tastes.includes(value)}
                                        onClick={() => toggleTaste(value)}
                                    />
                                ))}
                            </div>
                        </div>
                        <form
                            className="mt-4"
                            onSubmit={(event) => {
                                event.preventDefault();
                                save({ ...draft, memo: memo.trim() });
                            }}
                        >
                            <TextBox
                                id={memoId}
                                label="나만 보는 메모"
                                rows={2}
                                maxLength={MEMO_MAX_LENGTH}
                                placeholder="다음에 바꿔 볼 점을 적어 두세요."
                                value={memo}
                                onChange={setMemo}
                            >
                                <button
                                    type="submit"
                                    className={uiTokenStyles.button.secondary}
                                    disabled={memo.trim() === (saved?.memo ?? "")}
                                >
                                    메모 저장
                                </button>
                            </TextBox>
                        </form>
                        {saved && (
                            <div className="mt-1">
                                <ConfirmButton
                                    label="기록 지우기"
                                    question="고른 맛과 메모가 지워지고 되돌릴 수 없어요."
                                    confirmLabel="지우기"
                                    onConfirm={remove}
                                />
                            </div>
                        )}
                    </>
                )}
            </fieldset>
            <p role="status" className="mt-2 text-[15px] empty:mt-0">
                {message}
            </p>
            {error && (
                <p role="alert" className="mt-2 text-[15px] text-danger">
                    {error}
                </p>
            )}
        </div>
    );
}
