"use client";

import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from "react";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi, watchChanges } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { connectPantry, disconnectPantry } from "@/app/(common)/usePantry";

export type MemberRole = "ROLE_USER" | "ROLE_EDITOR" | "ROLE_ADMIN";

interface Member {
    nickName: string;
    role: MemberRole;
    favorites: string[];
    /** 마지막으로 본 뒤 내 레시피에 생긴 반응이 있는지 */
    hasNewReaction: boolean;
}

interface LoginContextType {
    /** 서버에 로그인 상태를 확인하는 중 */
    isChecking: boolean;
    isLogin: boolean;
    /** 이야기를 쓸 수 있는 사람. 관리자도 포함. 화면을 보여 줄지만 정하고 실제 권한은 서버가 확인함 */
    isEditor: boolean;
    isAdmin: boolean;
    member: Member | null;
    /** 가입이나 닉네임 변경 뒤에 내 정보를 다시 받음 */
    reload: () => Promise<void>;
    /** 실패하면 되돌리고 false */
    toggleFavorite: (cocktailName: string) => Promise<boolean>;
    logout: () => Promise<boolean>;
    withdraw: () => Promise<boolean>;
}

const LoginContext = createContext<LoginContextType | undefined>(undefined);

export const LoginContextProvider = ({ children }: { children: React.ReactNode }) => {
    const [isChecking, setIsChecking] = useState(true);
    const [member, setMember] = useState<Member | null>(null);

    /** 로그인이 풀린 것이 확실할 때만 부름. 서버가 잠깐 멈춘 때에는 화면을 그대로 둠 */
    const leaveScreen = useCallback(() => {
        setMember(null);
        disconnectPantry();
    }, []);

    const load = useCallback(async (canSkip: boolean) => {
        const isOutdated = watchChanges();
        const result = await fetchApiBody<Partial<Member> & { ingredients?: string[] }>("/my");
        if (canSkip && isOutdated()) {
            return;
        }
        if (result.ok) {
            const { nickName = "", role = "ROLE_USER", favorites = [], ingredients = [], hasNewReaction = false } = result.data;
            setMember({ nickName, role, favorites, hasNewReaction });
            connectPantry(ingredients);
        } else if (result.status === 401) {
            leaveScreen();
        }
        setIsChecking(false);
    }, [leaveScreen]);

    const reload = useCallback(() => load(false), [load]);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void reload();
    }, [reload]);

    // 다른 탭에서 로그아웃했거나 로그인 기간이 끝났는지 화면으로 돌아올 때 다시 확인
    useEffect(() => {
        const refresh = () => {
            if (document.visibilityState === "visible") {
                void load(true);
            }
        };
        document.addEventListener("visibilitychange", refresh);
        return () => document.removeEventListener("visibilitychange", refresh);
    }, [load]);

    const toggleFavorite = useCallback(
        async (cocktailName: string) => {
            const isFavorite = !member?.favorites.includes(cocktailName);
            const apply = (shouldHave: boolean) =>
                setMember((now) => {
                    if (!now) {
                        return now;
                    }
                    const others = now.favorites.filter((name) => name !== cocktailName);
                    return { ...now, favorites: shouldHave ? [...others, cocktailName] : others };
                });

            apply(isFavorite);
            const result = await postApi("/my/favorite", { cocktailName, isFavorite });
            if (result.status === 401) {
                leaveScreen();
            } else if (!result.ok) {
                apply(!isFavorite);
            }
            return result.ok;
        },
        [member, leaveScreen],
    );

    const leave = useCallback(async (path: string) => {
        const result = await postApi(path);
        // 이미 로그인이 풀린 상태면 화면도 로그아웃으로 맞춤
        const isLeft = result.ok || result.status === 401;
        if (isLeft) {
            // 기억해 둔 응답에 내 글과 내가 누른 표시가 들어 있음
            clearApiCache();
            leaveScreen();
        }
        return isLeft;
    }, [leaveScreen]);

    const value = useMemo(
        () => ({
            isChecking,
            isLogin: member !== null,
            isEditor: member?.role === "ROLE_EDITOR" || member?.role === "ROLE_ADMIN",
            isAdmin: member?.role === "ROLE_ADMIN",
            member,
            reload,
            toggleFavorite,
            logout: () => leave("/logout"),
            withdraw: () => leave("/my/withdraw"),
        }),
        [isChecking, member, reload, toggleFavorite, leave],
    );

    return <LoginContext.Provider value={value}>{children}</LoginContext.Provider>;
};

export const useLoginContext = () => {
    const context = useContext(LoginContext);
    if (!context) {
        throw new Error("useLoginContext must be used within a LoginContextProvider");
    }
    return context;
};
