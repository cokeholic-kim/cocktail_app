"use client";

import { type FormEvent, useId, useState } from "react";
import { RiStarFill } from "react-icons/ri";
import TextBox from "@/app/(common)/components/TextBox";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { communityErrorMessage } from "@/app/(recipes)/recipe";
import { FLAVORS, RATING_LABELS, WAYS, type DrinkingWay, type Flavor, type Note } from "./drink";

const CONTENT_MAX_LENGTH = 1000;

const entries = <T extends string>(labels: Record<T, string>) => Object.entries(labels) as [T, string][];

function Chip({ label, isOn, onClick }: { label: string; isOn: boolean; onClick: () => void }) {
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

interface NoteFormProps {
    drinkId: number;
    /** 고치는 중이면 저장돼 있는 노트 */
    saved: Note | null;
    onSaved: () => Promise<void>;
    onCancel?: () => void;
}

/** 모두에게 보이는 테이스팅 노트. 별점만 골라도 남길 수 있음 */
export default function NoteForm({ drinkId, saved, onSaved, onCancel }: NoteFormProps) {
    const id = useId();
    const [rating, setRating] = useState(saved?.rating ?? 0);
    const [flavors, setFlavors] = useState<Flavor[]>(saved?.flavors ?? []);
    const [way, setWay] = useState<DrinkingWay | null>(saved?.way ?? null);
    const [content, setContent] = useState(saved?.content ?? "");
    const [error, setError] = useState<string | null>(null);
    const [isSaving, setIsSaving] = useState(false);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        if (rating === 0) {
            setError("별점을 먼저 골라 주세요.");
            return;
        }
        setIsSaving(true);
        setError(null);
        const result = await postApi<Note>("/note/save", { drinkId, rating, flavors, way, content: content.trim() });
        if (result.ok) {
            clearApiCache();
            await onSaved();
        } else {
            setError(communityErrorMessage(result.code));
        }
        setIsSaving(false);
    };

    return (
        <form onSubmit={submit} className="rounded-md border-[1.5px] border-line-strong bg-white p-4 md:p-6">
            <h3 className="text-lg font-semibold">{saved ? "내 노트 고치기" : "마셔 봤다면 노트를 남겨 주세요"}</h3>
            <p className="text-[15px] text-muted">닉네임과 함께 모두에게 보여요. 별점만 골라도 돼요.</p>
            <fieldset disabled={isSaving} className="mt-4 min-w-0 space-y-5">
                <div role="radiogroup" aria-label="별점" className="flex flex-wrap items-center gap-x-3">
                    <span className="-ml-1.5 flex">
                        {RATING_LABELS.map((label, index) => (
                            <label key={label} className="relative block cursor-pointer p-1.5">
                                <input
                                    type="radio"
                                    name={`${id}-rating`}
                                    aria-label={`${index + 1}점, ${label}`}
                                    checked={rating === index + 1}
                                    onChange={() => {
                                        setRating(index + 1);
                                        setError(null);
                                    }}
                                    className="peer absolute inset-0 h-full w-full cursor-pointer opacity-0"
                                />
                                <RiStarFill
                                    aria-hidden="true"
                                    className={`h-9 w-9 rounded-md peer-focus-visible:outline peer-focus-visible:outline-[3px] peer-focus-visible:outline-seokganju ${index < rating ? "text-seokganju" : "text-line-strong"}`}
                                />
                            </label>
                        ))}
                    </span>
                    <span className="font-semibold">{RATING_LABELS[rating - 1] ?? "별을 눌러 주세요"}</span>
                </div>
                <div role="group" aria-labelledby={`${id}-flavor`}>
                    <p id={`${id}-flavor`} className="mb-2 font-semibold">
                        어떤 향과 맛이 났나요?
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {entries(FLAVORS).map(([value, label]) => (
                            <Chip
                                key={value}
                                label={label}
                                isOn={flavors.includes(value)}
                                onClick={() =>
                                    setFlavors((now) => (now.includes(value) ? now.filter((other) => other !== value) : [...now, value]))
                                }
                            />
                        ))}
                    </div>
                </div>
                <div role="group" aria-labelledby={`${id}-way`}>
                    <p id={`${id}-way`} className="mb-2 font-semibold">
                        어떻게 마셨나요?
                    </p>
                    <div className="flex flex-wrap gap-2">
                        {entries(WAYS).map(([value, label]) => (
                            <Chip key={value} label={label} isOn={way === value} onClick={() => setWay(way === value ? null : value)} />
                        ))}
                    </div>
                </div>
                <div>
                    <TextBox
                        id={`${id}-content`}
                        label="마셔 본 느낌"
                        rows={4}
                        maxLength={CONTENT_MAX_LENGTH}
                        placeholder={"향, 맛, 삼킨 뒤의 여운을 편하게 적어 보세요.\n함께 먹으면 좋은 안주를 알려 줘도 좋아요."}
                        value={content}
                        onChange={setContent}
                    >
                        {onCancel && (
                            <button type="button" className={uiTokenStyles.button.text} onClick={onCancel}>
                                그만두기
                            </button>
                        )}
                        <button type="submit" className={uiTokenStyles.button.primary}>
                            {saved ? "고친 내용 저장" : "노트 남기기"}
                        </button>
                    </TextBox>
                </div>
            </fieldset>
            {error && (
                <p role="alert" className="mt-3 text-danger">
                    {error}
                </p>
            )}
        </form>
    );
}
