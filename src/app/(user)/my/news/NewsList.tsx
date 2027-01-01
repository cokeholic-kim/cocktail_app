"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import type { IconType } from "react-icons";
import { RiChat3Line, RiGobletLine, RiHeart3Line, RiNotification3Line, RiReplyLine, RiShuffleLine, RiStarLine, RiThumbUpLine } from "react-icons/ri";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody, type FetchResult } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { timeLabel } from "@/app/(common)/timeLabel";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { newsPath, newsText, type News } from "./news";

interface NewsBox {
    news: News[];
    /** 목록을 만든 시각. 이때까지의 소식을 본 것으로 함 */
    checkedAt: string;
}

const ICONS: Record<News["type"], IconType> = {
    LIKE: RiThumbUpLine,
    FAVORITE: RiHeart3Line,
    COMMENT: RiChat3Line,
    MADE: RiGobletLine,
    REPLY: RiReplyLine,
    REMIX: RiShuffleLine,
    NOTE: RiStarLine,
};

/** 내 글에 생긴 반응과 내 댓글에 달린 답글. 열면 새 소식 표시가 사라짐 */
export default function NewsList() {
    const { reload } = useLoginContext();
    const [result, setResult] = useState<FetchResult<NewsBox> | null>(null);

    useEffect(() => {
        let ignore = false;
        const load = async () => {
            const loaded = await fetchApiBody<NewsBox>("/my/news");
            if (ignore) {
                return;
            }
            setResult(loaded);
            if (loaded.ok && loaded.data.news.some(({ isNew }) => isNew)) {
                await postApi("/my/news/seen", { checkedAt: loaded.data.checkedAt });
                await reload();
            }
        };
        void load();
        return () => {
            ignore = true;
        };
    }, [reload]);

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={`${uiTokenStyles.heading.page} mb-4`}>소식함</h1>
            {!result?.ok && <DataStateNotice state={result ? "error" : "loading"} pageLabel="소식" />}
            {result?.data?.news.length === 0 && (
                <NoticePanel
                    title="아직 새 소식이 없어요"
                    description="내 레시피나 노트에 반응이 생기거나 내 댓글에 답글이 달리면 여기에 모여요."
                >
                    <Link href="/recipes" className={uiTokenStyles.button.primary}>
                        모두의 레시피 보기
                    </Link>
                </NoticePanel>
            )}
            <ul className="max-w-3xl">
                {result?.data?.news.map((news, index) => {
                    const Icon = ICONS[news.type] ?? RiNotification3Line;
                    return (
                        <li key={index} className="border-b border-line">
                            <Link href={newsPath(news)} className="group flex gap-3.5 py-4">
                                <span
                                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-full ${news.isNew ? "bg-seokganju text-white" : "bg-okbit text-ink"}`}
                                >
                                    <Icon aria-hidden="true" className="h-6 w-6" />
                                </span>
                                <span className="min-w-0">
                                    <span className="block break-words font-semibold group-hover:text-seokganju">
                                        {newsText(news)}
                                    </span>
                                    {news.type !== "REMIX" && news.content && (
                                        <span className="mt-0.5 line-clamp-2 break-words">{news.content}</span>
                                    )}
                                    <span className="mt-0.5 block text-[15px] text-muted">
                                        {news.isNew && <span className="mr-2 font-semibold text-seokganju">새 소식</span>}
                                        {timeLabel(news.createdAt)}
                                    </span>
                                </span>
                            </Link>
                        </li>
                    );
                })}
            </ul>
        </div>
    );
}
