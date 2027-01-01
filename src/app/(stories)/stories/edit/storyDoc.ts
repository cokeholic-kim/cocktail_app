import type { JSONContent } from "@tiptap/core";
import type { StoryBlock, StorySpan } from "../../story";

const MARKS = ["bold", "italic", "underline", "strike"] as const;
const MAX_LINK = 2000;

/** 서버가 받는 링크 주소인지 */
export const isWebAddress = (url: string) => url.length <= MAX_LINK && /^https?:\/\/[^\s/]\S*$/i.test(url);

/** 사람이 적은 주소를 링크로 쓸 수 있게 고침. 쓸 수 없으면 null */
export function toWebAddress(input: string): string | null {
    const typed = input.trim();
    try {
        const { href, hostname } = new URL(/^[a-z][a-z\d+.-]*:/i.test(typed) ? typed : `https://${typed}`);
        return isWebAddress(href) && hostname.includes(".") ? href : null;
    } catch {
        return null;
    }
}

const sameStyle = (a: StorySpan, b: StorySpan) => a.href === b.href && MARKS.every((mark) => a[mark] === b[mark]);

/** 줄바꿈은 글자 "\n"으로 나타냄 */
function toSpans(nodes: JSONContent[] = []): StorySpan[] {
    const spans: StorySpan[] = [];
    for (const { type, text, marks = [] } of nodes) {
        const span: StorySpan = { text: type === "hardBreak" ? "\n" : (text ?? "") };
        for (const mark of MARKS) {
            if (marks.some((used) => used.type === mark)) {
                span[mark] = true;
            }
        }
        const href: unknown = marks.find((used) => used.type === "link")?.attrs?.href;
        if (typeof href === "string") {
            span.href = href;
        }
        const last = spans.at(-1);
        if (last && sameStyle(last, span)) {
            last.text += span.text;
        } else {
            spans.push(span);
        }
    }
    return spans;
}

const isFilled = (spans: StorySpan[]) => spans.some(({ text }) => text.trim() !== "");

function toBlock({ type, attrs, content = [] }: JSONContent): StoryBlock | null {
    switch (type) {
        case "paragraph":
        case "heading": {
            const spans = toSpans(content);
            return isFilled(spans) ? { type, spans } : null;
        }
        case "blockquote": {
            const lines = content.flatMap((line, index) => [...(index > 0 ? [{ type: "hardBreak" }] : []), ...(line.content ?? [])]);
            const spans = toSpans(lines);
            return isFilled(spans) ? { type: "quote", spans } : null;
        }
        case "bulletList":
        case "orderedList": {
            const items = content.map((item) => toSpans(item.content?.[0]?.content)).filter(isFilled);
            return items.length > 0 ? { type: "list", ordered: type === "orderedList", items } : null;
        }
        case "horizontalRule":
            return { type: "divider" };
        case "storyImage":
            return { type: "image", path: attrs?.path, caption: attrs?.caption };
        case "storyDrink":
            return { type: attrs?.type, name: attrs?.name };
        default:
            return null;
    }
}

/** 편집기의 문서를 서버에 저장하는 조각으로 바꿈. 빈 줄은 뺌 */
export const toBlocks = (doc: JSONContent): StoryBlock[] =>
    (doc.content ?? []).flatMap((node) => toBlock(node) ?? []);

const toParagraph = (spans: StorySpan[]): JSONContent => ({
    type: "paragraph",
    content: spans.flatMap(({ text, href, ...styles }) => {
        const marks = [
            ...MARKS.filter((mark) => styles[mark]).map((type) => ({ type })),
            ...(href ? [{ type: "link", attrs: { href } }] : []),
        ];
        return text
            .split("\n")
            .flatMap((line, index): JSONContent[] => [
                ...(index > 0 ? [{ type: "hardBreak", marks }] : []),
                ...(line ? [{ type: "text", text: line, marks }] : []),
            ]);
    }),
});

function toNode(block: StoryBlock): JSONContent[] {
    switch (block.type) {
        case "paragraph":
            return [toParagraph(block.spans)];
        case "heading":
            return [{ ...toParagraph(block.spans), type: "heading", attrs: { level: 2 } }];
        case "quote":
            return [{ type: "blockquote", content: [toParagraph(block.spans)] }];
        case "list":
            return [
                {
                    type: block.ordered ? "orderedList" : "bulletList",
                    content: block.items.map((spans) => ({ type: "listItem", content: [toParagraph(spans)] })),
                },
            ];
        case "divider":
            return [{ type: "horizontalRule" }];
        case "image":
            return [{ type: "storyImage", attrs: { path: block.path, caption: block.caption } }];
        case "ingredient":
        case "cocktail":
            return [{ type: "storyDrink", attrs: { type: block.type, name: block.name } }];
        default:
            return [];
    }
}

/** 저장된 조각을 편집기의 문서로 바꿈 */
export function toDoc(blocks: StoryBlock[]): JSONContent {
    const content = blocks.flatMap(toNode);
    return { type: "doc", content: content.length > 0 ? content : [{ type: "paragraph" }] };
}
