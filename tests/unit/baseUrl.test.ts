import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

describe("BASE_URL", () => {
    beforeEach(() => {
        vi.resetModules();
    });

    afterEach(() => {
        vi.unstubAllEnvs();
    });

    it("기본값은 같은 도메인의 /back 입니다", async () => {
        vi.stubEnv("NEXT_PUBLIC_API_URL", "");
        const { BASE_URL } = await import("../../src/app/(common)/common");
        expect(BASE_URL).toBe("/back");
    });

    it("NEXT_PUBLIC_API_URL이 있으면 그 주소를 씁니다", async () => {
        vi.stubEnv("NEXT_PUBLIC_API_URL", "https://api.example.com/back");
        const { BASE_URL } = await import("../../src/app/(common)/common");
        expect(BASE_URL).toBe("https://api.example.com/back");
    });
});
