"use client";

import Link from "next/link";
import { useState } from "react";
import { DataStateNotice, resolveListState } from "@/app/(common)/components/dataStateNotice";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import type { StorySummary } from "../story";
import StoryCard from "../StoryCard";

const PAGE_SIZE = 12;

export default function StoriesContent() {
    const result = useApiBody<StorySummary[]>("/story/getAll");
    const { isEditor } = useLoginContext();
    const [count, setCount] = useState(PAGE_SIZE);
    const state = resolveListState(result);
    const [lead, ...others] = result?.data ?? [];

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="mb-7 flex flex-wrap items-center justify-between gap-3">
                <h1 className={uiTokenStyles.heading.page}>우리 술 이야기</h1>
                {isEditor && (
                    <Link href="/stories/mine" className={uiTokenStyles.button.secondary}>
                        내가 쓴 글
                    </Link>
                )}
            </div>
            <DataStateNotice
                state={state}
                pageLabel="이야기"
                message={state === "empty" ? "첫 이야기를 준비하고 있어요" : undefined}
            />
            {lead && <StoryCard isLead story={lead} />}
            {others.length > 0 && (
                <div className="mt-12 grid gap-x-6 gap-y-10 sm:grid-cols-2 md:grid-cols-3">
                    {others.slice(0, count).map((story) => (
                        <StoryCard key={story.id} story={story} />
                    ))}
                </div>
            )}
            {others.length > count && <LoadOnScroll onNear={() => setCount((now) => now + PAGE_SIZE)} />}
        </div>
    );
}
