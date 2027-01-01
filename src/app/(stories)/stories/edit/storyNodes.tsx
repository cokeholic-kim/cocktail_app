"use client";

import { mergeAttributes, Node, type Editor, type JSONContent } from "@tiptap/core";
import { NodeViewWrapper, ReactNodeViewRenderer, type NodeViewProps } from "@tiptap/react";
import Image from "next/image";
import type { ReactNode } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import DrinkCard from "../../DrinkCard";

/** 지금 쓰는 문단 아래에 사진이나 카드를 넣고, 이어서 쓸 빈 문단에 커서를 둠 */
export function insertBelow(editor: Editor, node: JSONContent) {
    const { $to, to } = editor.state.selection;
    let range = { from: to, to };
    if ($to.depth > 0) {
        const isEmptyLine = $to.depth === 1 && $to.parent.content.size === 0;
        range = { from: isEmptyLine ? $to.before(1) : $to.after(1), to: $to.after(1) };
    }
    editor
        .chain()
        .insertContentAt(range, [node, { type: "paragraph" }])
        .setTextSelection(range.from + 2)
        .focus()
        .run();
}

/** 이웃한 문단을 반대쪽으로 옮겨서 자리를 바꿈. 이 노드는 그대로 있어 누르던 단추의 초점이 남음 */
function swapWithNeighbor({ editor, getPos, node }: NodeViewProps, step: -1 | 1) {
    const pos = getPos();
    if (pos === undefined) {
        return;
    }
    const end = pos + node.nodeSize;
    const at = editor.state.doc.resolve(step < 0 ? pos : end);
    const neighbor = step < 0 ? at.nodeBefore : at.nodeAfter;
    if (!neighbor) {
        return;
    }
    const { tr } = editor.state;
    if (step < 0) {
        const start = pos - neighbor.nodeSize;
        tr.delete(start, pos).insert(start + node.nodeSize, neighbor);
    } else {
        tr.delete(end, end + neighbor.nodeSize).insert(pos, neighbor);
    }
    editor.view.dispatch(tr);
}

function NodeFrame({ label, view, children }: { label: string; view: NodeViewProps; children: ReactNode }) {
    const control = (text: string, onClick: () => void) => (
        <button
            type="button"
            aria-label={`${label} ${text}`}
            className="min-h-[44px] px-2 text-[15px] underline underline-offset-4"
            onClick={onClick}
        >
            {text}
        </button>
    );

    return (
        <NodeViewWrapper
            role="group"
            aria-label={label}
            className={`rounded-md ring-offset-4 ${view.selected ? "ring-2 ring-seokganju" : ""}`}
        >
            {children}
            <div className="flex justify-end leading-normal">
                {control("위로", () => swapWithNeighbor(view, -1))}
                {control("아래로", () => swapWithNeighbor(view, 1))}
                {control("빼기", () => view.deleteNode())}
            </div>
        </NodeViewWrapper>
    );
}

function ImageView(view: NodeViewProps) {
    return (
        <NodeFrame label="사진" view={view}>
            <Image
                data-drag-handle
                src={view.node.attrs.path}
                alt=""
                width={1280}
                height={960}
                className="h-auto w-full cursor-grab rounded-md bg-okbit"
            />
            <input
                aria-label="사진 설명"
                maxLength={200}
                placeholder="사진 설명 쓰기. 예: 안동 양조장의 소줏고리"
                value={view.node.attrs.caption}
                onChange={(event) => view.updateAttributes({ caption: event.target.value })}
                className={`mt-2 ${uiTokenStyles.search.input}`}
            />
        </NodeFrame>
    );
}

function DrinkView(view: NodeViewProps) {
    const { type, name } = view.node.attrs;
    return (
        <NodeFrame label={`${name} 카드`} view={view}>
            <div data-drag-handle className="cursor-grab">
                {/* 쓰는 중에 카드를 눌러 다른 화면으로 넘어가지 않게 함 */}
                <div inert>
                    <DrinkCard type={type} name={name} />
                </div>
            </div>
        </NodeFrame>
    );
}

/** 편집기 안에서 잘라 붙일 때 값을 담아 둘 data- 속성 */
const dataAttribute = (name: string, fallback: string | null = null) => ({
    default: fallback,
    parseHTML: (element: HTMLElement) => element.getAttribute(`data-${name}`) ?? fallback,
    renderHTML: (attributes: Record<string, unknown>) => ({ [`data-${name}`]: attributes[name] }),
});

const blockCard = { group: "block", atom: true, draggable: true } as const;

/** 올린 사진. 다른 사이트에서 복사한 사진은 주소를 쓸 수 없어 받지 않음 */
export const StoryImage = Node.create({
    ...blockCard,
    name: "storyImage",
    addAttributes: () => ({ path: dataAttribute("path"), caption: dataAttribute("caption", "") }),
    parseHTML: () => [{ tag: 'div[data-story-image][data-path^="/file/"]' }],
    renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-story-image": "" })],
    addNodeView: () => ReactNodeViewRenderer(ImageView),
});

/** 술이나 칵테일 카드 */
export const StoryDrink = Node.create({
    ...blockCard,
    name: "storyDrink",
    addAttributes: () => ({ type: dataAttribute("type"), name: dataAttribute("name") }),
    parseHTML: () =>
        ["ingredient", "cocktail"].map((type) => ({ tag: `div[data-story-drink][data-type="${type}"][data-name]` })),
    renderHTML: ({ HTMLAttributes }) => ["div", mergeAttributes(HTMLAttributes, { "data-story-drink": "" })],
    addNodeView: () => ReactNodeViewRenderer(DrinkView),
});
