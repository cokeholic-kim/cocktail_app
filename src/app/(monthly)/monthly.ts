import type { Drink } from "@/app/(drinks)/drink";

export interface MonthlyPick {
    /** 2027-01 */
    month: string;
    /** 고른 까닭 */
    reason: string;
    /** 함께 이야기할 질문 */
    question: string;
    /** 이 술에 내 노트가 있는지 */
    isJoined: boolean;
    drink: Drink;
}

export interface Monthly {
    /** 한국 시간으로 지금 달. 이번 달 술을 정하지 않아 지난 술이 이어지면 current의 달과 다름 */
    month: string;
    current: MonthlyPick | null;
    next: MonthlyPick | null;
    /** 최근 달부터 */
    past: MonthlyPick[];
}

export const MONTHLY_PATH = "/monthly";
export const MONTHLY_API = "/monthly/get";

/** 2027-01 -> 1월 */
export const monthLabel = (month: string) => `${Number(month.slice(5))}월`;
/** 2027-01 -> 2027년 1월 */
export const fullMonthLabel = (month: string) => `${month.slice(0, 4)}년 ${monthLabel(month)}`;

/** 오늘이 든 달부터 이어지는 달. 한국 시간 기준 */
export function listMonths(now: Date, count: number): string[] {
    const korea = new Date(now.getTime() + 9 * 60 * 60 * 1000);
    return Array.from({ length: count }, (_, index) =>
        new Date(Date.UTC(korea.getUTCFullYear(), korea.getUTCMonth() + index, 1)).toISOString().slice(0, 7),
    );
}
