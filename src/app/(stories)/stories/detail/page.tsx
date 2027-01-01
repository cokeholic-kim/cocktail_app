"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useState } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import CommentSection from "@/app/(community)/CommentSection";
import type { Story, StorySummary } from "../../story";
import StoryArticle from "../../StoryArticle";
import StoryList from "../../StoryList";

const OTHER_COUNT = 3;

function CopyAddress() {
    const [message, setMessage] = useState("");

    const copy = async () => {
        try {
            await navigator.clipboard.writeText(window.location.href);
            setMessage("주소를 복사했어요.");
        } catch {
            setMessage("복사하지 못했어요. 주소창의 주소를 복사해 주세요.");
        }
    };

    return (
        <div className="flex flex-wrap items-center gap-4">
            <button type="button" className={uiTokenStyles.button.secondary} onClick={copy}>
                글 주소 복사
            </button>
            <p role="status">{message}</p>
        </div>
    );
}

function StoryDetail() {
    const id = Number(useSearchParams().get("id")) || 0;
    const result = useApiBody<Story>(`/story/getDetail?id=${id}`);
    const stories = useApiBody<StorySummary[]>("/story/getAll")?.data ?? [];
    const title = result?.data?.title;

    // 화면이 정적 파일이라 글마다 다른 제목은 글을 받은 뒤에 붙임
    useEffect(() => {
        if (title) {
            document.title = `${title} | 술래`;
        }
    }, [title]);

    if (!result?.ok) {
        return (
            <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                {result?.status === 400 ? (
                    <NoticePanel title="이 글을 찾지 못했어요" description="글을 내렸거나 주소가 잘못됐을 수 있어요.">
                        <Link href="/stories" className={uiTokenStyles.button.primary}>
                            다른 이야기 보기
                        </Link>
                    </NoticePanel>
                ) : (
                    <DataStateNotice state={result ? "error" : "loading"} pageLabel="이야기" />
                )}
            </div>
        );
    }

    return (
        <>
            <StoryArticle story={result.data} />
            <div className={`${uiTokenStyles.layout.gutter} pb-8`}>
                <div className="mx-auto max-w-[720px] border-t border-line pt-6">
                    <CopyAddress />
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
        <Suspense>
            <StoryDetail />
        </Suspense>
    );
}
