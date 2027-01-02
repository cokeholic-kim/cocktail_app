import { readdirSync } from "node:fs";
import { describe, expect, it } from "vitest";
import { findPhotoCredit } from "../../src/app/(common)/photoCredits";

describe("사진 출처", () => {
    it("file/cocktails 의 모든 사진에 출처가 있습니다", () => {
        const photos = readdirSync("file/cocktails");

        expect(photos.length).toBeGreaterThan(0);
        for (const photo of photos) {
            expect(findPhotoCredit(`/file/cocktails/${photo}`)?.sourceUrl, photo).toMatch(/RalfR-WLC-\d{4}\.jpg$/);
        }
    });

    it("회원이 올린 사진에는 출처를 붙이지 않습니다", () => {
        expect(findPhotoCredit("/file/uploads/202701/a.jpg")).toBeUndefined();
    });
});
