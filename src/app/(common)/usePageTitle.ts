"use client";

import { useLayoutEffect } from "react";

/** 화면이 정적 파일이라 글마다 다른 제목은 내용을 받은 뒤에 붙임. 처음 열 때 서버가 넣는 제목과 같은 말을 씀 */
export function usePageTitle(title: string | null | undefined) {
    // 다음 화면의 제목을 덮지 않도록 화면이 바뀌는 순간에 바로 멈추는 useLayoutEffect를 씀
    useLayoutEffect(() => {
        if (!title) {
            return;
        }
        const fullTitle = `${title} | 술래`;
        const apply = () => {
            if (document.title !== fullTitle) {
                document.title = fullTitle;
            }
        };
        apply();

        // Next.js가 파일에 적힌 공통 제목을 나중에 다시 넣을 수 있어서 바뀌면 되돌림
        const observer = new MutationObserver(apply);
        observer.observe(document.head, { childList: true, characterData: true, subtree: true });
        return () => observer.disconnect();
    }, [title]);
}
