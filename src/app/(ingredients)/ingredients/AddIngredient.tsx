"use client";

import { useState } from "react";
import NewIngredientForm from "@/app/(cocktails)/cocktails/(swiperpage)/(newIngredient)/NewIngredientForm";
import Dialog from "@/app/(common)/components/Dialog";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

/** 로그인한 사람에게 보이는 재료 등록 단추와 등록 창 */
export default function AddIngredient() {
    const [isOpen, setIsOpen] = useState(false);

    return (
        <>
            <button type="button" className={uiTokenStyles.button.secondary} onClick={() => setIsOpen(true)}>
                새 재료 등록
            </button>
            {isOpen && (
                <Dialog label="새 재료 등록" onClose={() => setIsOpen(false)}>
                    <NewIngredientForm setNewIngredientPage={setIsOpen} />
                </Dialog>
            )}
        </>
    );
}
