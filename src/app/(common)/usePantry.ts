"use client";

import { useSyncExternalStore } from "react";
import { postApi } from "./memberApi";
import { mergePantry } from "./pantryMerge";

const STORAGE_KEY = "soolae.pantry";
const LINKED_KEY = "soolae.pantry.linked";
const EMPTY: string[] = [];

let current: string[] | null = null;
let isConnected = false;
let isChanged = false;
let isSending = false;
let needsSend = false;
const listeners = new Set<() => void>();

function readStorage(key: string): string | null {
    try {
        return window.localStorage.getItem(key);
    } catch {
        return null;
    }
}

function writeStorage(key: string, value: string) {
    try {
        window.localStorage.setItem(key, value);
    } catch {
        // 저장이 막힌 브라우저에서는 화면을 여는 동안만 기억함
    }
}

function read(): string[] {
    if (current === null) {
        try {
            const saved: unknown = JSON.parse(readStorage(STORAGE_KEY) ?? "[]");
            current = Array.isArray(saved) ? saved.filter((name): name is string => typeof name === "string") : EMPTY;
        } catch {
            current = EMPTY;
        }
    }
    return current;
}

function write(names: string[]) {
    current = names;
    writeStorage(STORAGE_KEY, JSON.stringify(names));
    listeners.forEach((listener) => listener());
}

/** 빠르게 여러 번 눌러도 순서가 뒤바뀌지 않도록 한 번에 하나씩, 마지막 상태를 보냄 */
async function sendToAccount() {
    needsSend = true;
    if (isSending) {
        return;
    }
    isSending = true;
    while (needsSend && isConnected) {
        needsSend = false;
        await postApi("/my/ingredients", { ingredients: read() });
    }
    isSending = false;
}

function change(names: string[]) {
    write(names);
    if (isConnected) {
        void sendToAccount();
    } else {
        isChanged = true;
    }
}

function subscribe(listener: () => void) {
    listeners.add(listener);
    return () => {
        listeners.delete(listener);
    };
}

function toggle(name: string) {
    const names = read();
    change(names.includes(name) ? names.filter((item) => item !== name) : [...names, name]);
}

const clear = () => change(EMPTY);

/** 로그인하면 이 브라우저의 재료와 계정의 재료를 맞추고, 그 뒤로는 바꿀 때마다 계정에 저장 */
export function connectPantry(saved: string[]) {
    const local = read();
    const merged = mergePantry({ local, saved, isLinked: readStorage(LINKED_KEY) === "1", isChanged });
    isConnected = true;
    isChanged = false;
    writeStorage(LINKED_KEY, "1");
    write(merged);
    if (merged.length !== saved.length || merged.some((name) => !saved.includes(name))) {
        void sendToAccount();
    }
}

/** 로그아웃하면 다른 사람이 보지 못하게 이 브라우저에서 지움. 계정에는 남아 있음 */
export function disconnectPantry() {
    isConnected = false;
    isChanged = false;
    writeStorage(LINKED_KEY, "");
    write(EMPTY);
}

/** 가진 재료 목록. 이 브라우저에 저장되고 모든 화면이 함께 씀 */
export function usePantry() {
    const owned = useSyncExternalStore(subscribe, read, () => EMPTY);
    return { owned, toggle, clear };
}
