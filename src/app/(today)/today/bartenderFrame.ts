// 달토끼가 셰이커를 흔들어 따르는 동작. 시작한 뒤 지난 시간(ms)으로 한 장면을 계산함. 좌표는 TodayScene의 600 x 520

export interface Tin {
    x: number;
    y: number;
    angle: number;
    hasCap: boolean;
}

export interface BartenderFrame {
    cue: string;
    rabbitX: number;
    tin: Tin;
    /** 흔드는 동안 귀가 펄럭임 */
    isShaking: boolean;
    /** 답으로 채운 잔을 셰이커에 붓는 동안만 있음 */
    mixing: { transform: string; opacity: number; isPouring: boolean } | null;
    /** 추천한 칵테일의 잔. level은 찬 정도(0~1) */
    drink: { level: number; opacity: number; isPouring: boolean } | null;
    hasStars: boolean;
}

const SHAKE_AT = 1100;
const SHAKE_HARD_AT = 2700;
const SERVE_AT = 4200;
export const BARTENDER_MS = 5900;
/** 다른 한 잔을 고를 때는 답을 담는 장면을 건너뜀 */
export const QUICK_START_MS = SHAKE_AT;

const ease = (value: number) => {
    const x = Math.min(1, Math.max(0, value));
    return x * x * (3 - 2 * x);
};
const between = (from: number, to: number, progress: number) => from + (to - from) * progress;

/** rimY는 추천한 칵테일 잔의 입구 높이 */
export function bartenderFrame(time: number, rimY: number): BartenderFrame {
    if (time < SHAKE_AT) {
        const tilt = ease(time / 700);
        return {
            cue: "오늘의 기분을 담고",
            rabbitX: 0,
            tin: { x: between(205, 206, tilt), y: between(372, 362, tilt), angle: 0, hasCap: time > 1000 },
            isShaking: false,
            mixing: {
                transform: `translate(${tilt * 122} ${tilt * -205}) rotate(${tilt * -104} 300 430)`,
                opacity: 1 - ease((time - 800) / 260),
                isPouring: time > 600 && time < 1000,
            },
            drink: null,
            hasStars: false,
        };
    }
    if (time < SHAKE_HARD_AT) {
        const progress = ease((time - SHAKE_AT) / 350);
        const swing = Math.sin((time - SHAKE_AT) / 46);
        return {
            cue: "착착, 골고루 섞고",
            rabbitX: 146 * progress,
            tin: {
                x: between(206, 300, progress) + swing * 5 * progress,
                y: between(362, 382, progress) + swing * 24 * progress,
                angle: -24 * progress + swing * 6,
                hasCap: true,
            },
            isShaking: true,
            mixing: null,
            drink: null,
            hasStars: false,
        };
    }
    if (time < SERVE_AT) {
        const progress = ease((time - SHAKE_HARD_AT) / 300);
        const swing = Math.sin((time - SHAKE_HARD_AT) / 40);
        return {
            cue: "힘차게 한 번 더!",
            rabbitX: 146 + swing * 3,
            tin: {
                x: between(300, 410, progress) + swing * 26 * progress,
                y: between(382, 312, progress) - swing * 16 * progress,
                angle: between(-24, 50, progress) + swing * 7,
                hasCap: true,
            },
            isShaking: true,
            mixing: null,
            drink: null,
            hasStars: true,
        };
    }
    const reach = ease((time - SERVE_AT) / 450);
    return {
        cue: "잔에 또르르",
        rabbitX: between(146, -14, reach),
        tin: {
            x: between(410, 232, reach),
            y: between(312, rimY - 62, reach),
            angle: between(50, 118, reach),
            hasCap: time < 4550,
        },
        isShaking: false,
        mixing: null,
        drink: {
            level: ease((time - 4750) / 900),
            opacity: ease((time - 4480) / 200),
            isPouring: time > 4720 && time < 5650,
        },
        hasStars: false,
    };
}
