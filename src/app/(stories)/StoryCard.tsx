import Image from "next/image";
import Link from "next/link";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { storyDetailPath } from "@/app/(common)/detailPaths";
import { bylineOf, type StorySummary } from "./story";

/** 대표 사진이 없는 글은 사진 자리를 비우지 않고 글을 앞세움 */
export default function StoryCard({ story, isLead = false }: { story: StorySummary; isLead?: boolean }) {
    return (
        <Link
            href={storyDetailPath(story.id)}
            className={`group flex min-w-0 flex-col gap-4 ${isLead ? "md:grid md:grid-cols-[7fr_5fr] md:items-center md:gap-10" : ""}`}
        >
            {story.coverPath && (
                <Image
                    src={story.coverPath}
                    alt=""
                    width={1280}
                    height={853}
                    className={`w-full rounded-md bg-okbit object-cover ${isLead ? "aspect-[3/2]" : "aspect-[4/3]"}`}
                />
            )}
            <span
                className={`flex min-w-0 flex-col gap-1.5 ${story.coverPath ? "" : "border-t-[3px] border-noerok pt-4 md:col-span-2"}`}
            >
                <span
                    className={`font-display font-semibold leading-snug group-hover:text-seokganju ${isLead ? "text-[26px] md:text-4xl md:leading-snug" : "text-xl"}`}
                >
                    {story.title}
                </span>
                {story.summary && <span className={isLead ? "text-lg" : "line-clamp-3"}>{story.summary}</span>}
                <span className={uiTokenStyles.card.description}>{bylineOf(story)}</span>
            </span>
        </Link>
    );
}
