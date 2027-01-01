/** 칵테일이나 재료를 흔히 부르는 다른 이름 */
const OTHER_NAMES: Record<string, string> = {
    깔루아: "커피 리큐르",
    쿠앵트로: "트리플 섹",
    럼주: "럼",
    계란흰자: "달걀흰자",
    계란노른자: "달걀노른자",
};

/** 소리가 비슷해 섞어 쓰는 첫소리. 초성 번호를 묶음의 대표 번호로 바꿈 (ㄱㄲㅋ, ㄷㄸㅌ, ㅂㅃㅍ, ㅅㅆ, ㅈㅉㅊ) */
const SIMILAR_INITIALS: Record<number, number> = { 1: 0, 15: 0, 4: 3, 16: 3, 8: 7, 17: 7, 10: 9, 13: 12, 14: 12 };
const FIRST_SYLLABLE = 0xac00;
const SYLLABLE_COUNT = 11172;
const SYLLABLES_PER_INITIAL = 588;

/** 띄어쓰기와 대소문자를 빼고 견줌 */
const squeeze = (text: string) => text.toLowerCase().replace(/[\s·,.'’-]/g, "");

/** 모히또와 모히토, 데낄라와 데킬라를 같은 글자로 만듦 */
function soften(text: string): string {
    return [...text]
        .map((letter) => {
            const code = letter.charCodeAt(0) - FIRST_SYLLABLE;
            if (code < 0 || code >= SYLLABLE_COUNT) {
                return letter;
            }
            const initial = Math.floor(code / SYLLABLES_PER_INITIAL);
            const similar = SIMILAR_INITIALS[initial] ?? initial;
            return String.fromCharCode(FIRST_SYLLABLE + similar * SYLLABLES_PER_INITIAL + (code % SYLLABLES_PER_INITIAL));
        })
        .join("");
}

/**
 * 찾는 말이 들어 있는 것만 고름. 띄어쓰기는 보지 않음.
 * 그대로는 하나도 없을 때만 다른 이름과 비슷한 표기로 다시 찾아서, 잘 찾던 말에 엉뚱한 결과가 섞이지 않음
 */
export function searchByText<T>(items: T[], keyword: string, textsOf: (item: T) => string[]): T[] {
    const word = squeeze(keyword);
    if (!word) {
        return items;
    }
    const find = (wanted: string, change = (text: string) => text) =>
        items.filter((item) => textsOf(item).some((text) => change(squeeze(text)).includes(wanted)));

    const exact = find(word);
    if (exact.length > 0) {
        return exact;
    }
    const otherName = Object.hasOwn(OTHER_NAMES, word) ? OTHER_NAMES[word] : undefined;
    if (otherName) {
        return find(squeeze(otherName));
    }
    // 한 글자는 비슷한 소리로 넓히면 엉뚱한 것이 나옴 (배 -> 패션프루트)
    return word.length > 1 ? find(soften(word), soften) : [];
}
