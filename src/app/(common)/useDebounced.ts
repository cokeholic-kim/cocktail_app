"use client";

import { useEffect, useState } from "react";

/** 글자를 칠 때마다 서버에 묻지 않도록, 입력이 잠깐 멈춘 뒤의 값을 돌려줌 */
export function useDebounced(value: string, delayMs = 300): string {
    const [settled, setSettled] = useState(value);

    useEffect(() => {
        const timer = setTimeout(() => setSettled(value), delayMs);
        return () => clearTimeout(timer);
    }, [value, delayMs]);

    return settled;
}
