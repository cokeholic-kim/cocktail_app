import { describe, expect, it } from "vitest";
import { fullMonthLabel, listMonths, monthLabel } from "../../src/app/(monthly)/monthly";

describe("이달의 우리 술", () => {
    it("달을 읽는 말로 바꿉니다", () => {
        expect(monthLabel("2027-01")).toBe("1월");
        expect(fullMonthLabel("2027-12")).toBe("2027년 12월");
    });

    it("한국 시간으로 이번 달부터 해를 넘겨 이어집니다", () => {
        // 세계 표준시로는 아직 10월 31일이지만 한국은 11월 1일
        expect(listMonths(new Date("2027-10-31T15:00:00Z"), 3)).toEqual(["2027-11", "2027-12", "2028-01"]);
        expect(listMonths(new Date("2027-10-31T14:59:59Z"), 1)).toEqual(["2027-10"]);
    });
});
