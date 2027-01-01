"use client";

import { useEffect, useRef, useState } from "react";
import { prefersReducedMotion } from "./useFrameTime";

/** 가득 찰 때까지 누르고 있는 시간 */
const FULL_MS = 2600;
/** 누르고 있을 수 없는 보조 기기에서 한 번 누를 때마다 차는 양 */
const CLICK_POUR = 0.15;
const LABEL = "꾹 눌러 도수 정하기";

const WAVES = [
    { style: "bg-[#DB6B3C] text-white", lead: 14, shift: 1.9 },
    { style: "bg-chija text-ink", lead: 0, shift: 0 },
];

interface WavePathOptions {
    pour: number;
    width: number;
    height: number;
    phase: number;
    swell: number;
    lead: number;
    shift: number;
}

/** 왼쪽부터 차오르는 술의 모양. 오른쪽 끝이 물결침 */
function wavePath({ pour, width, height, phase, swell, lead, shift }: WavePathOptions): string {
    const edge = pour ? pour * (width + 44) - 22 + lead * Math.min(1, pour * 8) : -60;
    let path = "M-60 0";
    for (let y = 0; y <= height; y += 4) {
        const wave = Math.sin(y / 15 - phase + shift) + 0.4 * Math.sin(y / 7 + phase * 1.6 + shift);
        path += `L${(edge + swell * wave).toFixed(1)} ${y}`;
    }
    return `path("${path}L-60 ${height}Z")`;
}

interface PourButtonProps {
    pour: number;
    onPour: (pour: number) => void;
    onPouringChange: (isPouring: boolean) => void;
}

/** 누르고 있는 동안 술이 차오르는 단추. 따른 양으로 도수를 정함 */
export default function PourButton({ pour, onPour, onPouringChange }: PourButtonProps) {
    const button = useRef<HTMLButtonElement>(null);
    const [isPouring, setIsPouring] = useState(false);
    // 물결은 매 장면 그리므로 화면을 다시 계산하지 않고 모양만 바꿈
    const latest = useRef({ pour, isPouring, onPour });

    useEffect(() => {
        latest.current = { pour, isPouring, onPour };
    }, [pour, isPouring, onPour]);

    useEffect(() => {
        const isCalm = prefersReducedMotion();
        let id = 0;
        let last: number | null = null;
        let phase = 0;
        let swell = 5;
        const draw = (now: number) => {
            const passed = Math.min(50, now - (last ?? now));
            last = now;
            const { pour: level, isPouring: isFlowing, onPour: change } = latest.current;
            if (isFlowing && level < 1) {
                change(Math.min(1, level + passed / FULL_MS));
            }
            swell += ((isFlowing ? 13 : 5) - swell) * 0.08;
            phase += passed * (isFlowing ? 0.011 : 0.003);
            const box = button.current;
            box?.querySelectorAll<HTMLElement>("[data-wave]").forEach((wave, index) => {
                wave.style.clipPath = wavePath({
                    pour: level,
                    width: box.clientWidth,
                    height: box.clientHeight,
                    phase,
                    swell: isCalm ? 0 : swell,
                    ...WAVES[index],
                });
            });
            id = requestAnimationFrame(draw);
        };
        id = requestAnimationFrame(draw);
        return () => cancelAnimationFrame(id);
    }, []);

    const change = (next: boolean) => {
        setIsPouring(next);
        onPouringChange(next);
    };
    const stop = () => change(false);

    return (
        <button
            ref={button}
            type="button"
            className="relative isolate min-h-[84px] w-full touch-none select-none overflow-hidden rounded-md bg-seokganju px-5 text-xl font-semibold text-white [-webkit-touch-callout:none]"
            onPointerDown={(event) => {
                if (event.button === 0) {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    change(true);
                }
            }}
            onPointerUp={stop}
            onPointerCancel={stop}
            onContextMenu={(event) => event.preventDefault()}
            onKeyDown={(event) => {
                if (event.key === " " || event.key === "Enter") {
                    event.preventDefault();
                    if (!event.repeat) {
                        change(true);
                    }
                }
            }}
            onKeyUp={stop}
            onBlur={stop}
            onClick={(event) => {
                // 화면 읽기 기기가 누른 경우. 손가락이나 마우스로 누르면 detail이 1 이상
                if (event.detail === 0) {
                    onPour(Math.min(1, pour + CLICK_POUR));
                }
            }}
        >
            {LABEL}
            {WAVES.map(({ style, lead }) => (
                <span
                    key={lead}
                    data-wave
                    aria-hidden="true"
                    style={{ clipPath: "inset(0 100% 0 0)" }}
                    className={`pointer-events-none absolute inset-0 flex items-center justify-center ${style}`}
                >
                    {LABEL}
                </span>
            ))}
        </button>
    );
}
