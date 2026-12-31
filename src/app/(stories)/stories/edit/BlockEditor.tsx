"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import TextField from "@/app/(common)/components/TextField";
import DrinkCard from "../../DrinkCard";
import type { StoryBlock } from "../../story";

const BLOCK_LABELS: Record<StoryBlock["type"], string> = {
    paragraph: "문단",
    heading: "소제목",
    quote: "인용",
    image: "사진",
    ingredient: "술 카드",
    cocktail: "칵테일 카드",
};

const textBoxBase =
    "block w-full resize-y rounded-md border-[1.5px] border-line-strong bg-white px-4 py-3 text-ink [field-sizing:content] focus:border-ink";

const TEXT_STYLES = {
    paragraph: { rows: 5, className: "min-h-[132px] text-lg leading-[1.85]" },
    heading: { rows: 1, className: "min-h-[56px] font-display text-2xl font-semibold" },
    quote: { rows: 2, className: "min-h-[88px] border-l-4 border-l-seokganju font-display text-xl font-semibold" },
};

interface BlockEditorProps {
    block: StoryBlock;
    /** 화면 읽기에서 같은 종류의 조각을 구분하는 번호 */
    order: number;
    isFirst: boolean;
    isLast: boolean;
    onChange: (block: StoryBlock) => void;
    onMove: (step: -1 | 1) => void;
    onRemove: () => void;
    onInsertBelow: () => void;
}

export default function BlockEditor({ block, order, isFirst, isLast, onChange, onMove, onRemove, onInsertBelow }: BlockEditorProps) {
    const label = `${order}번째 ${BLOCK_LABELS[block.type]}`;

    const control = (text: string, onClick: () => void, disabled = false): ReactNode => (
        <button
            type="button"
            aria-label={`${label} ${text}`}
            disabled={disabled}
            className="min-h-[44px] px-2 text-[15px] underline underline-offset-4 disabled:no-underline disabled:opacity-40"
            onClick={onClick}
        >
            {text}
        </button>
    );

    return (
        <div role="group" aria-label={label}>
            <div className="flex flex-wrap items-center justify-between gap-x-3">
                <span className="text-[15px] font-semibold">{BLOCK_LABELS[block.type]}</span>
                <span className="flex flex-wrap">
                    {control("위로", () => onMove(-1), isFirst)}
                    {control("아래로", () => onMove(1), isLast)}
                    {control("아래에 넣기", onInsertBelow)}
                    {control("빼기", onRemove)}
                </span>
            </div>
            {"text" in block && (
                <textarea
                    aria-label={`${label} 내용`}
                    rows={TEXT_STYLES[block.type].rows}
                    maxLength={5000}
                    value={block.text}
                    onChange={(event) => onChange({ ...block, text: event.target.value })}
                    className={`${textBoxBase} ${TEXT_STYLES[block.type].className}`}
                />
            )}
            {block.type === "image" && (
                <div className="space-y-3">
                    <Image
                        src={block.path}
                        alt=""
                        width={1280}
                        height={960}
                        className="h-auto max-h-[420px] w-auto max-w-full rounded-md bg-okbit"
                    />
                    <TextField
                        label="사진 설명"
                        name={`caption-${order}`}
                        maxLength={200}
                        placeholder="사진 아래에 보여요. 예: 안동 양조장의 소줏고리"
                        value={block.caption}
                        onChange={(event) => onChange({ ...block, caption: event.target.value })}
                    />
                </div>
            )}
            {(block.type === "ingredient" || block.type === "cocktail") && (
                // 쓰는 중에 카드를 눌러 다른 화면으로 넘어가지 않게 함
                <div inert>
                    <DrinkCard type={block.type} name={block.name} />
                </div>
            )}
        </div>
    );
}
