"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { RiHeart3Fill, RiHeart3Line, RiThumbUpFill, RiThumbUpLine } from "react-icons/ri";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { loginPathFromHere } from "@/app/(common)/loginPath";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import type { Recipe } from "../../recipe";

/** 좋아요와 찜. 누르면 바로 바뀌고 저장하지 못하면 되돌림 */
export default function ReactionButtons({ recipe }: { recipe: Recipe }) {
    const router = useRouter();
    const { isLogin } = useLoginContext();
    const [isOn, setIsOn] = useState({ LIKE: recipe.isLiked, FAVORITE: recipe.isFavorite });
    const [isFailed, setIsFailed] = useState(false);
    const likeCount = recipe.likeCount + Number(isOn.LIKE) - Number(recipe.isLiked);

    const toggle = async (type: "LIKE" | "FAVORITE") => {
        if (!isLogin) {
            router.push(loginPathFromHere("recipe"));
            return;
        }
        const next = !isOn[type];
        setIsOn((now) => ({ ...now, [type]: next }));
        const result = await postApi("/recipe/react", { id: recipe.id, type, isOn: next });
        setIsFailed(!result.ok);
        if (result.ok) {
            clearApiCache();
        } else {
            setIsOn((now) => ({ ...now, [type]: !next }));
        }
    };

    const LikeIcon = isOn.LIKE ? RiThumbUpFill : RiThumbUpLine;
    const FavoriteIcon = isOn.FAVORITE ? RiHeart3Fill : RiHeart3Line;

    return (
        <>
            <button
                type="button"
                aria-pressed={isOn.LIKE}
                className={`${uiTokenStyles.button.secondary} gap-2`}
                onClick={() => toggle("LIKE")}
            >
                <LikeIcon aria-hidden="true" className={`h-6 w-6 ${isOn.LIKE ? "text-seokganju" : ""}`} />
                좋아요 {likeCount}
            </button>
            <button
                type="button"
                aria-pressed={isOn.FAVORITE}
                className={`${uiTokenStyles.button.secondary} gap-2`}
                onClick={() => toggle("FAVORITE")}
            >
                <FavoriteIcon aria-hidden="true" className={`h-6 w-6 ${isOn.FAVORITE ? "text-seokganju" : ""}`} />찜
            </button>
            {isFailed && (
                <span role="alert" className="text-[15px] text-danger">
                    저장하지 못했어요
                </span>
            )}
        </>
    );
}
