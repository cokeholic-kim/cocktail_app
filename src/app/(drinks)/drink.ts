import { encodeRouteSegment } from "@/app/(common)/securityValidation";

export const DRINK_KINDS = {
    KOREAN: "우리 술",
    WHISKY: "위스키",
    WINE: "와인",
    BEER: "맥주",
    SOJU: "소주",
    BRANDY: "브랜디",
    SPIRIT: "진, 보드카, 럼, 데킬라",
    LIQUEUR: "리큐르",
    SAKE: "사케",
    ETC: "그 밖의 술",
} as const;

export const FLAVORS = {
    SWEET: "달콤함",
    SOUR: "새콤함",
    BITTER: "쌉쌀함",
    FRUIT: "과일",
    CITRUS: "감귤",
    FLOWER: "꽃",
    HONEY: "꿀",
    VANILLA: "바닐라",
    NUT: "견과",
    CACAO: "초콜릿",
    SPICE: "향신료",
    SMOKE: "연기",
    OAK: "나무",
    GRAIN: "곡물",
    HERB: "허브",
} as const;

export const WAYS = {
    NEAT: "그대로",
    ROCKS: "얼음 넣어",
    WATER: "물 타서",
    HIGHBALL: "하이볼로",
    CHILLED: "차게",
    WARM: "따뜻하게",
} as const;

/** 별점마다 붙이는 말. 첫 번째가 1점 */
export const RATING_LABELS = ["입에 안 맞아요", "아쉬워요", "괜찮아요", "맛있어요", "꼭 다시 마실래요"] as const;

export type DrinkKind = keyof typeof DRINK_KINDS;
export type Flavor = keyof typeof FLAVORS;
export type DrinkingWay = keyof typeof WAYS;

export interface Drink {
    id: number;
    name: string;
    kind: DrinkKind;
    /** 나라나 지역. 적지 않았으면 빈 문자열 */
    origin: string;
    proof: number | null;
    description: string;
    /** 올린 회원. 처음부터 있던 술이거나 탈퇴했으면 null */
    nickName: string | null;
    /** 이야기 화면이 있는 우리 술의 이름 */
    liquorName: string | null;
    imagePath: string | null;
    noteCount: number;
    /** 별점 평균. 노트가 없으면 null */
    rating: number | null;
    isMine: boolean;
    isHidden: boolean;
}

export interface DrinkPage {
    drinks: Drink[];
    hasMore: boolean;
}

export interface Note {
    id: number;
    drinkId: number;
    drinkName: string;
    drinkKind: DrinkKind;
    nickName: string;
    rating: number;
    flavors: Flavor[];
    way: DrinkingWay | null;
    content: string;
    likeCount: number;
    commentCount: number;
    isMine: boolean;
    isLiked: boolean;
    isHidden: boolean;
    createdAt: number;
}

export interface NotePage {
    notes: Note[];
    hasMore: boolean;
}

export interface DrinkDetail {
    drink: Drink;
    /** 노트에서 많이 고른 향과 맛. 많은 것부터 */
    flavors: { flavor: Flavor; count: number }[];
    myNote: Note | null;
}

/** noteId가 있으면 그 노트를 맨 위에 펼쳐 둔 화면 */
export const drinkDetailPath = (id: number, noteId?: number | null) =>
    `/drinks/detail?id=${id}${noteId ? `&note=${noteId}` : ""}`;
export const drinkEditPath = (id: number) => `/drinks/edit?id=${id}`;
/** 찾던 이름을 채운 채로 여는 술 올리기 화면 */
export const newDrinkPath = (name = "") => (name ? `/drinks/edit?name=${encodeRouteSegment(name)}` : "/drinks/edit");

/** 종류, 나라나 지역, 도수를 아는 것만 이어서 씀 */
export const drinkFacts = ({ kind, origin, proof }: Pick<Drink, "kind" | "origin" | "proof">) =>
    [DRINK_KINDS[kind] ?? kind, origin, proof === null ? "" : `${proof}도`].filter(Boolean).join(", ");
