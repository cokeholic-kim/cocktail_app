"use client";

import { useApiBody } from "@/app/(common)/useApiBody";
import type { StorySummary } from "./story";
import StoryList from "./StoryList";

/** 술이나 칵테일 소개 화면 아래에 두는, 그 술이 나온 이야기 */
export default function RelatedStories({ type, name }: { type: "ingredient" | "cocktail"; name: string }) {
    const stories = useApiBody<StorySummary[]>(`/story/getByDrink?${type}=${encodeURIComponent(name)}`);
    return <StoryList title={`${name} 이야기`} stories={stories?.data ?? []} />;
}
