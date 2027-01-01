"use client";

import { useEffect, useState } from "react";
import { fetchApiBody, FetchResult } from "./fetchUtils";

const CACHE_MS = 5 * 60 * 1000;

// 화면을 옮길 때마다 전체 목록을 다시 받지 않도록 성공한 응답을 기억함. 5분이 지난 응답은 보여 주면서 새로 받음
const cache = new Map<string, { result: FetchResult<unknown>; savedAt: number }>();

/** 등록처럼 목록을 바꾼 뒤에 불러서 다음 화면이 새 목록을 받게 합니다. */
export function clearApiCache() {
    cache.clear();
}

/** 브라우저에서 API를 불러옵니다. 응답이 오기 전에는 null을 돌려줍니다. */
export function useApiBody<T>(path: string) {
    const [loaded, setLoaded] = useState<{ path: string; result: FetchResult<T> } | null>(null);

    useEffect(() => {
        const saved = cache.get(path);
        if (saved && performance.now() - saved.savedAt < CACHE_MS) {
            // 글을 남겨 기억한 응답을 모두 지워도, 지금 보여 주는 내용은 사라지지 않게 함
            // eslint-disable-next-line react-hooks/set-state-in-effect
            setLoaded({ path, result: saved.result as FetchResult<T> });
            return;
        }

        let ignore = false;

        void fetchApiBody<T>(path).then((result) => {
            if (result.ok) {
                cache.set(path, { result, savedAt: performance.now() });
            }
            // 새로 받기에 실패해도 보여 주던 목록이 있으면 그대로 둠
            if (!ignore && (result.ok || !cache.has(path))) {
                setLoaded({ path, result });
            }
        });

        return () => {
            ignore = true;
        };
    }, [path]);

    if (loaded?.path === path) {
        return loaded.result;
    }
    return (cache.get(path)?.result as FetchResult<T> | undefined) ?? null;
}
