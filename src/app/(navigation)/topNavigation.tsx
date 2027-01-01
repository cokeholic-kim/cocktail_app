"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { RiNotification3Line } from "react-icons/ri";
import LoginLink from "../(common)/components/LoginLink";
import { useLoginContext } from "../(context)/LoginContext";
import { uiTokenStyles } from "../(common)/components/uiTokens";
import { isCurrentMenu, MENU_ITEMS } from "./menuItems";

const MY_LINK_STYLE = "flex min-h-[44px] items-center px-1";

export function TopNavigation() {
    const path = usePathname();
    const { isLogin, member } = useLoginContext();
    const hasNews = member?.hasNewReaction ?? false;

    return (
        <header
            className={`${uiTokenStyles.layout.gutter} relative flex items-center gap-4 bg-white lg:gap-7 pb-1.5 after:absolute after:inset-x-0 after:bottom-0 after:h-1.5 after:bg-dancheong`}
        >
            <Link href="/" className="flex shrink-0 py-3" aria-label="술래 홈">
                <Image src="/assets/logo.png" alt="" width={214} height={86} priority className="h-9 w-auto md:h-[46px]" />
            </Link>
            <nav aria-label="주 메뉴" className="hidden flex-1 gap-1 md:flex">
                {MENU_ITEMS.map((item) => {
                    const { href, label } = item;
                    const isCurrent = isCurrentMenu(item, path);
                    return (
                        <Link
                            key={href}
                            href={href}
                            aria-current={isCurrent ? "page" : undefined}
                            className={`flex min-h-[44px] items-center border-b-[3px] px-2 text-ink lg:px-3.5 hover:border-seokganju ${isCurrent ? "border-seokganju font-semibold" : "border-transparent"}`}
                        >
                            {label}
                        </Link>
                    );
                })}
            </nav>
            <div className="ml-auto flex items-center gap-4 text-ink">
                {isLogin ? (
                    <>
                        <Link
                            href="/my/news"
                            aria-label={hasNews ? "소식함, 새 소식 있음" : "소식함"}
                            className="relative flex h-11 w-11 items-center justify-center"
                        >
                            <RiNotification3Line aria-hidden="true" className="h-6 w-6" />
                            {hasNews && (
                                <span
                                    aria-hidden="true"
                                    className="absolute right-1.5 top-1.5 h-3 w-3 rounded-full border-2 border-white bg-seokganju"
                                />
                            )}
                        </Link>
                        <Link href="/my" className={MY_LINK_STYLE}>
                            내 정보
                        </Link>
                    </>
                ) : (
                    <LoginLink className={MY_LINK_STYLE}>로그인</LoginLink>
                )}
            </div>
        </header>
    );
}
