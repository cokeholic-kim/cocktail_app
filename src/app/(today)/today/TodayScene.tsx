import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { GlassShapes } from "@/app/(common)/components/GlassDrawing";
import { drawGlass } from "@/app/(common)/glassDrawing";
import type { BartenderFrame, Tin } from "./bartenderFrame";
import type { Place, Weather } from "./questions";
import { Background, Bar, Rabbit, RestingPaws, ShakerTin } from "./sceneArt";

const INK = "#23211F";
const SLEEVE = "#8F3B2C";
/** 마지막에 따르는 맑은 술 */
const CLEAR_LIQUOR = "#FFF8E3";
const LAYER_HEIGHT = 34;
const POURED_HEIGHT = 52;
const GLASS_BOTTOM = 430;
const ANSWER_COUNT = 4;

const DRINK_LEFT = 198;
const DRINK_TOP = 180;
const DRINK_SCALE = 1.7;
/** 잔 그림에서 받침까지의 높이 */
const DRINK_HEIGHT = 148;

const RESTING_TIN: Tin = { x: 470, y: 366, angle: 0, hasCap: true };
const SHAKE_STARS = [
    [120, 120, 20],
    [210, 70, 15],
    [480, 110, 22],
    [520, 220, 15],
    [90, 230, 14],
];
const RESULT_STARS = [
    [200, 190, 16],
    [408, 170, 20],
    [430, 262, 13],
    [186, 120, 12],
    [330, 110, 14],
];

/** 추천한 칵테일 잔의 입구 높이 */
export function drinkRimY(cocktail: Cocktail): number {
    const { bowl } = drawGlass(cocktail.glass, cocktail.ingredients);
    return DRINK_TOP + DRINK_SCALE * Number(bowl.slice(1).split("L")[0].split(" ")[1]);
}

function mixColors(colors: string[]): string {
    const channel = (start: number) =>
        Math.round(
            colors.reduce((sum, color) => sum + parseInt(color.slice(start, start + 2), 16), 0) / (colors.length || 1)
        );
    return `rgb(${channel(1)},${channel(3)},${channel(5)})`;
}

/** 답을 고를 때마다 한 층씩 차는 잔 */
function MixingGlass({ colors, pour }: { colors: string[]; pour: number }) {
    return (
        <>
            <clipPath id="today-cup">
                <path d="M242 228L358 228L350 424Q350 430 344 430H256Q250 430 250 424Z" />
            </clipPath>
            <path d="M242 228L358 228L350 424Q350 430 344 430H256Q250 430 250 424Z" fill="#FFF" opacity=".5" />
            <g clipPath="url(#today-cup)">
                {colors.map((color, index) => (
                    <rect
                        key={index}
                        x="230"
                        width="140"
                        y={GLASS_BOTTOM - (index + 1) * LAYER_HEIGHT}
                        height={LAYER_HEIGHT + 1}
                        fill={color}
                        className="origin-bottom animate-rise [transform-box:fill-box]"
                    />
                ))}
                <rect
                    x="230"
                    width="140"
                    y={GLASS_BOTTOM - ANSWER_COUNT * LAYER_HEIGHT - POURED_HEIGHT * pour}
                    height={POURED_HEIGHT * pour}
                    fill={CLEAR_LIQUOR}
                />
            </g>
            <path d="M254 240L261 410" stroke="#FFF" strokeWidth="7" strokeLinecap="round" opacity=".6" />
            <path
                d="M240 220L250 424Q250 431 257 431H343Q350 431 350 424L360 220"
                fill="none"
                stroke={INK}
                strokeWidth="5"
                strokeLinejoin="round"
                strokeLinecap="round"
            />
        </>
    );
}

function ServedDrink({ cocktail, level }: { cocktail: Cocktail; level: number }) {
    const { layers, bowl } = drawGlass(cocktail.glass, cocktail.ingredients);
    return (
        <g transform={`translate(${DRINK_LEFT} ${DRINK_TOP}) scale(${DRINK_SCALE})`} style={{ color: INK }}>
            <path d={bowl} fill="#FFF" opacity=".55" />
            {level < 1 ? (
                <>
                    <clipPath id="today-level">
                        <rect y={DRINK_HEIGHT * (1 - level)} width="120" height="160" />
                    </clipPath>
                    <g clipPath="url(#today-level)">
                        {layers.map((layer, index) => (
                            <path key={index} d={layer.path} fill={layer.color} />
                        ))}
                    </g>
                    <GlassShapes cocktail={{ ...cocktail, ingredients: [] }} strokeWidth={2.4} />
                </>
            ) : (
                <GlassShapes cocktail={cocktail} strokeWidth={2.4} />
            )}
        </g>
    );
}

/** 어깨에서 셰이커를 쥔 손까지 팔을 이음 */
function Arms({ rabbitX, tin }: { rabbitX: number; tin: Tin }) {
    const radian = (tin.angle * Math.PI) / 180;
    const grip = (x: number, y: number) => [
        tin.x + x * Math.cos(radian) - y * Math.sin(radian),
        tin.y + x * Math.sin(radian) + y * Math.cos(radian),
    ];
    const arms = [
        { shoulder: 100 + rabbitX, hand: grip(-20, 40), bend: -34 },
        { shoulder: 208 + rabbitX, hand: grip(20, -22), bend: 34 },
    ];
    return (
        <>
            {arms.map(({ shoulder, hand: [x, y], bend }) => (
                <path
                    key={bend}
                    d={`M${shoulder} 388Q${(shoulder + x) / 2 + bend} ${(388 + y) / 2 + 30} ${x} ${y}`}
                    fill="none"
                    stroke={SLEEVE}
                    strokeWidth="36"
                    strokeLinecap="round"
                />
            ))}
            <PlacedTin tin={tin} />
            {arms.map(({ hand: [x, y], bend }) => (
                <circle key={bend} cx={x} cy={y} r="18" fill="#FFFAF0" stroke="#EADFCA" strokeWidth="2" />
            ))}
        </>
    );
}

const PlacedTin = ({ tin }: { tin: Tin }) => (
    <g transform={`translate(${tin.x} ${tin.y}) rotate(${tin.angle})`}>
        <ShakerTin hasCap={tin.hasCap} />
    </g>
);

function Stars({ stars, color }: { stars: number[][]; color: string }) {
    return (
        <g data-share="skip" fill={color} stroke={INK} strokeWidth="3">
            {stars.map(([x, y, size], index) => {
                const near = size * 0.15;
                return (
                    <path
                        key={index}
                        className="origin-center animate-sparkle [transform-box:fill-box]"
                        style={{ animationDelay: `${index * 0.09}s` }}
                        d={`M${x} ${y - size}Q${x + near} ${y - near} ${x + size} ${y}Q${x + near} ${y + near} ${x} ${y + size}Q${x - near} ${y + near} ${x - size} ${y}Q${x - near} ${y - near} ${x} ${y - size}Z`}
                    />
                );
            })}
        </g>
    );
}

interface TodaySceneProps {
    weather?: Weather;
    place?: Place;
    /** 고른 답의 색 */
    colors?: string[];
    /** 따른 양(0~1) */
    pour?: number;
    /** 위에서 잔으로 떨어지는 술의 색 */
    streamColor?: string | null;
    /** 셰이커를 흔드는 중이면 그 장면 */
    frame?: BartenderFrame | null;
    /** 추천한 칵테일 */
    cocktail?: Cocktail;
}

/** 달토끼 주모가 있는 주막. 질문, 흔들기, 결과가 이어지는 한 장면 */
export default function TodayScene({
    weather,
    place,
    colors = [],
    pour = 0,
    streamColor = null,
    frame = null,
    cocktail,
}: TodaySceneProps) {
    const isResult = !frame && cocktail !== undefined;
    const rimY = cocktail ? drinkRimY(cocktail) : 0;
    const drink = frame ? frame.drink : isResult ? { level: 1, opacity: 1, isPouring: false } : null;
    const level = drink?.level ?? 0;

    return (
        <svg
            viewBox="0 0 600 520"
            preserveAspectRatio="xMidYMax slice"
            aria-hidden="true"
            className="absolute inset-0 h-full w-full"
        >
            <Background weather={weather} place={place} />
            {/* key를 바꿔 술을 따를 때마다 토끼가 다시 뜀 */}
            <g key={frame ? "shake" : colors.length} className={frame ? "" : "animate-hop"}>
                <g transform={`translate(${frame?.rabbitX ?? 0} 0)`}>
                    <Rabbit isJoyful={frame !== null || isResult} isShaking={frame?.isShaking} />
                </g>
            </g>
            <Bar />
            {!frame && <RestingPaws />}
            {!isResult && (!frame || frame.mixing) && (
                <g transform={frame?.mixing?.transform} opacity={frame?.mixing?.opacity}>
                    <MixingGlass colors={colors} pour={pour} />
                </g>
            )}
            {cocktail && drink && (
                <g
                    opacity={drink.opacity}
                    className={isResult ? "origin-bottom animate-pop [transform-box:fill-box]" : undefined}
                >
                    <ServedDrink cocktail={cocktail} level={level} />
                </g>
            )}
            {streamColor && <path d="M300-10V424" stroke={streamColor} strokeWidth="13" strokeLinecap="round" />}
            {(frame?.mixing?.isPouring || drink?.isPouring) && (
                <path
                    d={
                        drink?.isPouring
                            ? `M288 ${rimY - 34}Q300 ${rimY - 30} 300 ${426 + (rimY + 22 - 426) * level}`
                            : "M220 268Q206 272 206 330"
                    }
                    fill="none"
                    stroke={
                        drink?.isPouring && cocktail
                            ? drawGlass(cocktail.glass, cocktail.ingredients).layers.at(-1)?.color
                            : mixColors(colors)
                    }
                    strokeWidth="9"
                    strokeLinecap="round"
                />
            )}
            {frame && <Arms rabbitX={frame.rabbitX} tin={frame.tin} />}
            {isResult && <PlacedTin tin={RESTING_TIN} />}
            {frame?.hasStars && <Stars stars={SHAKE_STARS} color="#EFBF55" />}
            {isResult && <Stars stars={RESULT_STARS} color="#FFF8E3" />}
        </svg>
    );
}
