"use client";

import Image from "next/image";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect } from "react";
import { BASE_URL } from "../(common)/common";
import { logWarn } from "../(common)/safeLogger";
import { useLoginContext } from "../(context)/LoginContext";
import { uiTokenStyles } from "../(common)/components/uiTokens";
import { isCurrentMenu, MENU_ITEMS } from "./menuItems";

function getCsrfTokenValue(cookieHeader: string): string | undefined {
    const tokenPair = cookieHeader
        .split("; ")
        .find((item) => item.startsWith("XSRF-TOKEN="));

    if (!tokenPair) {
        return undefined;
    }

    const rawToken = tokenPair.split("=", 2)[1];
    if (!rawToken) {
        return undefined;
    }

    try {
        return decodeURIComponent(rawToken);
    } catch {
        return undefined;
    }
}

export function TopNavigation() {
    const path = usePathname();
    const { isLogin, setIsLogin } = useLoginContext();

    const checkLoginSession = async () => {
        try {
            const response = await fetch(`${BASE_URL}/my`, {
                method: "GET",
                credentials: "include",
            });

            if (response.ok) {
                setIsLogin(true);
                return;
            }

            if (response.status === 401 || response.status === 403) {
                setIsLogin(false);
                return;
            }

            logWarn("Session check returned unexpected status", response.status);
        } catch (error) {
            logWarn("Session check request failed", error);
        }
    };

    useEffect(() => {
        void checkLoginSession();
    }, [setIsLogin]);

    useEffect(() => {
        if (!isLogin) {
            return;
        }

        const timer = setInterval(() => {
            void checkLoginSession();
        }, 600000);

        return () => clearInterval(timer);
    }, [isLogin, setIsLogin]);

    const handleLogout = async () => {
        try {
            const csrfToken = document.cookie
                ? getCsrfTokenValue(document.cookie)
                : undefined;

            const headers = csrfToken
                ? { "X-CSRF-Token": csrfToken }
                : undefined;

            const response = await fetch(`${BASE_URL}/logout`, {
                method: "POST",
                credentials: "include",
                ...(headers ? { headers } : {}),
            });

            if (!response.ok) {
                logWarn("Logout API returned error", response.status);
                return;
            }

            setIsLogin(false);
        } catch (error) {
            logWarn("Logout API request failed", error);
        }
    };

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
                {isLogin ? (
                    <button type="button" className="min-h-[44px] px-1" onClick={handleLogout}>
                        로그아웃
                    </button>
                ) : (
                    <Link href="/login" className="flex min-h-[44px] items-center px-1">
                        로그인
                    </Link>
                )}
            </div>
        </header>
    );
}
