"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { DataStateNotice, NoticePanel, resolveListState } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath, storyEditPath } from "@/app/(common)/detailPaths";
import { fetchApiBody, type FetchResult } from "@/app/(common)/fetchUtils";
import { STATUS_LABELS, storyDate, type MyStory } from "../../story";

export default function MyStories() {
    // 저장한 직후에도 최신이어야 하고 계정마다 달라서 기억해 두는 useApiBody를 쓰지 않음
    const [result, setResult] = useState<FetchResult<MyStory[]> | null>(null);

    useEffect(() => {
        let ignore = false;
        void fetchApiBody<MyStory[]>("/story/mine").then((loaded) => {
            if (!ignore) {
                setResult(loaded);
            }
        });
        return () => {
            ignore = true;
        };
    }, []);

    const state = resolveListState(result);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="mb-6 flex flex-wrap items-center justify-between gap-3">
                <h1 className={uiTokenStyles.heading.page}>내가 쓴 글</h1>
                <Link href={storyEditPath()} className={uiTokenStyles.button.primary}>
                    새 글 쓰기
                </Link>
            </div>
            {state === "empty" ? (
                <NoticePanel title="아직 쓴 글이 없어요" description="다 쓰지 않아도 임시 저장해 두고 이어서 쓸 수 있어요." />
            ) : (
                <DataStateNotice state={state} pageLabel="내가 쓴 글" />
            )}
            <ul>
                {(result?.data ?? []).map(({ id, title, status, publishedAt }) => (
                    <li key={id} className="flex flex-wrap items-center gap-x-5 border-b border-line py-3">
                        <div className="min-w-0 flex-1 basis-60">
                            <p className="font-display text-lg font-semibold">{title || "제목 없는 글"}</p>
                            <p className="text-[15px] text-muted">
                                {[STATUS_LABELS[status], status === "PUBLISHED" && storyDate(publishedAt)]
                                    .filter(Boolean)
                                    .join(", ")}
                            </p>
                        </div>
                        {status === "PUBLISHED" && (
                            <Link
                                href={storyDetailPath(id)}
                                className={uiTokenStyles.button.text}
                                aria-label={`${title} 읽기`}
                            >
                                읽기
                            </Link>
                        )}
                        <Link
                            href={storyEditPath(id)}
                            className={uiTokenStyles.button.text}
                            aria-label={`${title || "제목 없는 글"} 고치기`}
                        >
                            고치기
                        </Link>
                    </li>
                ))}
            </ul>
        </div>
    );
}
