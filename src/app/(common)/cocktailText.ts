export interface CocktailText {
    englishName: string | null;
    intro: string | null;
    steps: string[];
}

/**
 * 설명 글을 영문 이름, 소개, 만드는 법으로 나눔
 * 초기 데이터는 "Mojito. 소개 문장. 만드는 법 문장..." 형식이고, 이 형식이 아니면 모두 만드는 법으로 봄
 */
export function splitDescription(description: string | null): CocktailText {
    const text = description?.trim() ?? "";
    const named = text.match(/^([^가-힣]+?)\.\s+(.+)$/s);
    const sentences = (named ? named[2] : text)
        .replace(/([.!?])\s+/g, "$1\n")
        .split("\n")
        .filter(Boolean);

    if (!named) {
        return { englishName: null, intro: null, steps: sentences };
    }
    return { englishName: named[1], intro: sentences[0], steps: sentences.slice(1) };
}
