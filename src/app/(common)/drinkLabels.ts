// API가 보내는 코드를 화면에 쓰는 말로 바꿈. 모르는 코드는 받은 그대로 보여 줌

export const GLASS_LABELS: Record<string, string> = {
    SHOT: "샷 글라스",
    HIGHBALL: "하이볼 글라스",
    OLDFASHIONED: "올드패션 글라스",
    COLLINS: "콜린스 글라스",
    MARTINI: "마티니 글라스",
    MAGARITA: "마가리타 글라스",
    PILSNER: "필스너 글라스",
    IRISHCOFFEE: "아이리시 커피 글라스",
    POUSSE: "리큐르 글라스",
    BRANDYSNIFTER: "브랜디 글라스",
    CORDIAL: "코디얼 글라스",
    WHITEWINE: "화이트와인 글라스",
    REDWINE: "레드와인 글라스",
    SHERRY: "셰리 글라스",
    CHAMPAGNEFLUTE: "플루트 글라스",
    PARFAIT: "파르페 글라스",
    SOUR: "사워 글라스",
    COUPE: "쿠페 글라스",
};

export const METHOD_LABELS: Record<string, string> = {
    SHAKE: "흔들기",
    BUILD: "잔에 바로 붓기",
    STIR: "젓기",
    BLEND: "갈기",
    MUDDLE: "으깨기",
    FLOAT: "띄우기",
};

const CATEGORY_LABELS: Record<string, string> = {
    AlchoholStrong: "독한 술",
    AlchoholWeak: "순한 술",
    NonAlchohol: "주스",
    Fruit: "과일",
    Etc: "기타",
};

const UNIT_LABELS: Record<string, string> = {
    mL: " mL",
    OZ: " oz",
    ts: " 작은술",
    TS: " 큰술",
    DASH: " 대시",
};

export const glassLabel = (code: string) => GLASS_LABELS[code] ?? code;
export const methodLabel = (code: string) => METHOD_LABELS[code] ?? code;
export const categoryLabel = (code: string) => CATEGORY_LABELS[code] ?? code;
export const proofLabel = (proof: number) => `${proof}도`;

/** 화면에 보여 줄 분류 순서. 정해 두지 않은 분류는 맨 뒤 */
export function categoryOrder(code: string): number {
    const index = Object.keys(CATEGORY_LABELS).indexOf(code);
    return index === -1 ? Object.keys(CATEGORY_LABELS).length : index;
}

/** 용량을 잔 수만큼 곱해 단위와 함께 씀. "적당량"처럼 숫자가 없는 용량은 그대로 둠 */
export function amountLabel(volume: number | null, unit: string, servings = 1): string {
    if (volume === null) {
        return unit;
    }
    return `${Number((volume * servings).toFixed(2))}${UNIT_LABELS[unit] ?? unit}`;
}
