"use client";

import { type FormEvent, useId, useState } from "react";
import TextBox from "@/app/(common)/components/TextBox";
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
            <TextBox
                id={id}
                label={label}
                rows={3}
                maxLength={maxLength}
                placeholder={placeholder}
                value={content}
                onChange={setContent}
            >
                {onCancel && (
                    <button type="button" className={uiTokenStyles.button.text} onClick={onCancel}>
                        그만두기
                    </button>
                )}
                <button type="submit" className={uiTokenStyles.button.primary} disabled={!content.trim() || isSending}>
                    {submitLabel}
                </button>
            </TextBox>
            {error && (
                <p role="alert" className="mt-2 text-[15px] text-danger">
                    {error}
                </p>
            )}
        </form>
    );
}
