import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { fetchApiBody } from "../../src/app/(common)/fetchUtils";

const mockFetch = vi.fn<typeof fetch>();

function jsonResponse(payload: unknown, status = 200) {
    return new Response(JSON.stringify(payload), {
        status,
        headers: { "Content-Type": "application/json; charset=utf-8" },
    });
}

describe("fetchApiBody", () => {
    beforeEach(() => {
        mockFetch.mockReset();
        vi.stubGlobal("fetch", mockFetch);
    });

    afterEach(() => {
        vi.unstubAllGlobals();
    });

    it("같은 도메인의 /back 주소로 요청하고 body만 꺼내 돌려줍니다", async () => {
        mockFetch.mockResolvedValue(jsonResponse({ result: { resultCode: 200 }, body: ["진토닉"] }));

        const result = await fetchApiBody<string[]>("/cocktail/getAll");

        expect(mockFetch.mock.calls[0][0]).toBe("/back/cocktail/getAll");
        expect(result).toEqual({ ok: true, data: ["진토닉"], status: 200, error: null });
    });

    it("빈 목록은 정상 응답으로 처리합니다", async () => {
        mockFetch.mockResolvedValue(jsonResponse({ result: { resultCode: 200 }, body: [] }));

        const result = await fetchApiBody<string[]>("/cocktail/getAll");

        expect(result.ok).toBe(true);
        expect(result.data).toEqual([]);
    });

    it("HTTP 오류는 상태 코드와 함께 실패로 돌려줍니다", async () => {
        mockFetch.mockResolvedValue(jsonResponse({ result: { resultCode: 201 }, body: null }, 400));

        const result = await fetchApiBody<string[]>("/cocktail/getDetail?name=none");

        expect(result).toEqual({ ok: false, data: null, status: 400, error: "HTTP error! status: 400" });
    });

    it("JSON이 아닌 응답은 실패로 처리합니다", async () => {
        mockFetch.mockResolvedValue(
            new Response("<html></html>", { status: 200, headers: { "Content-Type": "text/html" } }),
        );

        const result = await fetchApiBody<string[]>("/cocktail/getAll");

        expect(result.ok).toBe(false);
        expect(result.error).toBe("Unexpected response content type");
    });

    it("깨진 JSON과 빈 응답은 실패로 처리합니다", async () => {
        for (const text of ["{", ""]) {
            mockFetch.mockResolvedValueOnce(
                new Response(text, { status: 200, headers: { "Content-Type": "application/json" } }),
            );

            const result = await fetchApiBody<string[]>("/cocktail/getAll");

            expect(result.ok).toBe(false);
            expect(result.error).toBe("Invalid response format");
        }
    });

    it("body가 없는 JSON은 실패로 처리합니다", async () => {
        mockFetch.mockResolvedValue(jsonResponse({ message: "점검 중" }));

        const result = await fetchApiBody<string[]>("/cocktail/getAll");

        expect(result.ok).toBe(false);
        expect(result.error).toBe("Invalid response format");
    });

    it("네트워크 오류는 status 0으로 돌려줍니다", async () => {
        mockFetch.mockRejectedValue(new Error("network down"));

        const result = await fetchApiBody<string[]>("/cocktail/getAll");

        expect(result).toEqual({ ok: false, data: null, status: 0, error: "network down" });
    });
});
