"use client";

import { useSearchParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import ConfirmButton from "@/app/(common)/components/ConfirmButton";
import LoginLink from "@/app/(common)/components/LoginLink";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { postApi } from "@/app/(common)/memberApi";
import { clearApiCache, useApiBody } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import type { Drink, Note, NotePage } from "../../drink";
import NoteCard from "../../NoteCard";
import NoteForm from "../../NoteForm";
import NoteList from "../../NoteList";

interface DrinkNotesProps {
    drink: Drink;
    myNote: Note | null;
    /** 내 노트가 바뀌어 술의 별점도 바뀐 뒤에 부름 */
    onChanged: () => Promise<void>;
}

/** 링크로 가리킨 노트. 목록 아래쪽에 있어도 바로 읽도록 맨 위에 보여 줌 */
function LinkedNote({ id, drinkId }: { id: number; drinkId: number }) {
    const note = useApiBody<NotePage>(`/note/getAll?id=${id}`)?.data?.notes[0];

    if (!note || note.isMine || note.drinkId !== drinkId) {
        return null;
    }
    return (
        <div className="mb-6 rounded-md border-[1.5px] border-seokganju bg-white p-4 md:p-6">
            <NoteCard note={note} isOpen />
        </div>
    );
}

function MyNote({ drink, myNote, isOpen, onChanged }: DrinkNotesProps & { isOpen: boolean }) {
    const [isEditing, setIsEditing] = useState(false);

    // 고치기 전에 단 댓글의 수도 맞도록, 노트를 새로 받은 뒤에 카드로 돌아감
    const closeForm = async () => {
        await onChanged();
        setIsEditing(false);
    };

    if (!myNote || isEditing) {
        return (
            <NoteForm
                drinkId={drink.id}
                saved={myNote}
                onSaved={closeForm}
                onCancel={myNote ? closeForm : undefined}
            />
        );
    }

    const remove = async () => {
        const result = await postApi("/note/delete", { id: myNote.id });
        if (result.ok) {
            clearApiCache();
            await onChanged();
        }
        return result.ok;
    };

    return (
        <div className="rounded-md border-[1.5px] border-noerok bg-white p-4 md:p-6">
            <h3 className="mb-2 text-lg font-semibold">내 노트</h3>
            <NoteCard note={myNote} isOpen={isOpen}>
                <div className="flex flex-wrap items-center gap-x-5">
                    <button type="button" className={`${uiTokenStyles.button.text} text-[15px]`} onClick={() => setIsEditing(true)}>
                        고치기
                    </button>
                    <ConfirmButton
                        label="지우기"
                        question="받은 공감과 댓글도 함께 지워지고 되돌릴 수 없어요."
                        confirmLabel="노트 지우기"
                        onConfirm={remove}
                        className={`${uiTokenStyles.button.text} text-[15px]`}
                    />
                </div>
            </NoteCard>
        </div>
    );
}

/** 술에 달린 테이스팅 노트. 소식함에서 오면(note) 그 노트를 바로 보여 줌 */
export default function DrinkNotes({ drink, myNote, onChanged }: DrinkNotesProps) {
    const { isLogin } = useLoginContext();
    const linkedId = Number(useSearchParams().get("note")) || 0;
    const sectionRef = useRef<HTMLElement>(null);

    useEffect(() => {
        if (linkedId) {
            sectionRef.current?.scrollIntoView();
        }
    }, [linkedId]);

    return (
        <section ref={sectionRef} id="notes" aria-labelledby="notes-title" className={`${uiTokenStyles.layout.gutter} scroll-mt-4 py-10 md:py-14`}>
            <div className="max-w-3xl">
                <h2 id="notes-title" className={`${uiTokenStyles.heading.section} mb-4`}>
                    테이스팅 노트
                </h2>
                {linkedId > 0 && linkedId !== myNote?.id && <LinkedNote id={linkedId} drinkId={drink.id} />}
                <div className="mb-8">
                    {isLogin ? (
                        <MyNote
                            key={myNote?.id ?? 0}
                            drink={drink}
                            myNote={myNote}
                            isOpen={linkedId > 0 && linkedId === myNote?.id}
                            onChanged={onChanged}
                        />
                    ) : (
                        <LoginLink reason="note" className={`${uiTokenStyles.button.secondary} w-full`}>
                            로그인하고 노트 남기기
                        </LoginLink>
                    )}
                </div>
                <NoteList
                    query={`drinkId=${drink.id}`}
                    shouldSkip={(note) => note.isMine || note.id === linkedId}
                    empty={
                        <p className="text-muted">
                            {drink.noteCount > 0 ? "다른 회원의 노트는 아직 없어요." : "아직 남긴 노트가 없어요."}
                        </p>
                    }
                />
            </div>
        </section>
    );
}
