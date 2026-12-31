import type { Ingredient } from "@/app/(cocktails)/typeinterface";
import { ingredientColor } from "./ingredientColor";

// 칵테일 사진 대신 쓰는 잔 그림. 폭 120, 높이 156 좌표에서 가운데(x=60)를 기준으로 좌우 대칭
// 층은 실제로 나뉘는 모습이 아니라 재료 비율을 나타냄

type Point = [y: number, halfWidth: number];

interface GlassShape {
    outline: Point[];
    liquidTop: number;
    hasStem: boolean;
}

export interface GlassLayer {
    path: string;
    color: string;
    middle: number;
    right: number;
    ingredient: Ingredient;
}

const CENTER = 60;
const STEP = 0.5;
const WALL_GAP = 1.5;

const stemmed = (liquidTop: number, outline: Point[]): GlassShape => ({ outline, liquidTop, hasStem: true });
const tumbler = (liquidTop: number, outline: Point[]): GlassShape => ({ outline, liquidTop, hasStem: false });

const SHAPES: Record<string, GlassShape> = {
    SHOT: tumbler(98, [[86, 20], [144, 15]]),
    HIGHBALL: tumbler(30, [[16, 26], [144, 22]]),
    OLDFASHIONED: tumbler(70, [[56, 37], [144, 32]]),
    COLLINS: tumbler(22, [[8, 22], [144, 20]]),
    PILSNER: tumbler(24, [[10, 27], [60, 24], [110, 17], [144, 15]]),
    MARTINI: stemmed(37, [[30, 48], [88, 2]]),
    MAGARITA: stemmed(40, [[34, 46], [44, 45], [52, 38], [58, 26], [66, 21], [78, 16], [86, 8], [90, 2]]),
    COUPE: stemmed(47, [[42, 46], [52, 45], [62, 40], [72, 30], [80, 17], [85, 5], [87, 2]]),
    CHAMPAGNEFLUTE: stemmed(26, [[14, 15], [40, 17], [70, 16], [90, 11], [102, 4], [105, 2]]),
    SOUR: stemmed(40, [[28, 24], [60, 23], [78, 17], [90, 7], [94, 2]]),
    WHITEWINE: stemmed(38, [[14, 24], [36, 28], [56, 27], [74, 18], [84, 6], [86, 2]]),
    REDWINE: stemmed(42, [[8, 28], [30, 36], [52, 37], [72, 27], [84, 10], [87, 2]]),
    IRISHCOFFEE: stemmed(34, [[20, 25], [70, 27], [96, 22], [108, 10], [112, 4]]),
};
const SHAPE_ALIASES: Record<string, string> = {
    BRANDYSNIFTER: "REDWINE",
    PARFAIT: "IRISHCOFFEE",
    SHERRY: "SOUR",
    CORDIAL: "SOUR",
    POUSSE: "SOUR",
};

const ML_PER_UNIT: Record<string, number> = { mL: 1, OZ: 30, ts: 5, TS: 15, DASH: 1, 샷: 30 };
// "탄산수 적당량"처럼 숫자 없이 잔을 채우는 재료의 그림용 용량
const TOP_UP_ML = 60;

/** 재료 하나의 양(mL). 개, 장처럼 액체가 아니면 0 */
export function liquidMl({ volume, unit }: Pick<Ingredient, "volume" | "unit">): number {
    if (volume === null) {
        return unit === "적당량" ? TOP_UP_ML : 0;
    }
    return volume * (ML_PER_UNIT[unit] ?? 0);
}

function halfWidthAt(outline: Point[], y: number): number {
    for (let i = 1; i < outline.length; i++) {
        const [y0, w0] = outline[i - 1];
        const [y1, w1] = outline[i];
        if (y <= y1) {
            return w0 + ((w1 - w0) * (y - y0)) / (y1 - y0);
        }
    }
    return outline[outline.length - 1][1];
}

function slicePath(outline: Point[], top: number, bottom: number, inset: number): string {
    const ys = [top, ...outline.map(([y]) => y).filter((y) => y > top && y < bottom), bottom];
    const point = (y: number, side: 1 | -1) =>
        `${(CENTER + side * (halfWidthAt(outline, y) - inset)).toFixed(1)} ${y.toFixed(1)}`;
    const left = ys.map((y) => point(y, -1));
    const right = ys.map((y) => point(y, 1)).reverse();
    return `M${[...left, ...right].join("L")}Z`;
}

function garnishColor(garnish: string | null): string | null {
    if (!garnish) return null;
    if (garnish.includes("라임")) return "#9DBB3C";
    if (garnish.includes("오렌지")) return "#F39A35";
    if (garnish.includes("레몬")) return "#F2DC62";
    return null;
}

/** 잔 모양과 재료 용량으로 그림을 계산함. 첫 재료가 맨 아래층 */
export function drawGlass(glass: string, ingredients: Ingredient[], garnish: string | null = null) {
    const { outline, liquidTop, hasStem } = SHAPES[SHAPE_ALIASES[glass] ?? glass] ?? SHAPES.HIGHBALL;
    const [rimY, rimHalfWidth] = outline[0];
    const bottom = outline[outline.length - 1][0];
    const liquidBottom = bottom - (hasStem ? 1 : 3);

    let area = 0;
    for (let y = liquidTop; y < liquidBottom; y += STEP) {
        area += halfWidthAt(outline, y);
    }

    const liquids = ingredients.filter((ingredient) => liquidMl(ingredient) > 0);
    const total = liquids.reduce((sum, ingredient) => sum + liquidMl(ingredient), 0);

    let y = liquidBottom;
    const layers = liquids.map((ingredient, index): GlassLayer => {
        const layerBottom = y;
        if (index === liquids.length - 1) {
            y = liquidTop;
        } else {
            let rest = (area * liquidMl(ingredient)) / total;
            while (rest > 0 && y > liquidTop) {
                y -= STEP;
                rest -= halfWidthAt(outline, y);
            }
        }
        const middle = (y + layerBottom) / 2;
        return {
            path: slicePath(outline, y, layerBottom, WALL_GAP),
            color: ingredientColor(ingredient.ingredientName),
            middle,
            right: CENTER + halfWidthAt(outline, middle),
            ingredient,
        };
    });

    const color = garnishColor(garnish);
    return {
        layers,
        bowl: slicePath(outline, rimY, bottom + (hasStem ? 0 : 6), 0),
        stem: hasStem ? `M${CENTER} ${bottom}V146M38 148H82` : null,
        garnish: color ? { x: rimHalfWidth - 3, y: rimY + 3, color } : null,
    };
}
