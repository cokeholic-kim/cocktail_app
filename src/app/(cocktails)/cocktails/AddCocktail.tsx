"use client";

import { useState } from "react";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import Dialog from "@/app/(common)/components/Dialog";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import AddCocktailSwiper from "./AddCocktailSwiper";

/** 로그인한 사람에게 보이는 칵테일 등록 단추와 등록 창 */
export default function AddCocktail() {
    const [isOpen, setIsOpen] = useState(false);
    const glass = useApiBody<string[]>("/cocktail/glass");
    const method = useApiBody<string[]>("/cocktail/method");
    const ingredients = useApiBody<Ingredient[]>("/ingredient/getAll");

    if ([glass, method, ingredients].some((result) => result?.ok === false)) {
        return (
            <p role="status" className="text-danger">
                칵테일 등록에 필요한 정보를 불러오지 못했어요.
            </p>
        );
    }

    const isReady = glass?.ok && method?.ok && ingredients?.ok;

    return (
        <>
            <button
                type="button"
                disabled={!isReady}
                className={uiTokenStyles.button.secondary}
                onClick={() => setIsOpen(true)}
            >
                내 칵테일 등록
            </button>
            {isOpen && isReady && (
                <Dialog label="내 칵테일 등록" onClose={() => setIsOpen(false)}>
                    <AddCocktailSwiper glass={glass.data} method={method.data} ingredients={ingredients.data} />
                </Dialog>
            )}
        </>
    );
}
