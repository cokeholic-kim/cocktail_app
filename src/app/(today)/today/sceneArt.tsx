import type { ReactNode } from "react";
import type { Place, Weather } from "./questions";

// 달토끼 주막의 그림 조각. 공유 그림으로도 저장하므로 색은 클래스가 아니라 속성으로 적음

const INK = "#23211F";

const SKIES: Record<Weather | "night", [top: string, bottom: string]> = {
    night: ["#1B3A31", "#5D8C79"],
    sunny: ["#DB6B3C", "#F5C877"],
    cloudy: ["#577F72", "#C3D5C9"],
    rainy: ["#1F3B33", "#3F6B5C"],
    stormy: ["#3B1A1C", "#8F3B2C"],
};

const RAIN = [
    [110, 150],
    [160, 190],
    [215, 145],
    [90, 230],
    [470, 150],
    [420, 190],
    [520, 200],
    [380, 140],
    [490, 260],
    [60, 180],
    [550, 140],
]
    .map(([x, y]) => `M${x} ${y}l-9 26`)
    .join("");
const WINDOWS = [
    [408, 318],
    [426, 318],
    [408, 346],
    [460, 290],
    [478, 290],
    [460, 318],
    [512, 338],
    [556, 304],
    [578, 304],
    [556, 334],
    [578, 362],
    [426, 376],
    [478, 350],
]
    .map(([x, y]) => `M${x} ${y}h10v14h-10z`)
    .join("");
const PINES = [
    [420, 1],
    [486, 1.35],
    [556, 1.1],
    [36, 1.2],
];
const LANTERNS = [
    [96, 76],
    [212, 82],
    [330, 46],
    [440, 40],
    [530, 40],
];
const PATTERN_COUNT = 10;

function Pines() {
    return PINES.map(([x, scale]) => (
        <g key={x} transform={`translate(${x} 440) scale(${scale})`}>
            <path d="M-5 0V-40H5V0Z" fill="#5A3826" />
            <path d="M0-130L34-76H20L42-38H-42L-20-76H-34Z" fill="#1F4338" />
            <path d="M0-130L34-76H20L42-38H10Z" fill="#17352C" />
        </g>
    ));
}

function Lanterns() {
    return LANTERNS.map(([x, y]) => (
        <g key={x} transform={`translate(${x} ${y})`}>
            <path d="M0-8V4" stroke={INK} strokeWidth="3" />
            <path d="M-15 4H15V26H-15Z" fill="#CC4A35" />
            <path d="M-15 26H15V46H-15Z" fill="#4E8471" />
            <path d="M-10 52h20" stroke="#EFBF55" strokeWidth="5" />
        </g>
    ));
}

const WEATHER_ART: Record<Weather, ReactNode> = {
    sunny: (
        <g stroke="#FFF3CF" strokeWidth="7" strokeLinecap="round">
            <path d="M300 62V34M394 87L408 62M206 87L192 62M463 156L487 142M137 156L113 142M488 250H516M112 250H84" />
        </g>
    ),
    cloudy: (
        <g fill="#FFF">
            <path d="M60 170a30 30 0 0 1 32-29a42 42 0 0 1 78-4a30 30 0 0 1 34 33z" />
            <path d="M404 124a26 26 0 0 1 28-25a37 37 0 0 1 69-3a27 27 0 0 1 30 28z" />
            <path d="M380 226a20 20 0 0 1 22-19a29 29 0 0 1 54-2a21 21 0 0 1 23 21z" fill="#E4ECE5" />
        </g>
    ),
    rainy: (
        <g>
            <g fill="#93B3A7">
                <path d="M90 122a34 34 0 0 1 38-33a50 50 0 0 1 92-4a36 36 0 0 1 40 37z" />
                <path d="M350 112a34 34 0 0 1 38-33a50 50 0 0 1 92-4a36 36 0 0 1 40 37z" />
            </g>
            <path d={RAIN} stroke="#DDE9E2" strokeWidth="5" strokeLinecap="round" />
        </g>
    ),
    stormy: (
        <g>
            <g fill="#5D2A2A">
                <path d="M76 124a34 34 0 0 1 38-33a50 50 0 0 1 92-4a36 36 0 0 1 40 37z" />
                <path d="M352 112a34 34 0 0 1 38-33a50 50 0 0 1 92-4a36 36 0 0 1 40 37z" />
            </g>
            <path d="M446 112L412 186H438L420 252L484 164H454L474 112Z" fill="#EFBF55" />
            <path d="M128 126L108 170H126L114 212L156 156H136L148 126Z" fill="#EFBF55" />
        </g>
    ),
};

const PLACE_ART: Record<Place, ReactNode> = {
    hanok: (
        <g>
            <path d="M404 338Q440 332 462 296H566Q588 330 626 336L622 350H410Z" fill="#23211F" />
            <path d="M462 296H566" stroke="#577F72" strokeWidth="8" />
            <path d="M430 350H610V440H430Z" fill="#F0E3C4" />
            <path d="M430 350V440M488 350V440M546 350V440M600 350V440M430 352H610" stroke="#8F3B2C" strokeWidth="9" />
            <path
                d="M500 362h36v60h-36zM518 362v60M500 382h36M500 402h36"
                fill="#FFF8E3"
                stroke="#7A4B32"
                strokeWidth="3"
            />
        </g>
    ),
    sea: (
        <g>
            <path d="M0 352H600V520H0Z" fill="#5F9C88" />
            <path d="M0 352H600" stroke="#DDE9E2" strokeWidth="4" />
            <path
                d="M0 384q20-16 40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0t40 0"
                fill="none"
                stroke="#DDE9E2"
                strokeWidth="5"
            />
            <path
                d="M0 412q25-16 50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0t50 0"
                fill="none"
                stroke="#A9CDB8"
                strokeWidth="5"
            />
            <path d="M462 358H548L534 380H478Z" fill="#7A4B32" />
            <path d="M503 356V278Q546 306 540 348Z" fill="#FFF" />
            <path d="M497 356V292Q470 320 468 348Z" fill="#EFBF55" />
        </g>
    ),
    forest: <Pines />,
    alley: (
        <g>
            <path d="M396 440V300H446V270H500V318H540V284H604V440Z" fill="#23211F" />
            <path d={WINDOWS} fill="#EFBF55" />
            <path d="M-10 30Q150 120 300 60T610 30" fill="none" stroke="#23211F" strokeWidth="4" />
            <Lanterns />
        </g>
    ),
};

/** 고르지 않은 그림도 그려 두고 투명하게 해서 부드럽게 바뀌게 함 */
function Fade({ isShown, children }: { isShown: boolean; children: ReactNode }) {
    return (
        <g className="transition-opacity duration-700" style={{ opacity: isShown ? 1 : 0 }}>
            {children}
        </g>
    );
}

export function Background({ weather, place }: { weather?: Weather; place?: Place }) {
    const sky = weather ?? "night";
    return (
        <>
            {Object.entries(SKIES).map(([name, [top, bottom]]) => (
                <Fade key={name} isShown={name === "night" || name === sky}>
                    <linearGradient id={`today-sky-${name}`} x2="0" y2="1">
                        <stop stopColor={top} />
                        <stop offset="1" stopColor={bottom} />
                    </linearGradient>
                    <rect width="600" height="520" fill={`url(#today-sky-${name})`} />
                </Fade>
            ))}
            <clipPath id="today-moonc">
                <circle cx="300" cy="250" r="168" />
            </clipPath>
            <circle cx="300" cy="250" r="190" fill="#F7E2A8" opacity=".18" />
            <circle cx="300" cy="250" r="168" fill="#F9E6B2" />
            <g clipPath="url(#today-moonc)" fill="#EFD28C">
                <circle cx="205" cy="180" r="30" />
                <circle cx="395" cy="160" r="20" />
                <circle cx="410" cy="300" r="38" />
                <path
                    d="M300 60A190 190 0 0 1 300 440A230 230 0 0 0 300 60"
                    opacity=".45"
                    transform="translate(70 0)"
                />
            </g>

            {Object.entries(WEATHER_ART).map(([name, art]) => (
                <Fade key={name} isShown={name === weather}>
                    {art}
                </Fade>
            ))}
            <path d="M0 372Q90 296 190 356T380 342T600 350V520H0Z" fill="#4E8471" />
            <path d="M0 404Q130 340 260 396T600 384V520H0Z" fill="#2C574A" />
            {Object.entries(PLACE_ART).map(([name, art]) => (
                <Fade key={name} isShown={name === place}>
                    {art}
                </Fade>
            ))}
        </>
    );
}

/** 술을 내는 상과 단청 무늬 */
export function Bar() {
    return (
        <>
            <path d="M0 430H600V520H0Z" fill="#7A4B32" />
            <path d="M0 430H600V442H0Z" fill="#A06A47" />
            {Array.from({ length: PATTERN_COUNT }, (_, index) => (
                <g key={index} transform={`translate(${index * 60} 458)`}>
                    <path d="M0 0H60V26H0Z" fill="#2C574A" />
                    <path d="M6 26a24 24 0 0 1 48 0z" fill="#DB6B3C" />
                    <path d="M14 26a16 16 0 0 1 32 0z" fill="#EFBF55" />
                    <path d="M22 26a8 8 0 0 1 16 0z" fill="#FFF" />
                </g>
            ))}
            <ellipse cx="312" cy="436" rx="82" ry="7" fill="#3E2419" opacity=".35" />
        </>
    );
}

interface RabbitProps {
    isJoyful?: boolean;
    isShaking?: boolean;
}

export function Rabbit({ isJoyful = false, isShaking = false }: RabbitProps) {
    const earStyle = `origin-bottom [transform-box:fill-box] ${isShaking ? "animate-earFlap" : "animate-earTwitch"}`;
    return (
        <>
            <g className={earStyle}>
                <path d="M128 258Q104 176 124 158Q148 166 150 254Z" fill="#FFFAF0" />
                <path d="M131 240Q118 190 127 176Q139 188 141 240Z" fill="#F0A892" />
            </g>
            <path d="M158 254Q164 168 190 162Q206 186 182 262Z" fill="#FFFAF0" />
            <path d="M166 244Q172 190 188 180Q194 198 176 246Z" fill="#F0A892" />
            <path d="M82 450Q84 356 132 342H176Q222 356 226 450Z" fill="#8F3B2C" />
            <path d="M130 342L156 392L180 342Z" fill="#FFF" />
            <path d="M128 342L164 404" stroke="#EFBF55" strokeWidth="9" />
            <path
                d="M162 398q28 4 24 48M160 400q-8 20-2 46"
                fill="none"
                stroke="#EFBF55"
                strokeWidth="9"
                strokeLinecap="round"
            />
            <ellipse cx="154" cy="300" rx="60" ry="52" fill="#FFFAF0" />
            <path d="M196 264a60 52 0 0 1-66 83a60 52 0 0 0 66-83" fill="#EADFCA" />
            {isJoyful ? (
                <path
                    d="M129 299q9-12 18 0M169 299q9-12 18 0"
                    fill="none"
                    stroke="#23211F"
                    strokeWidth="4.5"
                    strokeLinecap="round"
                />
            ) : (
                <g fill="#23211F">
                    <circle cx="138" cy="296" r="6" />
                    <circle cx="178" cy="296" r="6" />
                </g>
            )}
            <path d="M153 308h11l-5.5 6z" fill="#8F3B2C" />
            <path
                d="M158 314q-7 9-14 3M158 314q7 9 14 3"
                fill="none"
                stroke="#23211F"
                strokeWidth="3"
                strokeLinecap="round"
            />
            <circle cx="121" cy="314" r="9" fill="#F6BFA9" />
            <circle cx="193" cy="314" r="9" fill="#F6BFA9" />
        </>
    );
}

export function RestingPaws() {
    return (
        <g fill="#FFFAF0">
            <ellipse cx="104" cy="432" rx="23" ry="15" />
            <ellipse cx="206" cy="432" rx="23" ry="15" />
        </g>
    );
}

export function ShakerTin({ hasCap }: { hasCap: boolean }) {
    return (
        <>
            <path
                d="M-27-28H27L21 62Q20 68 14 68H-14Q-20 68-21 62Z"
                fill="#C9CDC4"
                stroke="#23211F"
                strokeWidth="5"
                strokeLinejoin="round"
            />
            <path d="M8-28H27L21 62Q20 68 14 68H4Z" fill="#9AA398" />
            <path d="M-26-8H26L25 8H-25Z" fill="#2C574A" />
            <path d="M-26-8H26" stroke="#EFBF55" strokeWidth="5" />
            <path d="M-25 9H25" stroke="#DB6B3C" strokeWidth="5" />
            <path
                d="M-27-28Q-25-58-13-62H13Q25-58 27-28Z"
                fill="#DFE3DA"
                stroke="#23211F"
                strokeWidth="5"
                strokeLinejoin="round"
            />
            {hasCap && (
                <path
                    d="M-12-62V-82Q0-90 12-82V-62Z"
                    fill="#EFBF55"
                    stroke="#23211F"
                    strokeWidth="5"
                    strokeLinejoin="round"
                />
            )}
            <path
                d="M-15 18L-12 54M-15-34Q-14-48-8-53"
                stroke="#FFF"
                strokeWidth="6"
                strokeLinecap="round"
                fill="none"
            />
        </>
    );
}

/** 다른 화면에서 쓰는 달토끼 그림 */
export function RabbitPicture({ className }: { className: string }) {
    return (
        <svg viewBox="76 154 156 296" aria-hidden="true" className={`shrink-0 ${className}`}>
            <Rabbit isJoyful />
        </svg>
    );
}
