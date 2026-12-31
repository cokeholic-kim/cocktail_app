"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import type { IconType } from "react-icons";
import { BiDrink } from "react-icons/bi";
import { LuAmphora } from "react-icons/lu";
import { RiBookOpenLine, RiHome4Line, RiSearchLine } from "react-icons/ri";
import { TbBottle, TbNotebook } from "react-icons/tb";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { isCurrentMenu, MENU_ITEMS } from "./menuItems";

const ICONS: Record<(typeof MENU_ITEMS)[number]["href"], IconType> = {
    "/": RiHome4Line,
    "/liquors": LuAmphora,
    "/cocktails": BiDrink,
    "/recipes": TbNotebook,
    "/myingredients": RiSearchLine,
    "/ingredients": TbBottle,
    "/stories": RiBookOpenLine,
};

/** 꼬리말과 휴대폰용 아래 메뉴. 넓은 화면의 메뉴는 TopNavigation에 있음 */
export function FooterNavigation() {
    const path = usePathname();

    return (
        <>
            <footer className={`${uiTokenStyles.layout.gutter} bg-noerok py-7 text-sm text-noerok-pale`}>
                <div className="flex flex-wrap justify-between gap-x-6 gap-y-2">
                    <span>
                        술래, 가진 재료로 찾는 칵테일{" "}
                        <Link href="/privacy" className="ml-3 underline underline-offset-4">
                            개인정보 안내
                        </Link>
                    </span>
                    <span>지나친 음주는 건강에 해롭습니다. 19세 미만은 마실 수 없습니다.</span>
                </div>
            </footer>
            {/* 고정된 아래 메뉴가 꼬리말을 가리지 않게 비워 두는 자리 */}
            <div aria-hidden="true" className="h-[calc(64px+env(safe-area-inset-bottom))] md:hidden" />
            <nav
                aria-label="아래 메뉴"
                className="fixed inset-x-0 bottom-0 z-20 flex border-t border-line bg-white pb-[env(safe-area-inset-bottom)] md:hidden"
            >
                {MENU_ITEMS.map(({ href, label }) => {
                    const Icon = ICONS[href];
                    const isCurrent = isCurrentMenu(href, path);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`flex h-16 flex-1 flex-col items-center justify-center gap-0.5 border-t-[3px] text-sm leading-tight text-ink ${isCurrent ? "border-seokganju font-semibold" : "border-transparent"}`}
                        >
                            <Icon aria-hidden="true" className="h-[22px] w-[22px]" />
                            {label}
                        </Link>
                    );
                })}
            </nav>
        </>
    );
}
