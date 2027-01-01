"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiHeart3Fill, RiHeart3Line } from "react-icons/ri";
import { loginPathFromHere } from "@/app/(common)/loginPath";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { uiTokenStyles } from "./uiTokens";

interface FavoriteButtonProps {
    cocktailName: string;
    /** 카드에서는 그림 위에 얹는 아이콘만, 상세에서는 글자도 함께 보여 줌 */
    withLabel?: boolean;
}

export default function FavoriteButton({ cocktailName, withLabel = false }: FavoriteButtonProps) {
    const router = useRouter();
    const { isLogin, member, toggleFavorite } = useLoginContext();
    const [isFailed, setIsFailed] = useState(false);
    const isFavorite = member?.favorites.includes(cocktailName) ?? false;
    const Icon = isFavorite ? RiHeart3Fill : RiHeart3Line;

    const handleClick = async () => {
        if (!isLogin) {
            router.push(loginPathFromHere("favorite"));
            return;
        }
        setIsFailed(!(await toggleFavorite(cocktailName)));
    };

    return (
        <>
            <button
                type="button"
                aria-pressed={isFavorite}
                aria-label={withLabel ? undefined : `${cocktailName} 찜`}
                onClick={handleClick}
                className={
                    withLabel
                        ? `${uiTokenStyles.button.secondary} gap-2`
                        : "absolute right-1 top-1 flex h-11 w-11 items-center justify-center rounded-full text-ink hover:bg-white"
                }
            >
                <Icon aria-hidden="true" className={`h-6 w-6 ${isFavorite ? "text-seokganju" : ""}`} />
                {withLabel && "찜"}
            </button>
            {isFailed && (
                <span
                    role="alert"
                    className={`text-[15px] text-danger ${withLabel ? "" : "absolute left-2 top-2 bg-white px-2"}`}
                >
                    찜하지 못했어요
                </span>
            )}
        </>
    );
}
