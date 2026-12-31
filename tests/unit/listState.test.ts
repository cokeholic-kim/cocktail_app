import { describe, expect, it } from "vitest";
import { resolveListState } from "../../src/app/(common)/components/dataStateNotice";

describe("resolveListState", () => {
    it("응답 전이면 loading 입니다", () => {
        expect(resolveListState(null)).toBe("loading");
    });

    it("요청이 실패하면 error 입니다", () => {
        expect(resolveListState({ ok: false, data: null, status: 500, error: "HTTP error! status: 500" })).toBe("error");
    });

    it("목록이 비면 empty, 있으면 ready 입니다", () => {
        expect(resolveListState({ ok: true, data: [], status: 200, error: null })).toBe("empty");
        expect(resolveListState({ ok: true, data: ["진토닉"], status: 200, error: null })).toBe("ready");
    });
});
