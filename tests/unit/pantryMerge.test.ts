import { describe, expect, it } from "vitest";
import { mergePantry } from "@/app/(common)/pantryMerge";

describe("mergePantry", () => {
    const base = { local: ["진", "라임"], saved: ["라임", "럼"], isLinked: false, isChanged: false };

    it("처음 로그인하면 브라우저와 계정의 재료를 겹치지 않게 합친다", () => {
        expect(mergePantry(base)).toEqual(["라임", "럼", "진"]);
    });

    it("그 뒤에는 다른 기기에서 뺀 재료가 되살아나지 않게 계정을 따른다", () => {
        expect(mergePantry({ ...base, isLinked: true })).toEqual(["라임", "럼"]);
    });

    it("계정 정보를 받기 전에 바꾼 재료는 잃지 않는다", () => {
        expect(mergePantry({ ...base, isLinked: true, isChanged: true })).toEqual(["진", "라임"]);
    });
});
