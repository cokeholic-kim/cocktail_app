"use client";

import { useSyncExternalStore } from "react";

const STORAGE_KEY = "soolae.pantry";
const EMPTY: string[] = [];

let current: string[] | null = null;
const listeners = new Set<() => void>();

function read(): string[] {
    if (current === null) {
        try {
            const saved: unknown = JSON.parse(window.localStorage.getItem(STORAGE_KEY) ?? "[]");
            current = Array.isArray(saved) ? saved.filter((name): name is string => typeof name === "string") : EMPTY;
        } catch {
            current = EMPTY;
        }
    }
    return current;
}

function write(names: string[]) {
    current = names;
    try {
        window.localStorage.setItem(STORAGE_KEY, JSON.stringify(names));
    } catch {
        // 저장이 막힌 브라우저에서는 화면을 여는 동안만 기억함
    }
    listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function toggle(name: string) {
    const names = read();
    write(names.includes(name) ? names.filter((item) => item !== name) : [...names, name]);
}

const clear = () => write(EMPTY);

/** 가진 재료 목록. 이 브라우저에 저장되고 모든 화면이 함께 씀 */
export function usePantry() {
    const owned = useSyncExternalStore(subscribe, read, () => EMPTY);
    return { owned, toggle, clear };
}
