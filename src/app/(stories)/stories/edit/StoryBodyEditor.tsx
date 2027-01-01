"use client";

import { Blockquote } from "@tiptap/extension-blockquote";
import { ListItem } from "@tiptap/extension-list";
import { Placeholder } from "@tiptap/extensions";
import { EditorContent, useEditor } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { useRef, useState, type ClipboardEvent, type DragEvent } from "react";
import { uploadImage } from "@/app/(common)/imageUpload";
import type { StoryBlock } from "../../story";
import { storyTextStyles } from "../../storyTextStyles";
import EditorToolbar from "./EditorToolbar";
import { isWebAddress, toBlocks, toDoc } from "./storyDoc";
import { insertBelow, StoryDrink, StoryImage } from "./storyNodes";

const withClass = (className: string) => ({ HTMLAttributes: { class: className } });

const EXTENSIONS = [
    StarterKit.configure({
        code: false,
        codeBlock: false,
        // 목록과 인용 안에는 글자만 담도록 아래에서 따로 넣음
        blockquote: false,
        listItem: false,
        heading: { levels: [2], ...withClass(storyTextStyles.heading) },
        bulletList: withClass(storyTextStyles.bulletList),
        orderedList: withClass(storyTextStyles.orderedList),
        horizontalRule: withClass(storyTextStyles.divider),
        link: { openOnClick: false, isAllowedUri: isWebAddress, defaultProtocol: "https", ...withClass(storyTextStyles.link) },
    }),
    Blockquote.extend({ content: "paragraph+" }).configure(withClass(storyTextStyles.quote)),
    ListItem.extend({ content: "paragraph" }),
    Placeholder.configure({ placeholder: "여기에 이야기를 써 주세요" }),
    StoryImage,
    StoryDrink,
];

/** 소제목은 한 단계뿐이라, 다른 문서에서 붙여 넣은 제목은 모두 소제목으로 받음 */
const unifyHeadings = (html: string) => html.replace(/<(\/?)h[1-6]\b/gi, "<$1h2");

const photosIn = (data: DataTransfer) => [...data.files].filter(({ type }) => type.startsWith("image/"));

interface StoryBodyEditorProps {
    initialBlocks: StoryBlock[];
    onChange: (blocks: StoryBlock[]) => void;
    /** 도구 모음이 화면 위에 붙을 때 비워 둘 높이 */
    stickyTop: number;
}

/** 본문을 문서처럼 쓰는 편집기 */
export default function StoryBodyEditor({ initialBlocks, onChange, stickyTop }: StoryBodyEditorProps) {
    const fileRef = useRef<HTMLInputElement>(null);
    const [isUploading, setIsUploading] = useState(false);
    const [error, setError] = useState<string | null>(null);
    const editor = useEditor({
        extensions: EXTENSIONS,
        content: toDoc(initialBlocks),
        immediatelyRender: false,
        editorProps: {
            attributes: {
                role: "textbox",
                "aria-multiline": "true",
                "aria-label": "본문",
                class: "min-h-[360px] space-y-6 px-4 py-6 text-lg leading-[1.85] outline-none md:px-8",
            },
            transformPastedHTML: unifyHeadings,
        },
        onUpdate: ({ editor: now }) => onChange(toBlocks(now.getJSON())),
    });

    const addPhotos = async (files: File[]) => {
        if (!editor || files.length === 0) {
            return;
        }
        setError(null);
        setIsUploading(true);
        for (const file of files) {
            const result = await uploadImage(file);
            if (result.error !== null) {
                setError(result.error);
                break;
            }
            insertBelow(editor, { type: "storyImage", attrs: { path: result.imagePath, caption: "" } });
        }
        setIsUploading(false);
    };

    /** 붙여 넣거나 끌어다 놓은 사진 파일은 편집기 대신 직접 올림 */
    const takePhotos = (event: ClipboardEvent | DragEvent, data: DataTransfer) => {
        const photos = photosIn(data);
        // 문서에서 복사한 글에는 글을 찍은 그림이 함께 들어 있을 때가 있어 글자를 먼저 씀
        if (photos.length > 0 && !data.getData("text/plain") && !editor?.view.dragging) {
            event.preventDefault();
            event.stopPropagation();
            void addPhotos(photos);
        }
    };

    return (
        <div className="rounded-md border-[1.5px] border-ink bg-white">
            <div style={{ top: stickyTop }} className="sticky z-[9] rounded-t-md border-b border-line bg-white">
                {editor && (
                    <EditorToolbar editor={editor} isUploading={isUploading} onPickPhoto={() => fileRef.current?.click()} />
                )}
                {error && (
                    <p role="alert" className="px-4 pb-3 text-[15px] text-danger">
                        {error}
                    </p>
                )}
            </div>
            <input
                ref={fileRef}
                type="file"
                multiple
                accept="image/jpeg,image/png,image/webp"
                className="sr-only"
                tabIndex={-1}
                aria-label="본문 사진 파일"
                onChange={(event) => {
                    void addPhotos([...(event.target.files ?? [])]);
                    // 같은 파일을 다시 골라도 동작하게 비움
                    event.target.value = "";
                }}
            />
            <EditorContent
                editor={editor}
                onPasteCapture={(event) => takePhotos(event, event.clipboardData)}
                onDropCapture={(event) => takePhotos(event, event.dataTransfer)}
            />
        </div>
    );
}
