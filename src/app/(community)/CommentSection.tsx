"use client";

import { useSearchParams } from "next/navigation";
import { useCallback, useEffect, useRef, useState } from "react";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import { DataStateNotice } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import LoginLink from "@/app/(common)/components/LoginLink";
import MemberLink from "@/app/(common)/components/MemberLink";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import { timeLabel } from "@/app/(common)/timeLabel";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import { communityErrorMessage } from "@/app/(recipes)/recipe";
import TastingForm from "@/app/(tasting)/TastingForm";
import CommentForm from "./CommentForm";
import ReportButton from "./ReportButton";

type CommentKind = "MADE" | "COMMENT";

export type CommentTarget =
    | { target: "RECIPE"; recipeId: number }
    | { target: "COCKTAIL"; cocktailName: string }
    | { target: "STORY"; storyId: number }
    | { target: "DRINK"; drinkId: number }
    | { target: "NOTE"; noteId: number };

interface Comment {
    id: number;
    nickName: string;
    content: string;
    isMine: boolean;
    /** 신고로 가려져 쓴 사람에게만 보임 */
    isHidden: boolean;
    createdAt: number;
    replies: Comment[];
}

const KINDS: Record<CommentKind, { label: string; inputLabel: string; placeholder: string; empty: string; maxLength: number }> = {
    MADE: {
        label: "만들어 봤어요",
        inputLabel: "모두에게 남기는 소감",
        placeholder: "맛은 어땠나요? 바꿔 본 재료가 있으면 알려 주세요.",
        empty: "아직 남긴 소감이 없어요. 첫 소감을 남겨 보세요.",
        maxLength: 200,
    },
    COMMENT: {
        label: "댓글",
        inputLabel: "댓글 쓰기",
        placeholder: "궁금한 점이나 느낀 점을 남겨 보세요.",
        empty: "아직 댓글이 없어요. 첫 댓글을 남겨 보세요.",
        maxLength: 500,
    },
};

interface CommentSectionProps {
    target: CommentTarget;
    kinds: CommentKind[];
    /** 정해 두지 않으면 받는 글의 종류를 제목으로 씀 */
    title?: string;
    description?: string;
    /** 읽는 글처럼 가운데로 모은 화면에 맞출 때 */
    isCentered?: boolean;
}

/** 만들어 본 소감과 댓글. 두 가지를 모두 받는 글이면 단추로 하나씩 골라 봄. 소식함에서 오면(reaction) 그 반응이 있는 자리를 보여 줌 */
export default function CommentSection({ target, kinds, title, description, isCentered = false }: CommentSectionProps) {
    const { isLogin } = useLoginContext();
    const reaction = useSearchParams().get("reaction");
    const requested = kinds.find((value) => value === reaction);
    const [kind, setKind] = useState(requested ?? kinds[0]);
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (requested) {
            sectionRef.current?.scrollIntoView();
        }
    }, [requested]);

    return (
        <section ref={sectionRef} id="reaction" aria-label="반응" className={`scroll-mt-4 bg-okbit ${uiTokenStyles.layout.gutter} py-10 md:py-14`}>
            <div className={isCentered ? "mx-auto max-w-[720px]" : "max-w-2xl"}>
                <h2 className={`${uiTokenStyles.heading.section} mb-3`}>{title ?? (kinds.length > 1 ? "반응" : KINDS[kind].label)}</h2>
                {description && <p className="mb-4">{description}</p>}
                {kinds.length > 1 && (
                    <div className="mb-5">
                        <FilterGroup
                            label="보기"
                            options={kinds.map((value) => ({ value, label: KINDS[value].label }))}
                            selected={kind}
                            onSelect={(value) => setKind(value as CommentKind)}
                        />
                    </div>
                )}
                {kind === "MADE" && isLogin && (target.target === "RECIPE" || target.target === "COCKTAIL") && (
                    <div className="mb-4">
                        <TastingForm target={target} />
                    </div>
                )}
                <CommentList key={kind} target={target} kind={kind} />
            </div>
        </section>
    );
}

interface CommentListProps {
    target: CommentTarget;
    kind: CommentKind;
    /** 내가 쓰거나 지워서 늘거나 준 수 */
    onCountChange?: (change: number) => void;
}

/** 쓰는 칸과 이미 달린 글 */
export function CommentList({ target, kind, onCountChange }: CommentListProps) {
    const query = new URLSearchParams([...Object.entries(target).map(([name, value]) => [name, String(value)]), ["kind", kind]]).toString();
    const { isLogin, member } = useLoginContext();
    const [comments, setComments] = useState<Comment[] | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [isFailed, setIsFailed] = useState(false);
    const { inputLabel, placeholder, empty, maxLength } = KINDS[kind];

    const load = useCallback(
        async (before: number | null) => {
            const result = await fetchApiBody<{ comments: Comment[]; hasMore: boolean }>(
                `/comment/getAll?${query}${before === null ? "" : `&before=${before}`}`,
            );
            setIsFailed(!result.ok);
            if (result.ok) {
                setComments((now) => {
                    const shown = before === null ? [] : (now ?? []);
                    const ids = new Set(shown.map(({ id }) => id));
                    return [...shown, ...result.data.comments.filter(({ id }) => !ids.has(id))];
                });
            }
            setHasMore(result.ok && result.data.hasMore);
        },
        [query],
    );

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load(null);
    }, [load]);

    const write = async (content: string, parentId?: number) => {
        const result = await postApi<{ id: number }>("/comment/save", { ...target, kind, content, parentId });
        if (!result.ok || !result.body) {
            return communityErrorMessage(result.code);
        }
        clearApiCache();
        onCountChange?.(1);
        const written: Comment = {
            id: result.body.id,
            nickName: member?.nickName ?? "",
            content,
            isMine: true,
            isHidden: false,
            createdAt: Date.now() / 1000,
            replies: [],
        };
        setComments((now) =>
            parentId === undefined
                ? [written, ...(now ?? [])]
                : (now ?? []).map((item) => (item.id === parentId ? { ...item, replies: [...item.replies, written] } : item)),
        );
        return null;
    };

    const remove = async (id: number) => {
        const result = await postApi("/comment/delete", { id });
        if (result.ok) {
            clearApiCache();
            // 댓글을 지우면 달린 답글도 함께 지워짐
            onCountChange?.(-1 - (comments?.find((item) => item.id === id)?.replies.length ?? 0));
            setComments((now) =>
                (now ?? [])
                    .filter((item) => item.id !== id)
                    .map((item) => ({ ...item, replies: item.replies.filter((reply) => reply.id !== id) })),
            );
        }
        return result.ok;
    };

    return (
        <div className="rounded-md bg-white p-4 md:p-5">
            {isLogin ? (
                <CommentForm
                    label={inputLabel}
                    placeholder={placeholder}
                    submitLabel="남기기"
                    maxLength={maxLength}
                    onSubmit={(content) => write(content)}
                />
            ) : (
                <LoginLink reason="recipe" className={`${uiTokenStyles.button.secondary} w-full`}>
                    로그인하고 남기기
                </LoginLink>
            )}
            <div className="mt-5 border-t border-line pt-4">
                {comments === null && !isFailed && <DataStateNotice state="loading" pageLabel="반응" />}
                {comments?.length === 0 && !isFailed && <p className="text-muted">{empty}</p>}
                <ul>
                    {comments?.map((comment) => (
                        <CommentItem
                            key={comment.id}
                            comment={comment}
                            onRemove={remove}
                            onReply={kind === "COMMENT" && isLogin ? (content) => write(content, comment.id) : undefined}
                        />
                    ))}
                </ul>
                {isFailed && (
                    <p role="alert" className="flex flex-wrap items-center gap-x-4 text-danger">
                        반응을 불러오지 못했어요.
                        <button
                            type="button"
                            className={uiTokenStyles.button.text}
                            onClick={() => load(comments?.at(-1)?.id ?? null)}
                        >
                            다시 불러오기
                        </button>
                    </p>
                )}
                {hasMore && comments && <LoadOnScroll key={comments.length} onNear={() => load(comments.at(-1)?.id ?? null)} />}
            </div>
        </div>
    );
}

interface CommentItemProps {
    comment: Comment;
    onRemove: (id: number) => Promise<boolean>;
    /** 답글을 달 수 있을 때만 있음 */
    onReply?: (content: string) => Promise<string | null>;
}

function CommentItem({ comment, onRemove, onReply }: CommentItemProps) {
    const [isReplying, setIsReplying] = useState(false);

    return (
        <li className="border-b border-line py-4 first:pt-0 last:border-b-0 last:pb-0">
            <p className="flex flex-wrap items-baseline gap-x-2.5">
                <MemberLink nickName={comment.nickName} />
                <span className="text-[15px] text-muted">{timeLabel(comment.createdAt)}</span>
            </p>
            {comment.isHidden && (
                <p className="mt-1 text-[15px] text-danger">신고로 가려졌어요. 관리자가 확인할 때까지 나에게만 보여요.</p>
            )}
            <p className="mt-1 whitespace-pre-line break-words">{comment.content}</p>
            <div className="flex flex-wrap items-center gap-x-5">
                {onReply && !isReplying && (
                    <button
                        type="button"
                        className={`${uiTokenStyles.button.text} text-[15px]`}
                        onClick={() => setIsReplying(true)}
                    >
                        답글
                    </button>
                )}
                {comment.isMine ? (
                    <ConfirmButton
                        label="지우기"
                        question={comment.replies.length > 0 ? "달린 답글도 함께 지워지고 되돌릴 수 없어요." : "지우면 되돌릴 수 없어요."}
                        confirmLabel="글 지우기"
                        onConfirm={() => onRemove(comment.id)}
                        className={`${uiTokenStyles.button.text} text-[15px]`}
                    />
                ) : (
                    <ReportButton target={{ commentId: comment.id }} />
                )}
            </div>
            {onReply && isReplying && (
                <div className="mt-2 pl-4">
                    <CommentForm
                        label={`${comment.nickName} 님에게 답글`}
                        submitLabel="답글 남기기"
                        maxLength={KINDS.COMMENT.maxLength}
                        onCancel={() => setIsReplying(false)}
                        onSubmit={async (content) => {
                            const failure = await onReply(content);
                            if (failure === null) {
                                setIsReplying(false);
                            }
                            return failure;
                        }}
                    />
                </div>
            )}
            {comment.replies.length > 0 && (
                <ul className="mt-3 border-l-[3px] border-okbit pl-4">
                    {comment.replies.map((reply) => (
                        <CommentItem key={reply.id} comment={reply} onRemove={onRemove} />
                    ))}
                </ul>
            )}
        </li>
    );
}
