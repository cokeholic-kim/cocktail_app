const SOURCE = "https://commons.wikimedia.org/wiki/File:15-09-26-RalfR-WLC-";

// file/cocktails/ 의 사진과 위키미디어 공용의 원본 번호.
// 모두 Ralf Roletschek 이 찍은 CC BY-SA 3.0 사진이라 찍은 사람, 원본, 사용 조건, 고친 점을 함께 보여 줘야 함
const WIKI_NUMBERS: Record<string, string> = {
    "/file/cocktails/mojito.jpg": "0067",
    "/file/cocktails/margarita.jpg": "0247",
    "/file/cocktails/old-fashioned.jpg": "0141",
    "/file/cocktails/dry-martini.jpg": "0092",
    "/file/cocktails/whiskey-sour.jpg": "0187",
    "/file/cocktails/cuba-libre.jpg": "0056",
    "/file/cocktails/caipirinha.jpg": "0046",
    "/file/cocktails/gin-fizz.jpg": "0031",
    "/file/cocktails/clover-club.jpg": "0126",
    "/file/cocktails/grasshopper.jpg": "0128",
    "/file/cocktails/dark-n-stormy.jpg": "0202",
    "/file/cocktails/old-cuban.jpg": "0317",
    "/file/cocktails/brandy-crusta.jpg": "0306",
    "/file/cocktails/ramos-fizz.jpg": "0080",
};

export interface PhotoCredit {
    author: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
    change: string;
}

/** 출처를 밝혀야 하는 사진이면 그 내용을, 회원이 올린 사진이면 null 을 돌려줌 */
export function findPhotoCredit(imagePath: string): PhotoCredit | null {
    const number = WIKI_NUMBERS[imagePath];
    if (!number) {
        return null;
    }
    return {
        author: "Ralf Roletschek",
        sourceUrl: `${SOURCE}${number}.jpg`,
        license: "CC BY-SA 3.0",
        licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.ko",
        change: "배경을 넓히고 다듬음",
    };
}
