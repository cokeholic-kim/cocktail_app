"use client";

import Image from "next/image";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import PhotoButton from "@/app/(common)/components/PhotoButton";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath, storyEditPath } from "@/app/(common)/detailPaths";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import type { Story, StoryBlock, StoryStatus } from "../../story";
import StoryArticle from "../../StoryArticle";
import StoryBodyEditor from "./StoryBodyEditor";
import { toBlocks, toDoc } from "./storyDoc";

const SAVE_ERRORS: Record<number, string> = {
    401: "로그인이 끝났어요. 이 화면을 그대로 두고 새 탭에서 로그인한 뒤 다시 저장해 주세요.",
    403: "에디터만 저장할 수 있어요. 글을 복사해 두고 관리자에게 확인해 주세요.",
    701: "이 글을 찾지 못했어요. 다른 곳에서 지웠을 수 있어요.",
    703: "글이 너무 길어요. 문단을 나누거나 줄여 주세요.",
    705: "지금은 등록되지 않은 술이나 칵테일 카드가 있어요. 그 카드를 빼고 다시 저장해 주세요.",
    706: "쓸 수 없는 사진이 있어요. 사진을 빼고 다시 올려 주세요.",
};

export default function StoryEditor({ story }: { story: Story | null }) {
    const router = useRouter();
    const { member } = useLoginContext();
    const [id, setId] = useState(story?.id);
    const [status, setStatus] = useState<StoryStatus>(story?.status ?? "DRAFT");
    const [title, setTitle] = useState(story?.title ?? "");
    const [summary, setSummary] = useState(story?.summary ?? "");
    const [coverPath, setCoverPath] = useState(story?.coverPath ?? null);
    // 편집기를 거친 모양으로 맞춰 두어야 고치지 않은 글을 고친 글로 보지 않음
    const [initialBlocks] = useState(() => toBlocks(toDoc(story?.blocks ?? [])));
    const [blocks, setBlocks] = useState<StoryBlock[]>(initialBlocks);
    const barRef = useRef<HTMLDivElement>(null);
    const [barHeight, setBarHeight] = useState(0);
    const [isPreview, setIsPreview] = useState(false);
    const [isSaving, setIsSaving] = useState(false);
    const [isAskingDelete, setIsAskingDelete] = useState(false);
    const [notice, setNotice] = useState<{ text: string; isError: boolean } | null>(null);

    const content = JSON.stringify([title, summary, coverPath, blocks]);
    const [savedContent, setSavedContent] = useState(content);
    const isChanged = content !== savedContent;

    useEffect(() => {
        if (!isChanged) {
            return;
        }
        const warn = (event: BeforeUnloadEvent) => event.preventDefault();
        // 메뉴 같은 화면 안의 링크는 beforeunload가 생기지 않아 누를 때 따로 물어봄
        const askBeforeLink = (event: MouseEvent) => {
            const link = event.target instanceof Element ? event.target.closest("a[href]") : null;
            const isLeaving = link && link.getAttribute("target") !== "_blank" && !event.ctrlKey && !event.metaKey;
            if (isLeaving && !window.confirm("저장하지 않은 내용이 있어요. 저장하지 않고 나갈까요?")) {
                event.preventDefault();
                event.stopPropagation();
            }
        };
        window.addEventListener("beforeunload", warn);
        document.addEventListener("click", askBeforeLink, true);
        return () => {
            window.removeEventListener("beforeunload", warn);
            document.removeEventListener("click", askBeforeLink, true);
        };
    }, [isChanged]);

    // 저장 줄은 안내가 뜨거나 화면이 좁으면 높아지므로, 도구 모음이 그 바로 아래에 붙도록 높이를 잼
    useEffect(() => {
        const bar = barRef.current;
        if (!bar) {
            return;
        }
        const observer = new ResizeObserver(() => setBarHeight(bar.offsetHeight));
        observer.observe(bar);
        return () => observer.disconnect();
    }, []);

    const save = async (isPublished: boolean) => {
        if (isPublished && (!title.trim() || blocks.length === 0)) {
            setNotice({ text: "제목과 본문을 써야 게시할 수 있어요.", isError: true });
            return;
        }
        setIsSaving(true);
        setNotice(null);
        const result = await postApi<{ id: number; status: StoryStatus }>("/story/save", {
            id: id ?? null,
            title,
            summary,
            coverPath,
            blocks,
            isPublished,
        });
        setIsSaving(false);
        if (!result.ok || !result.body) {
            setNotice({ text: SAVE_ERRORS[result.code] ?? "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.", isError: true });
            return;
        }
        clearApiCache();
        setSavedContent(content);
        setId(result.body.id);
        setStatus(result.body.status);
        // 새로고침해도 이어서 쓸 수 있게 주소에 글 번호를 붙임
        window.history.replaceState(null, "", storyEditPath(result.body.id));
        const saved = { DRAFT: "임시 저장했어요.", PUBLISHED: "게시했어요.", HIDDEN: "저장했어요." }[result.body.status];
        setNotice({ text: status === "PUBLISHED" && !isPublished ? "글을 내렸어요. 임시 저장으로 남아 있어요." : saved, isError: false });
    };

    const remove = async () => {
        const result = await postApi("/story/delete", { id });
        if (!result.ok) {
            setNotice({ text: "지우지 못했어요. 잠시 뒤 다시 시도해 주세요.", isError: true });
            return;
        }
        clearApiCache();
        setSavedContent(content);
        router.push("/stories/mine");
    };

    return (
        <>
            <div ref={barRef} className={`${uiTokenStyles.layout.gutter} sticky top-0 z-10 border-b border-line bg-white py-3`}>
                <div className="mx-auto flex max-w-[820px] flex-wrap items-center gap-2">
                    <button
                        type="button"
                        aria-pressed={isPreview}
                        className={uiTokenStyles.button.secondary}
                        onClick={() => setIsPreview(!isPreview)}
                    >
                        {isPreview ? "이어서 쓰기" : "미리 보기"}
                    </button>
                    <span className="flex-1" />
                    {status !== "HIDDEN" && (
                        <button
                            type="button"
                            className={uiTokenStyles.button.secondary}
                            disabled={isSaving}
                            onClick={() => save(false)}
                        >
                            {status === "PUBLISHED" ? "글 내리기" : "임시 저장"}
                        </button>
                    )}
                    <button type="button" className={uiTokenStyles.button.primary} disabled={isSaving} onClick={() => save(true)}>
                        {{ DRAFT: "게시하기", PUBLISHED: "고친 내용 게시", HIDDEN: "저장" }[status]}
                    </button>
                </div>
                <p
                    role={notice?.isError ? "alert" : "status"}
                    className={`mx-auto max-w-[820px] text-[15px] ${notice ? "mt-2" : ""} ${notice?.isError ? "text-danger" : ""}`}
                >
                    {notice?.text}
                    {notice && !notice.isError && status === "PUBLISHED" && id !== undefined && (
                        <Link href={storyDetailPath(id)} className="ml-3 underline underline-offset-4">
                            글 보러 가기
                        </Link>
                    )}
                </p>
            </div>
            {isPreview && (
                <StoryArticle
                    story={{
                        title,
                        summary,
                        coverPath,
                        blocks,
                        author: member?.nickName ?? null,
                        publishedAt: story?.publishedAt ?? new Date().toISOString(),
                    }}
                />
            )}
            {/* 미리 보기를 닫았을 때 커서와 되돌리기 기록이 남도록 지우지 않고 숨김 */}
            <div hidden={isPreview}>
                <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-6`}>
                    <div className="mx-auto max-w-[820px] space-y-7">
                        <h1 className={uiTokenStyles.heading.page}>{id === undefined ? "새 글 쓰기" : "글 고치기"}</h1>
                        {status === "HIDDEN" && (
                            <p className="rounded-md bg-okbit px-4 py-3">
                                관리자가 내린 글이에요. 고칠 수는 있지만 다시 보이게 하는 일은 관리자만 할 수 있어요.
                            </p>
                        )}
                        <TextField
                            label="제목"
                            name="title"
                            maxLength={100}
                            autoComplete="off"
                            value={title}
                            onChange={(event) => setTitle(event.target.value)}
                        />
                        <TextField
                            label="한 줄 소개"
                            name="summary"
                            maxLength={200}
                            autoComplete="off"
                            placeholder="목록과 카카오톡 미리보기에 보여요"
                            value={summary}
                            onChange={(event) => setSummary(event.target.value)}
                        />
                        <div role="group" aria-label="대표 사진">
                            <p className="mb-1.5 font-semibold">대표 사진</p>
                            {coverPath && (
                                <Image
                                    src={coverPath}
                                    alt="고른 대표 사진"
                                    width={1280}
                                    height={853}
                                    className="mb-3 aspect-[3/2] w-full max-w-[420px] rounded-md bg-okbit object-cover"
                                />
                            )}
                            <div className="flex flex-wrap items-start gap-4">
                                <PhotoButton label={coverPath ? "사진 바꾸기" : "사진 고르기"} onUploaded={setCoverPath} />
                                {coverPath && (
                                    <button type="button" className={uiTokenStyles.button.text} onClick={() => setCoverPath(null)}>
                                        대표 사진 빼기
                                    </button>
                                )}
                            </div>
                        </div>
                        <div>
                            <p className="mb-1.5 font-semibold">본문</p>
                            <StoryBodyEditor initialBlocks={initialBlocks} onChange={setBlocks} stickyTop={barHeight} />
                        </div>
                        {id !== undefined && (
                            <div className="border-t border-line pt-6">
                                {isAskingDelete ? (
                                    <div role="group" aria-label="글 지우기 확인">
                                        <p className="mb-3">글과 글에 넣은 사진이 바로 지워지고 되돌릴 수 없어요.</p>
                                        <div className="flex flex-wrap gap-3">
                                            <button type="button" className={uiTokenStyles.button.primary} onClick={remove}>
                                                글 지우기
                                            </button>
                                            <button
                                                type="button"
                                                className={uiTokenStyles.button.secondary}
                                                onClick={() => setIsAskingDelete(false)}
                                            >
                                                그만두기
                                            </button>
                                        </div>
                                    </div>
                                ) : (
                                    <button type="button" className={uiTokenStyles.button.text} onClick={() => setIsAskingDelete(true)}>
                                        이 글 지우기
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            </div>
        </>
    );
}
