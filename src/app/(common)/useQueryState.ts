"use client";

import { usePathname, useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";

/**
 * 검색어와 필터를 주소에 함께 적어 새로고침이나 뒤로 가기 뒤에도 그대로 둠
 * 한글 입력이 끊기지 않게 화면은 state를 바로 쓰고 주소는 뒤따라 바꿈
 */
export function useQueryState() {
    const path = usePathname();
    const urlQuery = useSearchParams().toString();
    const [query, setQuery] = useState(urlQuery);
    // 내가 적었지만 아직 화면에 돌아오지 않은 주소들
    const pending = useRef<string[]>([]);

    useEffect(() => {
        const index = pending.current.indexOf(urlQuery);
        if (index >= 0) {
            pending.current = pending.current.slice(index + 1);
            return;
        }
        // 메뉴나 링크로 주소가 바뀐 경우
        // eslint-disable-next-line react-hooks/set-state-in-effect
        setQuery(urlQuery);
    }, [urlQuery]);

    const update = (patch: Record<string, string>) => {
        const next = new URLSearchParams(query);
        for (const [key, value] of Object.entries(patch)) {
            if (value) {
                next.set(key, value);
            } else {
                next.delete(key);
            }
        }
        const nextQuery = next.toString();
        if (nextQuery === query) {
            return;
        }
        setQuery(nextQuery);
        pending.current.push(nextQuery);
        window.history.replaceState(null, "", nextQuery ? `${path}?${nextQuery}` : path);
    };

    return { params: new URLSearchParams(query), update };
}
