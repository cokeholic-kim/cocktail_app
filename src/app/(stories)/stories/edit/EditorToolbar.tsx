"use client";

import { useEditorState, type Editor } from "@tiptap/react";
import { useState, type FormEvent, type ReactNode } from "react";
import type { IconType } from "react-icons";
import {
    RiArrowGoBackLine,
    RiArrowGoForwardLine,
    RiBold,
    RiDoubleQuotesL,
    RiImageAddLine,
    RiItalic,
    RiLink,
    RiListOrdered,
    RiListUnordered,
    RiSeparator,
    RiStrikethrough,
    RiUnderline,
} from "react-icons/ri";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import DrinkPicker from "./DrinkPicker";
import { toWebAddress } from "./storyDoc";
import { insertBelow } from "./storyNodes";

const TOOL_STYLE =
    "inline-flex h-11 min-w-11 shrink-0 items-center justify-center rounded px-2.5 font-semibold hover:bg-okbit disabled:opacity-35 aria-pressed:bg-noerok aria-pressed:text-white aria-expanded:bg-okbit";

interface ToolProps {
    label: string;
    icon?: IconType;
    onClick: () => void;
    isOn?: boolean;
    isOpen?: boolean;
    disabled?: boolean;
}

function Tool({ label, icon: Icon, onClick, isOn, isOpen, disabled }: ToolProps) {
    return (
        <button
            type="button"
            title={label}
            aria-label={label}
            aria-pressed={isOn}
            aria-expanded={isOpen}
            disabled={disabled}
            className={TOOL_STYLE}
            // 눌러도 본문에서 고른 글자가 풀리지 않게 함
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
        >
            {Icon ? <Icon aria-hidden="true" size={21} /> : label}
        </button>
    );
}

function LinkForm({ editor, current, onDone }: { editor: Editor; current: string; onDone: () => void }) {
    const [address, setAddress] = useState(current);
    const [isWrong, setIsWrong] = useState(false);

    const apply = (event: FormEvent) => {
        event.preventDefault();
        const href = toWebAddress(address);
        if (!href) {
            setIsWrong(true);
            return;
        }
        if (editor.state.selection.empty && !current) {
            // 고른 글자가 없으면 주소를 글자로 넣음
            editor
                .chain()
                .focus()
                .insertContent({ type: "text", text: address.trim(), marks: [{ type: "link", attrs: { href } }] })
                // 이어서 쓰는 글자까지 링크가 되지 않게 함
                .unsetMark("link")
                .run();
        } else {
            editor.chain().focus().extendMarkRange("link").setLink({ href }).run();
        }
        onDone();
    };

    return (
        <form onSubmit={apply}>
            <label htmlFor="link-address" className="mb-2 block font-semibold">
                링크 주소
            </label>
            <div className="flex flex-wrap gap-2">
                <input
                    id="link-address"
                    autoFocus
                    inputMode="url"
                    autoComplete="off"
                    placeholder="https://"
                    value={address}
                    onChange={(event) => setAddress(event.target.value)}
                    aria-invalid={isWrong || undefined}
                    className={`${uiTokenStyles.search.input} min-w-0 flex-[1_1_240px]`}
                />
                <button type="submit" className={uiTokenStyles.button.primary}>
                    링크 넣기
                </button>
                {current && (
                    <button
                        type="button"
                        className={uiTokenStyles.button.secondary}
                        onClick={() => {
                            editor.chain().focus().extendMarkRange("link").unsetLink().run();
                            onDone();
                        }}
                    >
                        링크 빼기
                    </button>
                )}
            </div>
            {isWrong && (
                <p role="alert" className="mt-1.5 text-[15px] text-danger">
                    링크로 쓸 수 없는 주소예요. 예: https://example.com
                </p>
            )}
        </form>
    );
}

interface EditorToolbarProps {
    editor: Editor;
    isUploading: boolean;
    onPickPhoto: () => void;
}

/** 본문 위에 붙는 도구 모음 */
export default function EditorToolbar({ editor, isUploading, onPickPhoto }: EditorToolbarProps) {
    const [panel, setPanel] = useState<"link" | "drink" | null>(null);
    const state = useEditorState({
        editor,
        selector: ({ editor: now }) => ({
            isHeading: now.isActive("heading"),
            isBold: now.isActive("bold"),
            isItalic: now.isActive("italic"),
            isUnderline: now.isActive("underline"),
            isStrike: now.isActive("strike"),
            link: now.isActive("link") ? String(now.getAttributes("link").href) : "",
            isBulletList: now.isActive("bulletList"),
            isOrderedList: now.isActive("orderedList"),
            isQuote: now.isActive("blockquote"),
            canUndo: now.can().undo(),
            canRedo: now.can().redo(),
        }),
    });
    const command = () => editor.chain().focus();
    const toggle = (name: "link" | "drink") => setPanel(panel === name ? null : name);
    const group = (children: ReactNode) => <div className="flex shrink-0 border-r border-line px-1 last:border-r-0">{children}</div>;

    return (
        <>
            <div role="toolbar" aria-label="본문 도구" className="flex overflow-x-auto py-1 [scrollbar-width:thin] md:flex-wrap md:gap-y-1">
                {group(
                    <>
                        <Tool label="되돌리기" icon={RiArrowGoBackLine} disabled={!state.canUndo} onClick={() => command().undo().run()} />
                        <Tool label="다시 하기" icon={RiArrowGoForwardLine} disabled={!state.canRedo} onClick={() => command().redo().run()} />
                    </>,
                )}
                {group(
                    <>
                        <Tool label="소제목" isOn={state.isHeading} onClick={() => command().toggleHeading({ level: 2 }).run()} />
                        <Tool label="굵게" icon={RiBold} isOn={state.isBold} onClick={() => command().toggleBold().run()} />
                        <Tool label="기울임" icon={RiItalic} isOn={state.isItalic} onClick={() => command().toggleItalic().run()} />
                        <Tool label="밑줄" icon={RiUnderline} isOn={state.isUnderline} onClick={() => command().toggleUnderline().run()} />
                        <Tool label="취소선" icon={RiStrikethrough} isOn={state.isStrike} onClick={() => command().toggleStrike().run()} />
                        <Tool label="링크" icon={RiLink} isOn={state.link !== ""} isOpen={panel === "link"} onClick={() => toggle("link")} />
                    </>,
                )}
                {group(
                    <>
                        <Tool label="글머리 목록" icon={RiListUnordered} isOn={state.isBulletList} onClick={() => command().toggleBulletList().run()} />
                        <Tool label="번호 목록" icon={RiListOrdered} isOn={state.isOrderedList} onClick={() => command().toggleOrderedList().run()} />
                        <Tool label="인용" icon={RiDoubleQuotesL} isOn={state.isQuote} onClick={() => command().toggleBlockquote().run()} />
                        <Tool label="구분선" icon={RiSeparator} onClick={() => insertBelow(editor, { type: "horizontalRule" })} />
                    </>,
                )}
                {group(
                    <>
                        <Tool label={isUploading ? "사진 올리는 중" : "사진"} icon={RiImageAddLine} disabled={isUploading} onClick={onPickPhoto} />
                        <Tool label="술·칵테일 카드" isOpen={panel === "drink"} onClick={() => toggle("drink")} />
                    </>,
                )}
            </div>
            {panel && (
                <div className="border-t border-line bg-okbit p-4">
                    {panel === "link" ? (
                        <LinkForm key={state.link} editor={editor} current={state.link} onDone={() => setPanel(null)} />
                    ) : (
                        <DrinkPicker
                            onPick={(drink) => {
                                insertBelow(editor, { type: "storyDrink", attrs: drink });
                                setPanel(null);
                            }}
                        />
                    )}
                </div>
            )}
        </>
    );
}
