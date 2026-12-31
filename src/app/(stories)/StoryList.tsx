import type { ReactNode } from "react";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import StoryCard from "./StoryCard";
import type { StorySummary } from "./story";

/** 여러 화면에서 쓰는 이야기 묶음. 글이 없으면 자리도 만들지 않음 */
export default function StoryList({ title, stories, action }: { title: string; stories: StorySummary[]; action?: ReactNode }) {
    if (stories.length === 0) {
        return null;
    }

    return (
        <section aria-label={title} className={`${uiTokenStyles.layout.gutter} pb-14 pt-8`}>
            <div className="mb-5 flex flex-wrap items-baseline justify-between gap-x-6 gap-y-1">
                <h2 className={uiTokenStyles.heading.section}>{title}</h2>
                {action}
            </div>
            <div className="grid gap-x-6 gap-y-9 sm:grid-cols-2 md:grid-cols-3">
                {stories.map((story) => (
                    <StoryCard key={story.id} story={story} />
                ))}
            </div>
        </section>
    );
}
