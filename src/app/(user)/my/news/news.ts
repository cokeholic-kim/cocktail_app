import { storyDetailPath } from "@/app/(common)/detailPaths";
import { recipeDetailPath } from "@/app/(recipes)/recipe";

export interface News {
    type: "LIKE" | "FAVORITE" | "COMMENT" | "MADE" | "REPLY" | "REMIX";
    /** 좋아요와 찜은 누가 눌렀는지 알려 주지 않아서 null */
    nickName: string | null;
    count: number;
    /** 댓글 내용. REMIX면 바탕이 된 내 레시피 이름 */
    content: string | null;
    recipeId: number | null;
    storyId: number | null;
    title: string;
    createdAt: number;
    isNew: boolean;
}

/** 소식을 한 문장으로 씀 */
export function newsText({ type, nickName, count, content, title }: News): string {
    switch (type) {
        case "LIKE":
            return `‘${title}’에 좋아요 ${count}개`;
        case "FAVORITE":
            return `‘${title}’에 찜 ${count}개`;
        case "COMMENT":
            return `${nickName} 님이 ‘${title}’에 댓글을 남겼어요`;
        case "MADE":
            return `${nickName} 님이 ‘${title}’에 만들어 본 소감을 남겼어요`;
        case "REPLY":
            return `${nickName} 님이 ‘${title}’에 답글을 남겼어요`;
        case "REMIX":
            return `${nickName} 님이 ‘${content}’ 레시피를 바꿔 ‘${title}’ 레시피를 올렸어요`;
        default:
            // 서버에 새 소식이 먼저 생겨도 나머지는 보이게 함
            return `‘${title}’에 새 소식이 있어요`;
    }
}

/** 소식을 누르면 갈 화면. 글로 남긴 반응이면 그 반응이 보이는 자리로 감 */
export function newsPath({ type, recipeId, storyId }: News): string {
    const path = recipeId === null ? storyDetailPath(storyId ?? 0) : recipeDetailPath(recipeId);
    const view = { COMMENT: "COMMENT", REPLY: "COMMENT", MADE: "MADE", LIKE: "", FAVORITE: "", REMIX: "" }[type];
    return view ? `${path}&reaction=${view}` : path;
}
