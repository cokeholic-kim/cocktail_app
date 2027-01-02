const SOURCE = "https://commons.wikimedia.org/wiki/File:15-09-26-RalfR-WLC-";

// file/cocktails/ 의 사진과 위키미디어 공용의 원본 번호.
// 모두 Ralf Roletschek 이 찍은 CC BY-SA 3.0 사진이라 찍은 사람, 원본, 사용 조건, 고친 점을 함께 보여 줘야 함
const WIKI_PHOTOS = [
    { cocktailName: "모히토", file: "mojito", number: "0067" },
    { cocktailName: "마가리타", file: "margarita", number: "0247" },
    { cocktailName: "올드 패션드", file: "old-fashioned", number: "0141" },
    { cocktailName: "드라이 마티니", file: "dry-martini", number: "0092" },
    { cocktailName: "위스키 사워", file: "whiskey-sour", number: "0187" },
    { cocktailName: "쿠바 리브레", file: "cuba-libre", number: "0056" },
    { cocktailName: "카이피리냐", file: "caipirinha", number: "0046" },
    { cocktailName: "진 피즈", file: "gin-fizz", number: "0031" },
    { cocktailName: "클로버 클럽", file: "clover-club", number: "0126" },
    { cocktailName: "그래스호퍼", file: "grasshopper", number: "0128" },
    { cocktailName: "다크 앤 스토미", file: "dark-n-stormy", number: "0202" },
    { cocktailName: "올드 쿠반", file: "old-cuban", number: "0317" },
    { cocktailName: "브랜디 크러스타", file: "brandy-crusta", number: "0306" },
    { cocktailName: "라모스 피즈", file: "ramos-fizz", number: "0080" },
];

export interface PhotoCredit {
    cocktailName: string;
    imagePath: string;
    author: string;
    sourceUrl: string;
    license: string;
    licenseUrl: string;
    change: string;
}

export const PHOTO_CREDITS: PhotoCredit[] = WIKI_PHOTOS.map(({ cocktailName, file, number }) => ({
    cocktailName,
    imagePath: `/file/cocktails/${file}.jpg`,
    author: "Ralf Roletschek",
    sourceUrl: `${SOURCE}${number}.jpg`,
    license: "CC BY-SA 3.0",
    licenseUrl: "https://creativecommons.org/licenses/by-sa/3.0/deed.ko",
    change: "배경을 넓히고 다듬음",
}));

/** 출처를 밝혀야 하는 사진이면 그 내용을, 회원이 올린 사진이면 undefined 를 돌려줌 */
export const findPhotoCredit = (imagePath: string): PhotoCredit | undefined =>
    PHOTO_CREDITS.find((credit) => credit.imagePath === imagePath);
