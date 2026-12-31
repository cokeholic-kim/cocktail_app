export type StoryBlock =
    | { type: "paragraph" | "heading" | "quote"; text: string }
    | { type: "image"; path: string; caption: string }
    | { type: "ingredient" | "cocktail"; name: string };

/** DRAFT: 임시 저장, PUBLISHED: 게시, HIDDEN: 관리자가 내림 */
export type StoryStatus = "DRAFT" | "PUBLISHED" | "HIDDEN";

export interface StorySummary {
    id: number;
    title: string;
    summary: string;
    coverPath: string | null;
    /** 탈퇴한 에디터의 글이면 null */
    author: string | null;
    publishedAt: string | null;
}

export interface Story extends StorySummary {
    status: StoryStatus;
    blocks: StoryBlock[];
}

export type MyStory = StorySummary & { status: StoryStatus };

export const STATUS_LABELS: Record<StoryStatus, string> = {
    DRAFT: "임시 저장",
    PUBLISHED: "게시 중",
    HIDDEN: "관리자가 내림",
};

const dateFormat = new Intl.DateTimeFormat("ko-KR", { dateStyle: "long", timeZone: "Asia/Seoul" });

export const storyDate = (publishedAt: string | null) => (publishedAt ? dateFormat.format(new Date(publishedAt)) : "");

/** 글쓴이와 게시한 날 */
export const bylineOf = ({ author, publishedAt }: StorySummary) =>
    [author ?? "술래", storyDate(publishedAt)].filter(Boolean).join(", ");
