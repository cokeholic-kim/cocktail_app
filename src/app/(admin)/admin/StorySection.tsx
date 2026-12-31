"use client";

import Link from "next/link";
import { useCallback, useEffect, useState } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath } from "@/app/(common)/detailPaths";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { bylineOf, type MyStory } from "@/app/(stories)/story";

/** 게시한 이야기를 내리거나 다시 보임. 내용은 쓴 사람만 고침 */
export default function StorySection() {
    const [stories, setStories] = useState<MyStory[] | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const load = useCallback(async () => {
        const result = await fetchApiBody<MyStory[]>("/admin/stories");
        if (result.ok) {
            setStories(result.data);
        } else {
            setMessage("이야기 목록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const setHidden = async ({ id, title }: MyStory, isHidden: boolean) => {
        const result = await postApi("/admin/story/hidden", { id, isHidden });
        setMessage(
            result.ok
                ? `‘${title}’ 글을 ${isHidden ? "내렸어요." : "다시 보이게 했어요."}`
                : "바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.",
        );
        if (result.ok) {
            clearApiCache();
            await load();
        }
    };

    return (
        <section aria-label="이야기" className="max-w-2xl">
            <h2 className={uiTokenStyles.heading.section}>이야기</h2>
            <p className="mt-1 text-muted">내린 글은 쓴 사람도 다시 게시할 수 없어요.</p>
            <p role="status" className="mt-3 min-h-[1.5em]">
                {message}
            </p>
            {stories?.length === 0 && <p className="text-muted">게시한 이야기가 없어요.</p>}
            <ul>
                {(stories ?? []).map((story) => {
                    const isHidden = story.status === "HIDDEN";
                    const action = isHidden ? "다시 보이기" : "내리기";
                    return (
                        <li key={story.id} className="flex min-h-[64px] items-center gap-4 border-b border-line py-2">
                            <span className="min-w-0 flex-1">
                                {isHidden ? (
                                    <span className="font-semibold">{story.title}</span>
                                ) : (
                                    <Link href={storyDetailPath(story.id)} className="font-semibold hover:text-seokganju">
                                        {story.title}
                                    </Link>
                                )}
                                <span className="block text-[15px] text-muted">
                                    {bylineOf(story)}
                                    {isHidden && ", 내린 글"}
                                </span>
                            </span>
                            <button
                                type="button"
                                className={`${uiTokenStyles.button.text} shrink-0`}
                                aria-label={`${story.title} ${action}`}
                                onClick={() => setHidden(story, !isHidden)}
                            >
                                {action}
                            </button>
                        </li>
                    );
                })}
            </ul>
        </section>
    );
}
