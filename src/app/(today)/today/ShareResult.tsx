"use client";

import Image from "next/image";
import { type RefObject, useRef, useState } from "react";
import { RiShareForwardLine } from "react-icons/ri";
import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { todayResultPath } from "@/app/(common)/detailPaths";
import { canUseShareSheet, openShareSheet, shareLink } from "@/app/(common)/shareLink";
import { drawShareCard, type ShareCard } from "./shareCard";

interface ShareResultProps {
    cocktail: Cocktail;
    sentence: string;
    /** 공유 그림에 담을 장면이 있는 곳 */
    stage: RefObject<HTMLDivElement | null>;
}

const canSendFile = (file: File) => canUseShareSheet() && (navigator.canShare?.({ files: [file] }) ?? false);

/** 결과를 그림이나 링크로 보내는 창 */
export default function ShareResult({ cocktail, sentence, stage }: ShareResultProps) {
    const dialog = useRef<HTMLDialogElement>(null);
    const [card, setCard] = useState<ShareCard | null>(null);
    const [message, setMessage] = useState("");

    const open = async () => {
        setMessage("");
        const scene = stage.current?.querySelector("svg");
        // 그림을 만들지 못해도 링크는 보낼 수 있음
        setCard(scene ? await drawShareCard(scene, cocktail, sentence).catch(() => null) : null);
        dialog.current?.showModal();
    };

    const sendPicture = async ({ file, src }: ShareCard) => {
        if (canSendFile(file) && (await openShareSheet({ files: [file] }))) {
            return;
        }
        const link = document.createElement("a");
        link.href = src;
        link.download = file.name;
        link.click();
        setMessage("그림을 저장했어요.");
    };

    const sendLink = async () => {
        const outcome = await shareLink(
            `달토끼가 골라 준 한 잔, ${cocktail.cocktailName}`,
            todayResultPath(cocktail.cocktailName)
        );
        if (outcome === "copied") {
            setMessage("링크를 복사했어요. 대화방에 붙여 넣어 보세요.");
        } else if (outcome === "failed") {
            setMessage("링크를 복사하지 못했어요.");
        }
    };

    return (
        <>
            <button type="button" className={`${uiTokenStyles.button.secondary} gap-2`} onClick={open}>
                <RiShareForwardLine aria-hidden="true" className="h-6 w-6" />
                결과 공유
            </button>
            <dialog
                ref={dialog}
                aria-labelledby="share-result-title"
                className="m-auto w-[min(420px,calc(100vw-24px))] rounded-md p-[18px] text-ink backdrop:bg-ink/70"
                // 바깥을 누르면 닫음. 안쪽을 누르면 target이 안쪽 요소임
                onClick={(event) => event.target === event.currentTarget && event.currentTarget.close()}
            >
                <h2 id="share-result-title" className={`${uiTokenStyles.heading.section} mb-3`}>
                    내 한 잔 자랑하기
                </h2>
                {card && (
                    <Image
                        src={card.src}
                        alt={`${sentence}, ${cocktail.cocktailName}`}
                        width={1080}
                        height={1350}
                        className="mx-auto mb-3 h-auto max-h-[50dvh] w-auto rounded-md border border-line"
                    />
                )}
                <div className="grid auto-cols-fr grid-flow-col gap-2.5">
                    {card && (
                        <button
                            type="button"
                            className={`${uiTokenStyles.button.primary} !px-2`}
                            onClick={() => sendPicture(card)}
                        >
                            {canSendFile(card.file) ? "그림 보내기" : "그림 저장"}
                        </button>
                    )}
                    <button type="button" className={`${uiTokenStyles.button.secondary} !px-2`} onClick={sendLink}>
                        {card && canUseShareSheet() ? "링크 보내기" : "링크 복사"}
                    </button>
                </div>
                <p role="status" className="mt-2 min-h-6 text-center text-[15px]">
                    {message}
                </p>
                <form method="dialog" className="text-center">
                    <button className={uiTokenStyles.button.text}>닫기</button>
                </form>
            </dialog>
        </>
    );
}
