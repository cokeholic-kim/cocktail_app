"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { uiTokenStyles } from "../(common)/components/uiTokens";
import { MENU_ITEMS } from "./menuItems";

/** 한 메뉴에 묶인 목록 화면을 오가는 탭. 상세와 글쓰기 화면에는 보이지 않음 */
export function SectionTabs() {
    const path = usePathname()?.replace(/(.)\/$/, "$1");
    const section = MENU_ITEMS.find(({ tabs }) => tabs?.some(({ href }) => href === path));

    if (!section?.tabs) {
        return null;
    }
    return (
        <nav aria-label={`${section.label} 안의 화면`} className={`${uiTokenStyles.layout.gutter} border-b border-line bg-white`}>
            <div className="scrollbar-none -mx-1 flex gap-5 overflow-x-auto px-1">
                {section.tabs.map(({ href, label }) => (
                    <Link
                        key={href}
                        href={href}
                        aria-current={href === path ? "page" : undefined}
                        className={`flex min-h-[46px] shrink-0 items-center border-b-[3px] ${href === path ? "border-seokganju font-semibold text-ink" : "border-transparent text-muted hover:text-ink"}`}
                    >
                        {label}
                    </Link>
                ))}
            </div>
        </nav>
    );
}
