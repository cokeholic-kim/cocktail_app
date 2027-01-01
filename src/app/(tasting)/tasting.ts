export type Rating = "AGAIN" | "GOOD" | "POOR";
export type Taste = "SWEET" | "SOUR" | "BITTER" | "STRONG" | "FRESH" | "FRAGRANT";

/** 기록을 남기는 곳 */
export type TastingTarget = { target: "RECIPE"; recipeId: number } | { target: "COCKTAIL"; cocktailName: string };

/** 내가 남긴 한 잔 기록. 나에게만 보임 */
export interface Tasting {
    id: number;
    /** 공식 칵테일이면 null */
    recipeId: number | null;
    name: string;
    rating: Rating;
    tastes: Taste[];
    memo: string;
    createdAt: number;
}

/** 여러 회원의 기록을 모은 수. 기록이 모자라면 서버가 null을 줌 */
export interface TasteSummary {
    count: number;
    againCount: number;
    /** 많이 고른 맛부터 */
    tastes: { taste: Taste; count: number }[];
}

export const RATINGS: { value: Rating; label: string }[] = [
    { value: "AGAIN", label: "또 만들래요" },
    { value: "GOOD", label: "괜찮아요" },
    { value: "POOR", label: "아쉬워요" },
];

/** stem에 "고"나 "다고"를 붙여 문장을 만듦 */
export const TASTES: { value: Taste; label: string; stem: string }[] = [
    { value: "SWEET", label: "달콤해요", stem: "달콤하" },
    { value: "SOUR", label: "새콤해요", stem: "새콤하" },
    { value: "BITTER", label: "쌉쌀해요", stem: "쌉쌀하" },
    { value: "STRONG", label: "독해요", stem: "독하" },
    { value: "FRESH", label: "산뜻해요", stem: "산뜻하" },
    { value: "FRAGRANT", label: "향긋해요", stem: "향긋하" },
];

const MAX_SHOWN_TASTES = 2;

export const ratingLabel = (rating: Rating) => RATINGS.find(({ value }) => value === rating)?.label ?? "";
export const tasteLabels = (tastes: Taste[]) =>
    TASTES.filter(({ value }) => tastes.includes(value))
        .map(({ label }) => label)
        .join(", ");

export function tastingQuery({ target, ...key }: TastingTarget): string {
    return new URLSearchParams({
        target,
        ...Object.fromEntries(Object.entries(key).map(([name, value]) => [name, String(value)])),
    }).toString();
}

/** 절반이 넘게 고른 맛만 말함. 그런 맛이 없으면 null */
export function tasteSentence({ count, tastes }: TasteSummary): string | null {
    const stems = tastes
        .filter((taste) => taste.count * 2 > count)
        .slice(0, MAX_SHOWN_TASTES)
        .flatMap(({ taste }) => TASTES.find(({ value }) => value === taste)?.stem ?? []);
    return stems.length > 0 ? `만든 사람들은 ${stems.join("고 ")}다고 해요.` : null;
}
