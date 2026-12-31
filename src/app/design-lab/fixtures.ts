import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { DataViewState } from "@/app/(common)/components/dataStateNotice";

export type DesignLabState = DataViewState;
export type DemoCocktail = Cocktail & { id: string };
export type DemoIngredient = { id: string; ingredientName: string; useCount: number };

export type DemoResult<T> = {
    ok: boolean;
    data?: {
        body: T[];
    };
    error?: string | null;
};

export const designLabStateMessages: Record<DesignLabState, string> = {
    ready: "기본 데이터가 정상입니다.",
    loading: "로딩 중입니다.",
    empty: "데이터가 없습니다.",
    error: "데이터 조회 실패입니다.",
};

export const demoStateStories = ["ready", "loading", "empty", "error"] as const satisfies ReadonlyArray<DesignLabState>;

export const designLabStateLabels: Record<DesignLabState, string> = {
    ready: "기본",
    loading: "로딩",
    empty: "빈 데이터",
    error: "에러",
};

export const designLabSearchStateMessages = {
    searchResultEmpty: "검색 결과가 없습니다.",
    sourceEmpty: "샘플 데이터가 없습니다.",
};

export const designLabFallbackMessage = "샘플 데이터 조회 실패. 기본 상태로 전환합니다.";

const DEMO_IMAGE = "/assets/questionMark.png";

export const demoCocktails: DemoCocktail[] = [
    {
        id: "cocktail-gimlet",
        imagePath: DEMO_IMAGE,
        cocktailName: "김렛",
        description: null,
        proof: 25,
        glass: "COUPE",
        method: "SHAKE",
        garnish: "라임",
        status: "ADMIN_REGISTERED",
        ingredients: [
            { ingredientName: "진", volume: 60, unit: "mL", imagePath: DEMO_IMAGE },
            { ingredientName: "라임 주스", volume: 20, unit: "mL", imagePath: DEMO_IMAGE },
            { ingredientName: "설탕 시럽", volume: 15, unit: "mL", imagePath: DEMO_IMAGE },
        ],
    },
    {
        id: "cocktail-screwdriver",
        imagePath: DEMO_IMAGE,
        cocktailName: "스크루드라이버",
        description: null,
        proof: 13,
        glass: "HIGHBALL",
        method: "BUILD",
        garnish: "오렌지",
        status: "ADMIN_REGISTERED",
        ingredients: [
            { ingredientName: "보드카", volume: 50, unit: "mL", imagePath: DEMO_IMAGE },
            { ingredientName: "오렌지 주스", volume: 100, unit: "mL", imagePath: DEMO_IMAGE },
        ],
    },
];

export const demoIngredients: DemoIngredient[] = [
    { id: "ingredient-gin", ingredientName: "진", useCount: 27 },
    { id: "ingredient-lemon", ingredientName: "레몬 주스", useCount: 1 },
    { id: "ingredient-mint", ingredientName: "민트", useCount: 0 },
];

export const dataStateLabels: Record<DesignLabState, string> = {
    ready: "Ready",
    loading: "Loading",
    empty: "Empty",
    error: "Error",
};

export const demoCocktailResponse: Record<DesignLabState, DemoResult<DemoCocktail>> = {
    ready: { ok: true, data: { body: demoCocktails } },
    loading: { ok: false, error: designLabFallbackMessage },
    empty: { ok: true, data: { body: [] } },
    error: {
        ok: false,
        data: { body: demoCocktails },
        error: designLabFallbackMessage,
    },
};

export const demoIngredientResponse: Record<DesignLabState, DemoResult<DemoIngredient>> = {
    ready: { ok: true, data: { body: demoIngredients } },
    loading: { ok: false, error: designLabFallbackMessage },
    empty: { ok: true, data: { body: [] } },
    error: {
        ok: false,
        data: { body: demoIngredients },
        error: designLabFallbackMessage,
    },
};
