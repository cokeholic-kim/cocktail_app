"use client";

import { useEffect, useRef } from "react";

/** 목록 끝에 두는 보이지 않는 표시. 화면에 가까워지면 다음 묶음을 부름 */
export default function LoadOnScroll({ onNear }: { onNear: () => void }) {
    const ref = useRef<HTMLDivElement>(null);

    // 다시 그릴 때마다 새로 관찰해서, 묶음을 더한 뒤에도 여전히 가까우면 이어서 부름
    useEffect(() => {
        if (!ref.current) {
            return;
        }
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    observer.disconnect();
                    onNear();
                }
            },
            // 끝에 닿기 전에 미리 붙여 스크롤이 끊기지 않게 함
            { rootMargin: "0px 0px 600px 0px" }
        );
        observer.observe(ref.current);
        return () => observer.disconnect();
    });

    return <div ref={ref} aria-hidden="true" className="h-px" />;
}
