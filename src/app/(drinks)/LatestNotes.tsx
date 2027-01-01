"use client";

import Link from "next/link";
import { NoticePanel } from "@/app/(common)/components/dataStateNotice";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useApiBody } from "@/app/(common)/useApiBody";
import BottleDrawing from "./BottleDrawing";
import { drinkDetailPath, FLAVORS, type NotePage } from "./drink";
import Stars from "./Stars";

const NOTE_COUNT = 3;

/** 홈에 보이는 새 테이스팅 노트 */
export default function LatestNotes({ when }: { when: "filled" | "empty" }) {
    const result = useApiBody<NotePage>("/note/getAll");

    if (!result?.ok || (result.data.notes.length > 0) !== (when === "filled")) {
        return null;
    }
    const notes = result.data.notes.slice(0, NOTE_COUNT);
    return (
        <section className={`${uiTokenStyles.layout.gutter} pt-8 md:pt-14`}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className={uiTokenStyles.heading.section}>새 테이스팅 노트</h2>
                <Link href="/drinks" className={`${uiTokenStyles.button.text} font-semibold text-ink`}>
                    술 노트 보기
                </Link>
            </div>
            {notes.length === 0 && (
                <NoticePanel
                    title="첫 테이스팅 노트를 기다리고 있어요"
                    description="마셔 본 술을 찾아 별점과 느낌을 남겨 보세요. 위스키도 맥주도 우리 술도 좋아요."
                >
                    <Link href="/drinks" className={uiTokenStyles.button.primary}>
                        마셔 본 술 찾기
                    </Link>
                </NoticePanel>
            )}
            <ul className="grid gap-3.5 md:grid-cols-3 md:gap-5">
                {notes.map((note) => (
                    <li key={note.id} className="min-w-0">
                        <Link
                            href={drinkDetailPath(note.drinkId, note.id)}
                            className="group flex h-full gap-4 rounded-md border-[1.5px] border-line p-4 hover:border-ink"
                        >
                            <span className="flex h-28 w-[72px] shrink-0 items-center justify-center rounded-md bg-okbit text-ink">
                                <BottleDrawing kind={note.drinkKind} id={note.drinkId} className="h-24 w-auto" />
                            </span>
                            <span className="min-w-0">
                                <span className={`${uiTokenStyles.card.title} block break-words group-hover:text-seokganju`}>{note.drinkName}</span>
                                <span className="mt-0.5 flex flex-wrap items-center gap-x-2">
                                    <Stars rating={note.rating} className="h-[18px] w-[18px]" />
                                    <span className="text-[15px] text-muted">{note.nickName}</span>
                                </span>
                                <span className="mt-1 line-clamp-2 break-words">
                                    {note.content || note.flavors.map((flavor) => FLAVORS[flavor] ?? flavor).join(", ")}
                                </span>
                            </span>
                        </Link>
                    </li>
                ))}
            </ul>
        </section>
    );
}
