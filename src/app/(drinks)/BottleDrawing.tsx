import type { DrinkKind } from "./drink";

interface Bottle {
    /** 병의 바깥선 */
    body: string;
    /** 병 속의 술. 속이 보이지 않는 병이면 병의 색 */
    color: string;
    /** 술이 차 있는 높이(y). 없으면 병 전체를 칠함 */
    level?: number;
    cap: { x: number; y: number; width: number; height: number; color: string };
    label: { x: number; y: number; width: number; height: number };
}

const TALL = "M50 30 V56 C50 66 36 70 36 84 V172 Q36 178 42 178 H78 Q84 178 84 172 V84 C84 70 70 66 70 56 V30 Z";

const SQUARE: Bottle = {
    body: "M50 34 V58 C50 64 30 64 30 76 V172 Q30 178 36 178 H84 Q90 178 90 172 V76 C90 64 70 64 70 58 V34 Z",
    color: "#C9803A",
    level: 72,
    cap: { x: 47, y: 18, width: 26, height: 18, color: "#23211F" },
    label: { x: 30, y: 102, width: 60, height: 48 },
};

const BOTTLES: Record<DrinkKind, Bottle> = {
    // 목이 좁고 몸이 둥근 술병
    KOREAN: {
        body: "M52 30 V60 C52 78 26 88 26 126 C26 158 38 178 46 178 H74 C82 178 94 158 94 126 C94 88 68 78 68 60 V30 Z",
        color: "#FBFAF4",
        cap: { x: 49, y: 17, width: 22, height: 14, color: "#8F3B2C" },
        label: { x: 42, y: 102, width: 36, height: 48 },
    },
    WHISKY: SQUARE,
    WINE: {
        body: "M52 30 V70 C52 82 36 84 36 100 V172 Q36 178 42 178 H78 Q84 178 84 172 V100 C84 84 68 82 68 70 V30 Z",
        color: "#6F2637",
        cap: { x: 50, y: 14, width: 20, height: 30, color: "#23211F" },
        label: { x: 36, y: 112, width: 48, height: 42 },
    },
    BEER: {
        body: "M52 40 V72 C52 86 38 88 38 104 V172 Q38 178 44 178 H76 Q82 178 82 172 V104 C82 88 68 86 68 72 V40 Z",
        color: "#A85F22",
        cap: { x: 48, y: 30, width: 24, height: 10, color: "#EFBF55" },
        label: { x: 38, y: 114, width: 44, height: 36 },
    },
    SOJU: {
        body: TALL,
        color: "#8FBF9F",
        level: 60,
        cap: { x: 48, y: 16, width: 24, height: 16, color: "#2C574A" },
        label: { x: 36, y: 102, width: 48, height: 46 },
    },
    BRANDY: {
        body: "M52 30 V58 C52 72 22 80 22 118 C22 156 34 178 44 178 H76 C86 178 98 156 98 118 C98 80 68 72 68 58 V30 Z",
        color: "#A9521F",
        level: 74,
        cap: { x: 48, y: 14, width: 24, height: 18, color: "#EFBF55" },
        label: { x: 38, y: 106, width: 44, height: 36 },
    },
    SPIRIT: {
        ...SQUARE,
        color: "#DCEBE6",
        cap: { ...SQUARE.cap, color: "#B4B2A6" },
    },
    LIQUEUR: {
        body: "M53 30 V82 C53 96 32 96 32 112 V172 Q32 178 38 178 H82 Q88 178 88 172 V112 C88 96 67 96 67 82 V30 Z",
        color: "#DB6B3C",
        level: 92,
        cap: { x: 50, y: 16, width: 20, height: 16, color: "#23211F" },
        label: { x: 32, y: 124, width: 56, height: 32 },
    },
    SAKE: {
        body: TALL,
        color: "#4E8471",
        cap: { x: 48, y: 18, width: 24, height: 14, color: "#FFFFFF" },
        label: { x: 46, y: 94, width: 28, height: 66 },
    },
    ETC: {
        body: TALL,
        color: "#EAD9A8",
        level: 62,
        cap: { x: 48, y: 16, width: 24, height: 16, color: "#8F3B2C" },
        label: { x: 36, y: 102, width: 48, height: 46 },
    },
};

// 우리 술은 백자, 청자, 옹기를 번갈아 씀
const PORCELAIN_COLORS = ["#FBFAF4", "#A9C9B4", "#8A5638"];
// 같은 종류가 나란히 있어도 구별되도록 술마다 상표 색을 다르게 함
const LABEL_COLORS = ["#8F3B2C", "#2C574A", "#EFBF55", "#23211F", "#A9CDB8"];

/** 사진이 없는 술 대신 보여 줄 종류별 병 그림. 이름이 늘 옆에 있으므로 화면 읽기에서는 건너뜀 */
export default function BottleDrawing({ kind, id, className = "" }: { kind: DrinkKind; id: number; className?: string }) {
    const { body, color, level, cap, label } = BOTTLES[kind] ?? BOTTLES.ETC;
    const fill = kind === "KOREAN" ? PORCELAIN_COLORS[id % PORCELAIN_COLORS.length] : color;
    const middle = label.y + label.height / 2;
    // 그림마다 다른 이름이어야 같은 화면의 다른 병이 잘리지 않음
    const clipId = `bottle-${kind}-${id}`;

    return (
        <svg viewBox="16 10 88 172" aria-hidden="true" className={`block shrink-0 ${className}`}>
            <clipPath id={clipId}>
                <path d={body} />
            </clipPath>
            <path d={body} fill={level === undefined ? fill : "#FFFFFF"} />
            {level !== undefined && <rect x="16" y={level} width="88" height="120" fill={fill} clipPath={`url(#${clipId})`} />}
            <g clipPath={`url(#${clipId})`}>
                <rect x={label.x} y={label.y} width={label.width} height={label.height} fill="#FFFFFF" stroke="currentColor" strokeWidth="2" />
                <rect x={label.x} y={middle - 7} width={label.width} height="14" fill={LABEL_COLORS[id % LABEL_COLORS.length]} />
            </g>
            <g fill="none" stroke="currentColor" strokeWidth="2.6" strokeLinejoin="round">
                <path d={body} />
                <rect x={cap.x} y={cap.y} width={cap.width} height={cap.height} rx="2" fill={cap.color} />
            </g>
        </svg>
    );
}
