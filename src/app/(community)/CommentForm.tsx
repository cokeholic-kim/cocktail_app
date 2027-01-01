"use client";

import { type FormEvent, useId, useState } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

interface CommentFormProps {
    label: string;
    placeholder?: string;
    submitLabel: string;
    maxLength: number;
    /** 저장하고 실패하면 안내 문구를 돌려줌 */
    onSubmit: (content: string) => Promise<string | null>;
    onCancel?: () => void;
}

export default function CommentForm({ label, placeholder, submitLabel, maxLength, onSubmit, onCancel }: CommentFormProps) {
    const id = useId();
    const [content, setContent] = useState("");
    const [isSending, setIsSending] = useState(false);
    const [error, setError] = useState<string | null>(null);

    const submit = async (event: FormEvent) => {
        event.preventDefault();
        setIsSending(true);
        const failure = await onSubmit(content.trim());
        setIsSending(false);
        setError(failure);
        if (failure === null) {
            setContent("");
        }
    };

    return (
        <form onSubmit={submit}>
            <label htmlFor={id} className="mb-1.5 block font-semibold">
                {label}
            </label>
            <textarea
                id={id}
                rows={3}
                maxLength={maxLength}
                placeholder={placeholder}
                value={content}
                onChange={(event) => setContent(event.target.value)}
                className={`${uiTokenStyles.search.input} block py-3`}
            />
            <div className="mt-2.5 flex items-center gap-3">
                <button type="submit" className={uiTokenStyles.button.secondary} disabled={!content.trim() || isSending}>
                    {submitLabel}
                </button>
                {onCancel && (
                    <button type="button" className={uiTokenStyles.button.text} onClick={onCancel}>
                        그만두기
                    </button>
                )}
                <span className="ml-auto text-[15px] text-muted">
                    {content.length}/{maxLength}
                </span>
            </div>
            {error && (
                <p role="alert" className="mt-2 text-[15px] text-danger">
                    {error}
                </p>
            )}
        </form>
    );
}
