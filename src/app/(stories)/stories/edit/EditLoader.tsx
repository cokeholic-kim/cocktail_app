"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { DataStateNotice, NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody, type FetchResult } from "@/app/(common)/fetchUtils";
import type { Story } from "../../story";
import StoryEditor from "./StoryEditor";

/** 고칠 글을 받아 편집기를 엶. 주소에 글 번호가 없으면 새 글 */
export default function EditLoader() {
    const idInUrl = useSearchParams().get("id");
    // 새 글을 저장하면 편집기가 주소에 번호를 붙이는데, 그때 쓰던 화면을 다시 열지 않도록 처음 값만 씀
    const [id] = useState(idInUrl);
    const [result, setResult] = useState<FetchResult<Story> | null>(null);

    useEffect(() => {
        if (id === null) {
            return;
        }
        let ignore = false;
        void fetchApiBody<Story>(`/story/mine/detail?id=${encodeURIComponent(id)}`).then((loaded) => {
            if (!ignore) {
                setResult(loaded);
            }
        });
        return () => {
            ignore = true;
        };
    }, [id]);

    if (id === null) {
        return <StoryEditor story={null} />;
    }
    if (result?.ok) {
        return <StoryEditor story={result.data} />;
    }
    return (
        <div className={`${uiTokenStyles.layout.gutter} py-10`}>
            {result?.status === 400 ? (
                <NoticePanel title="고칠 글을 찾지 못했어요" description="자기가 쓴 글만 고칠 수 있어요.">
                    <Link href="/stories/mine" className={uiTokenStyles.button.primary}>
                        내가 쓴 글 보기
                    </Link>
                </NoticePanel>
            ) : (
                <DataStateNotice state={result ? "error" : "loading"} pageLabel="글" />
            )}
        </div>
    );
}
