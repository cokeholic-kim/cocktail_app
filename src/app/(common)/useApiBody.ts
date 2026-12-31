"use client";

import { useEffect, useState } from "react";
import { fetchApiBody, FetchResult } from "./fetchUtils";

/** 브라우저에서 API를 불러옵니다. 응답이 오기 전에는 null을 돌려줍니다. */
export function useApiBody<T>(path: string) {
    const [loaded, setLoaded] = useState<{ path: string; result: FetchResult<T> } | null>(null);

    useEffect(() => {
        let ignore = false;

        void fetchApiBody<T>(path).then((result) => {
            if (!ignore) {
                setLoaded({ path, result });
            }
        });

        return () => {
            ignore = true;
        };
    }, [path]);

    return loaded?.path === path ? loaded.result : null;
}
