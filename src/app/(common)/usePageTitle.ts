"use client";

import { useEffect } from "react";

/** 화면이 정적 파일이라 글마다 다른 제목은 내용을 받은 뒤에 붙임 */
export function usePageTitle(title: string | undefined) {
    useEffect(() => {
        if (title) {
            document.title = `${title} | 술래`;
        }
    }, [title]);
}
