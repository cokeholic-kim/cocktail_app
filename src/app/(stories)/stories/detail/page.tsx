"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { FirstContent, FirstContentSlot } from "@/app/(common)/components/FirstContent";
import ShareButton from "@/app/(common)/components/ShareButton";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath } from "@/app/(common)/detailPaths";
import { useApiBody } from "@/app/(common)/useApiBody";
import { usePageTitle } from "@/app/(common)/usePageTitle";
import CommentSection from "@/app/(community)/CommentSection";
import type { Story, StorySummary } from "../../story";
import StoryArticle from "../../StoryArticle";
import StoryList from "../../StoryList";

const OTHER_COUNT = 3;

function StoryDetail() {
    const id = Number(useSearchParams().get("id")) || 0;
    const result = useApiBody<Story>(`/story/getDetail?id=${id}`);
    const stories = useApiBody<StorySummary[]>("/story/getAll")?.data ?? [];
    usePageTitle(result?.data?.title);

    if (!result) {
        return (
            <FirstContent>
                <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                    <DataStateNotice state="loading" pageLabel="이야기" />
                </div>
            </FirstContent>
        );
    }

    if (!result.ok) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                {result.status === 400 ? (
                    <NoticePanel title="이 글을 찾지 못했어요" description="글을 내렸거나 주소가 잘못됐을 수 있어요.">
                        <Link href="/stories" className={uiTokenStyles.button.primary}>
                            다른 이야기 보기
                        </Link>
                    </NoticePanel>
                ) : (
                    <DataStateNotice state="error" pageLabel="이야기" />
                )}
            </div>
        );
    }

    return (
        <>
            <StoryArticle story={result.data} />
            <div className={`${uiTokenStyles.layout.gutter} pb-8`}>
                <div className="mx-auto flex max-w-[720px] flex-wrap items-center gap-3 border-t border-line pt-6">
                    <ShareButton title={result.data.title} path={storyDetailPath(id)} />
                </div>
            </div>
            <CommentSection key={id} isCentered target={{ target: "STORY", storyId: id }} kinds={["COMMENT"]} />
            <StoryList title="다른 이야기" stories={stories.filter((story) => story.id !== id).slice(0, OTHER_COUNT)} />
        </>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function StoryDetailPage() {
    return (
        <Suspense fallback={<FirstContentSlot />}>
            <StoryDetail />
        </Suspense>
    );
}
