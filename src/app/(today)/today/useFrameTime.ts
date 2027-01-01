"use client";

import { useEffect, useEffectEvent, useState } from "react";

export const prefersReducedMotion = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;

interface FrameTimeOptions {
    /** 바뀔 때마다 처음부터 다시 셈. null이면 멈춤 */
    run: number | null;
    /** 시작할 때의 시간(ms) */
    from: number;
    until: number;
    onEnd: () => void;
}

/** 화면을 그릴 때마다 지난 시간을 알려 줌. 움직임을 줄인 기기에서는 바로 끝냄 */
export function useFrameTime({ run, from, until, onEnd }: FrameTimeOptions): number {
    const [current, setCurrent] = useState({ run, time: from });
    const end = useEffectEvent(onEnd);

    useEffect(() => {
        if (run === null) {
            return;
        }
        let id = 0;
        let startedAt: number | null = null;
        const step = (now: number) => {
            startedAt ??= now - from;
            const time = now - startedAt;
            if (time >= until || prefersReducedMotion()) {
                end();
                return;
            }
            setCurrent({ run, time });
            id = requestAnimationFrame(step);
        };
        id = requestAnimationFrame(step);
        return () => cancelAnimationFrame(id);
    }, [run, from, until]);

    return current.run === run ? current.time : from;
}
