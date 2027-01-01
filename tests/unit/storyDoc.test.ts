import { describe, expect, it } from "vitest";
import type { StoryBlock } from "../../src/app/(stories)/story";
import { toBlocks, toDoc, toWebAddress } from "../../src/app/(stories)/stories/edit/storyDoc";

describe("storyDoc", () => {
    it("저장된 조각은 편집기를 거쳐도 그대로입니다", () => {
        const blocks: StoryBlock[] = [
            { type: "heading", spans: [{ text: "준비" }] },
            { type: "paragraph", spans: [{ text: "첫 줄\n둘째 줄" }, { text: "굵게", bold: true, strike: true }] },
            { type: "quote", spans: [{ text: "링크", italic: true, underline: true, href: "https://a.example/" }] },
            { type: "list", ordered: false, items: [[{ text: "하나" }], [{ text: "둘", bold: true }]] },
            { type: "divider" },
            { type: "image", path: "/file/uploads/a.jpg", caption: "잔" },
            { type: "cocktail", name: "진토닉" },
        ];
        expect(toBlocks(toDoc(blocks))).toEqual(blocks);
    });

    it("빈 줄은 저장하지 않습니다", () => {
        expect(toBlocks(toDoc([]))).toEqual([]);
        expect(toBlocks(toDoc([{ type: "paragraph", spans: [{ text: " \n " }] }]))).toEqual([]);
    });

    it("여러 줄 인용은 한 조각으로 모읍니다", () => {
        const line = (text: string) => ({ type: "paragraph", content: [{ type: "text", text }] });
        expect(toBlocks({ type: "doc", content: [{ type: "blockquote", content: [line("가"), line("나")] }] })).toEqual([
            { type: "quote", spans: [{ text: "가\n나" }] },
        ]);
    });

    it("웹 주소만 링크로 씁니다", () => {
        expect(toWebAddress(" example.com/술 ")).toBe("https://example.com/%EC%88%A0");
        expect(toWebAddress("http://example.com")).toBe("http://example.com/");
        for (const wrong of ["", "술", "javascript:alert(1)", "mailto:a@example.com", "https://"]) {
            expect(toWebAddress(wrong), wrong).toBeNull();
        }
    });
});
