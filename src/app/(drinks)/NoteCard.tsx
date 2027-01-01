"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { type ReactNode, useState } from "react";
import { RiChat3Line, RiThumbUpFill, RiThumbUpLine } from "react-icons/ri";
import MemberLink from "@/app/(common)/components/MemberLink";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { loginPathFromHere } from "@/app/(common)/loginPath";
import { postApi } from "@/app/(common)/memberApi";
import { timeLabel } from "@/app/(common)/timeLabel";
import { clearApiCache } from "@/app/(common)/useApiBody";
import { CommentList } from "@/app/(community)/CommentSection";
import ReportButton from "@/app/(community)/ReportButton";
import { useLoginContext } from "@/app/(context)/LoginContext";
import BottleDrawing from "./BottleDrawing";
import { drinkDetailPath, FLAVORS, WAYS, type Note } from "./drink";
import Stars from "./Stars";

interface NoteCardProps {
    note: Note;
    /** 여러 술의 노트를 모은 목록에서 어느 술인지 함께 보여 줌 */
    showDrink?: boolean;
    /** 처음부터 댓글을 펼쳐 둠 */
    isOpen?: boolean;
    /** 내 노트에 붙이는 단추 */
    children?: ReactNode;
}

const ACTION_STYLE = "inline-flex min-h-[44px] items-center gap-1.5 text-[15px]";

/** 테이스팅 노트 하나. 공감하고, 댓글을 펼쳐 이야기를 나눔 */
export default function NoteCard({ note, showDrink = false, isOpen = false, children }: NoteCardProps) {
    const router = useRouter();
    const { isLogin } = useLoginContext();
    const [isLiked, setIsLiked] = useState(note.isLiked);
    const [isShowingComments, setIsShowingComments] = useState(isOpen);
    const [commentCount, setCommentCount] = useState(note.commentCount);
    const [isFailed, setIsFailed] = useState(false);
    const likeCount = note.likeCount + Number(isLiked) - Number(note.isLiked);
    const LikeIcon = isLiked ? RiThumbUpFill : RiThumbUpLine;

    const like = async () => {
        if (!isLogin) {
            router.push(loginPathFromHere("note"));
            return;
        }
        const next = !isLiked;
        setIsLiked(next);
        const result = await postApi("/note/like", { id: note.id, isOn: next });
        setIsFailed(!result.ok);
        if (result.ok) {
            clearApiCache();
        } else {
            setIsLiked(!next);
        }
    };

    return (
        <article aria-label={`${note.nickName} 님의 ${note.drinkName} 노트`} className="min-w-0">
            {showDrink && (
                <Link href={drinkDetailPath(note.drinkId)} className="group mb-2 inline-flex items-center gap-2.5">
                    <span className="flex h-14 w-11 items-center justify-center rounded-md bg-okbit text-ink">
                        <BottleDrawing kind={note.drinkKind} id={note.drinkId} className="h-12 w-auto" />
                    </span>
                    <span className={`${uiTokenStyles.card.title} min-w-0 break-words group-hover:text-seokganju`}>{note.drinkName}</span>
                </Link>
            )}
            <p className="flex flex-wrap items-center gap-x-2.5">
                <Stars rating={note.rating} />
                <MemberLink nickName={note.nickName} />
                <span className="text-[15px] text-muted">{timeLabel(note.createdAt)}</span>
            </p>
            {note.isHidden && (
                <p className="mt-1 text-[15px] text-danger">신고로 가려졌어요. 관리자가 확인할 때까지 나에게만 보여요.</p>
            )}
            {(note.flavors.length > 0 || note.way) && (
                <p className="mt-2 flex flex-wrap gap-1.5 text-[15px]">
                    {note.way && <span className="rounded-full bg-noerok px-3 py-0.5 text-white">{WAYS[note.way] ?? note.way}</span>}
                    {note.flavors.map((flavor) => (
                        <span key={flavor} className="rounded-full bg-okbit px-3 py-0.5">
                            {FLAVORS[flavor] ?? flavor}
                        </span>
                    ))}
                </p>
            )}
            {note.content && <p className="mt-2 whitespace-pre-line break-words">{note.content}</p>}
            {!note.isHidden && (
                <div className="mt-1 flex flex-wrap items-center gap-x-5">
                    {note.isMine ? (
                        note.likeCount > 0 && <span className={ACTION_STYLE}>공감 {note.likeCount}</span>
                    ) : (
                        <button type="button" aria-pressed={isLiked} className={ACTION_STYLE} onClick={like}>
                            <LikeIcon aria-hidden="true" className={`h-5 w-5 ${isLiked ? "text-seokganju" : ""}`} />
                            공감 {likeCount}
                        </button>
                    )}
                    <button
                        type="button"
                        aria-expanded={isShowingComments}
                        className={ACTION_STYLE}
                        onClick={() => setIsShowingComments(!isShowingComments)}
                    >
                        <RiChat3Line aria-hidden="true" className="h-5 w-5" />
                        댓글 {commentCount}
                    </button>
                    {!note.isMine && <ReportButton target={{ noteId: note.id }} />}
                    {isFailed && (
                        <span role="alert" className="text-[15px] text-danger">
                            저장하지 못했어요
                        </span>
                    )}
                </div>
            )}
            {children}
            {isShowingComments && !note.isHidden && (
                <div className="mt-2 rounded-md bg-okbit p-2.5 md:p-4">
                    <CommentList
                        target={{ target: "NOTE", noteId: note.id }}
                        kind="COMMENT"
                        onCountChange={(change) => setCommentCount((now) => Math.max(0, now + change))}
                    />
                </div>
            )}
        </article>
    );
}
