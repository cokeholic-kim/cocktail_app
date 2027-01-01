import type { Cocktail, Ingredient } from "@/app/(cocktails)/typeinterface";

export interface RecipeIngredient extends Ingredient {
    /** 직접 적은 재료의 도수 */
    proof: number | null;
    /** 재료 화면이 있는 재료인지 */
    isRegistered: boolean;
}

/** 회원 레시피. 잔 그림을 함께 쓰도록 칵테일과 같은 필드를 가짐 */
export interface Recipe extends Omit<Cocktail, "status" | "ingredients"> {
    id: number;
    nickName: string;
    ingredients: RecipeIngredient[];
    /** 바꿔 만들기의 원래 레시피. recipeId가 없으면 공식 칵테일 */
    base: { recipeId: number | null; cocktailName: string; nickName: string | null } | null;
    hasLiquor: boolean;
    likeCount: number;
    favoriteCount: number;
    madeCount: number;
    commentCount: number;
    isPublic: boolean;
    isHidden: boolean;
    isMine: boolean;
    isLiked: boolean;
    isFavorite: boolean;
    createdAt: number;
}

export interface RecipePage {
    recipes: Recipe[];
    hasMore: boolean;
}

export const recipeDetailPath = (id: number) => `/recipes/detail?id=${id}`;
export const recipeEditPath = (id: number) => `/recipes/edit?id=${id}`;
/** 공식 칵테일을 바꿔 만드는 화면. 전통주로 바꾼 레시피를 보고 있었으면 그대로 이어서 고침 */
export const remixCocktailPath = (name: string, liquorName?: string) =>
    `/recipes/edit?cocktail=${encodeURIComponent(name)}${liquorName ? `&swap=${encodeURIComponent(liquorName)}` : ""}`;
export const remixRecipePath = (id: number) => `/recipes/edit?recipe=${id}`;

const MESSAGES: Record<number, string> = {
    401: "로그인이 풀렸어요. 다시 로그인해 주세요.",
    801: "레시피를 찾지 못했어요. 지워졌거나 가려졌을 수 있어요.",
    802: "적은 내용을 다시 확인해 주세요.",
    803: "짧은 시간에 너무 많이 올렸어요. 잠시 뒤 다시 시도해 주세요.",
    811: "이미 지워진 글이에요.",
    812: "적은 내용을 다시 확인해 주세요.",
    821: "이 술을 찾지 못했어요. 지워졌거나 가려졌을 수 있어요.",
    822: "적은 내용을 다시 확인해 주세요.",
    823: "같은 이름의 술이 이미 있어요. 그 술에 노트를 남겨 주세요.",
    824: "다른 회원의 노트나 댓글이 있어 지울 수 없어요.",
    825: "이미 지워진 노트예요.",
    826: "별점과 적은 내용을 다시 확인해 주세요.",
};

/** 서버의 오류 번호를 안내 문구로 바꿈 */
export const communityErrorMessage = (code: number) =>
    MESSAGES[code] ?? "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
