import { storyDetailPath } from "@/app/(common)/detailPaths";
import { drinkDetailPath } from "@/app/(drinks)/drink";
import { recipeDetailPath } from "@/app/(recipes)/recipe";

export interface News {
    type: "LIKE" | "FAVORITE" | "COMMENT" | "MADE" | "REPLY" | "REMIX" | "NOTE";
    /** 좋아요와 찜은 누가 눌렀는지 알려 주지 않아서 null */
    nickName: string | null;
    count: number;
    /** 댓글이나 노트의 내용. REMIX면 바탕이 된 내 레시피 이름 */
    content: string | null;
    recipeId: number | null;
    storyId: number | null;
    drinkId: number | null;
    /** 내 노트에 생긴 반응이거나, 내가 올린 술에 달린 노트 */
    noteId: number | null;
    /** 글의 제목. 노트면 술 이름 */
    title: string;
    createdAt: number;
    isNew: boolean;
}

/** 소식을 한 문장으로 씀 */
export function newsText({ type, nickName, count, content, noteId, title }: News): string {
    const place = noteId === null ? `‘${title}’` : `내 ‘${title}’ 노트`;
    switch (type) {
        case "LIKE":
            return `${place}에 ${noteId === null ? "좋아요" : "공감"} ${count}개`;
        case "FAVORITE":
            return `‘${title}’에 찜 ${count}개`;
        case "COMMENT":
            return `${nickName} 님이 ${place}에 댓글을 남겼어요`;
        case "MADE":
            return `${nickName} 님이 ‘${title}’에 만들어 본 소감을 남겼어요`;
        case "REPLY":
            return `${nickName} 님이 ‘${title}’에 답글을 남겼어요`;
        case "REMIX":
            return `${nickName} 님이 ‘${content}’ 레시피를 바꿔 ‘${title}’ 레시피를 올렸어요`;
        case "NOTE":
            return `${nickName} 님이 내가 올린 ‘${title}’에 테이스팅 노트를 남겼어요`;
        default:
            // 서버에 새 소식이 먼저 생겨도 나머지는 보이게 함
            return `‘${title}’에 새 소식이 있어요`;
    }
}

/** 소식을 누르면 갈 화면. 글로 남긴 반응이면 그 반응이 보이는 자리로 감 */
export function newsPath({ type, recipeId, storyId, drinkId, noteId }: News): string {
    if (drinkId !== null) {
        const path = drinkDetailPath(drinkId, noteId);
        return noteId === null ? `${path}&reaction=COMMENT` : path;
    }
    const path = recipeId === null ? storyDetailPath(storyId ?? 0) : recipeDetailPath(recipeId);
    const view = { COMMENT: "COMMENT", REPLY: "COMMENT", MADE: "MADE", LIKE: "", FAVORITE: "", REMIX: "", NOTE: "" }[type];
    return view ? `${path}&reaction=${view}` : path;
}
