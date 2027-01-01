"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useLoginContext } from "../(context)/LoginContext";
import { uiTokenStyles } from "../(common)/components/uiTokens";
import { isCurrentMenu, MENU_ITEMS } from "./menuItems";

export function TopNavigation() {
    const path = usePathname();
    const { isLogin, member } = useLoginContext();
    const hasNews = member?.hasNewReaction ?? false;

    return (
        <header
            className={`${uiTokenStyles.layout.gutter} relative flex items-center gap-7 bg-white pb-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-1.5 after:bg-dancheong`}
        >
            <Link href="/" className="flex shrink-0 py-3" aria-label="술래 홈">
                <Image src="/assets/logo.png" alt="" width={214} height={86} priority className="h-9 w-auto md:h-[46px]" />
            </Link>
            <nav aria-label="주 메뉴" className="hidden flex-1 gap-1 md:flex">
                {MENU_ITEMS.map(({ href, label }) => {
                    const isCurrent = isCurrentMenu(href, path);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`flex min-h-[44px] items-center border-b-[3px] px-3.5 text-ink hover:border-seokganju ${isCurrent ? "border-seokganju font-semibold" : "border-transparent"}`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
            <div className="ml-auto text-ink">
                <Link
                    href={isLogin ? "/my" : "/login"}
                    aria-label={hasNews ? "내 정보, 새 반응 있음" : undefined}
                    className="relative flex min-h-[44px] items-center px-1"
                >
                    {isLogin ? "내 정보" : "로그인"}
                    {hasNews && (
                        <span aria-hidden="true" className="absolute -right-1.5 top-2 h-2.5 w-2.5 rounded-full bg-seokganju" />
                    )}
                </Link>
            </div>
        </header>
    );
}
