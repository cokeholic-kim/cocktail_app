"use client";

import { type ReactNode, useCallback, useEffect, useState } from "react";
import { DataStateNotice } from "@/app/(common)/components/dataStateNotice";
import LoadOnScroll from "@/app/(common)/components/LoadOnScroll";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import type { Note, NotePage } from "./drink";
import NoteCard from "./NoteCard";

interface NoteListProps {
    /** /note/getAll의 조건. 조건이 바뀌면 key도 함께 바꿔야 함 */
    query?: string;
    showDrink?: boolean;
    /** 이미 다른 자리에서 보여 준 노트를 뺌 */
    shouldSkip?: (note: Note) => boolean;
    /** 보여 줄 노트가 없을 때 */
    empty: ReactNode;
}

const includeAll = () => false;

/** 새 노트부터 이어서 보여 주는 목록 */
export default function NoteList({ query = "", showDrink, shouldSkip = includeAll, empty }: NoteListProps) {
    const [notes, setNotes] = useState<Note[] | null>(null);
    const [hasMore, setHasMore] = useState(false);
    const [isFailed, setIsFailed] = useState(false);

    const load = useCallback(
        async (before?: number) => {
            const params = new URLSearchParams(query);
            if (before !== undefined) {
                params.set("before", String(before));
            }
            const result = await fetchApiBody<NotePage>(`/note/getAll?${params}`);
            setIsFailed(!result.ok);
            setHasMore(result.ok && result.data.hasMore);
            if (result.ok) {
                setNotes((now) => {
                    const shown = before === undefined ? [] : (now ?? []);
                    const ids = new Set(shown.map(({ id }) => id));
                    return [...shown, ...result.data.notes.filter(({ id }) => !ids.has(id))];
                });
            }
        },
        [query],
    );

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load();
    }, [load]);

    const shown = notes?.filter((note) => !shouldSkip(note)) ?? [];
    return (
        <>
            {notes === null && !isFailed && <DataStateNotice state="loading" pageLabel="노트" />}
            {notes !== null && shown.length === 0 && !hasMore && !isFailed && empty}
            <ul>
                {shown.map((note) => (
                    <li key={note.id} className="border-b border-line py-5 first:pt-0 last:border-b-0">
                        <NoteCard note={note} showDrink={showDrink} />
                    </li>
                ))}
            </ul>
            {isFailed && (
                <p role="alert" className="flex flex-wrap items-center gap-x-4 text-danger">
                    노트를 불러오지 못했어요.
                    <button type="button" className={uiTokenStyles.button.text} onClick={() => load(notes?.at(-1)?.id)}>
                        다시 불러오기
                    </button>
                </p>
            )}
            {hasMore && notes && <LoadOnScroll key={notes.length} onNear={() => load(notes.at(-1)?.id)} />}
        </>
    );
}
