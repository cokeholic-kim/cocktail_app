"use client";

import { useSyncExternalStore } from "react";
import { postApi } from "./memberApi";
import { mergePantry } from "./pantryMerge";

const STORAGE_KEY = "soolae.pantry";
const LINKED_KEY = "soolae.pantry.linked";
const CHANGED_KEY = "soolae.pantry.changed";
const EMPTY: string[] = [];

let current: string[] | null = null;
let isConnected = false;
let isChanged: boolean | null = null;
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

/** 계정에 아직 저장하지 못한 변경이 있는지. 화면을 닫았다 열어도 기억함 */
function hasChanged(): boolean {
    isChanged ??= readStorage(CHANGED_KEY) === "1";
    return isChanged;
}

function setChanged(value: boolean) {
    isChanged = value;
    writeStorage(CHANGED_KEY, value ? "1" : "");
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
        const result = await postApi("/my/ingredients", { ingredients: read() });
        // 실패하면 표시를 남겨 두고, 다음에 내 정보를 받을 때 다시 보냄
        if (result.ok && !needsSend && isConnected) {
            setChanged(false);
        }
    }
    isSending = false;
}

function change(names: string[]) {
    write(names);
    setChanged(true);
    if (isConnected) {
        void sendToAccount();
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
    const merged = mergePantry({ local, saved, isLinked: readStorage(LINKED_KEY) === "1", isChanged: hasChanged() });
    isConnected = true;
    writeStorage(LINKED_KEY, "1");
    write(merged);
    if (merged.length !== saved.length || merged.some((name) => !saved.includes(name))) {
        setChanged(true);
        void sendToAccount();
    } else {
        setChanged(false);
    }
}

/** 로그아웃하면 다른 사람이 보지 못하게 이 브라우저에서 지움. 로그인한 적 없이 고른 재료는 그대로 둠 */
export function disconnectPantry() {
    if (!isConnected && readStorage(LINKED_KEY) !== "1") {
        return;
    }
    isConnected = false;
    setChanged(false);
    writeStorage(LINKED_KEY, "");
    write(EMPTY);
}

/** 가진 재료 목록. 이 브라우저에 저장되고 모든 화면이 함께 씀 */
export function usePantry() {
    const owned = useSyncExternalStore(subscribe, read, () => EMPTY);
    return { owned, toggle, clear };
}
