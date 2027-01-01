"use client";

import { type ReactNode, useState } from "react";
import { usePageTitle } from "../usePageTitle";
import { uiTokenStyles } from "./uiTokens";

const ID = "first-content";
const STYLE = [
    uiTokenStyles.layout.gutter,
    "py-10 empty:hidden [&_a]:underline [&_a]:underline-offset-4 [&_li]:py-1 [&_ol]:list-decimal [&_ol]:pl-6 [&_p]:mt-2 [&_p]:max-w-[40em]",
    "[&_h1]:font-display [&_h1]:text-[34px] [&_h1]:font-semibold [&_h1]:leading-tight md:[&_h1]:text-5xl",
    "[&_h2]:mb-2 [&_h2]:mt-8 [&_h2]:font-display [&_h2]:text-[22px] [&_h2]:font-semibold",
].join(" ");

/** 상세 화면의 빈 자리. 서버가 이 id를 찾아 글의 본문과 제목(data-title)을 넣어서, 화면을 그리기 전이나 스크립트 없이도 읽을 수 있음 */
export function FirstContentSlot() {
    return <div id={ID} className={STYLE} />;
}

function readFirstContent() {
    const slot = typeof document === "undefined" ? null : document.getElementById(ID);
    return { html: slot?.innerHTML ?? "", title: slot?.dataset.title };
}

/** 내용을 불러오는 동안 서버가 넣어 준 본문과 제목을 계속 보여 줌. 본문이 없으면 children */
export function FirstContent({ children }: { children: ReactNode }) {
    // 첫 화면을 바꾸기 직전이라 서버가 넣은 본문이 아직 문서에 있음
    const [{ html, title }] = useState(readFirstContent);
    usePageTitle(title);

    return html ? <div id={ID} className={STYLE} dangerouslySetInnerHTML={{ __html: html }} /> : children;
}
