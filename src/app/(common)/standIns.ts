export interface StandIn {
    /** 레시피에 적힌 재료 */
    neededName: string;
    /** 대신 쓰는, 가지고 있는 재료 */
    ownedName: string;
    /** 준비하는 법 */
    note: string;
}

/** 집에 있는 재료로 바로 만들어 쓸 수 있는 재료. 같은 재료가 여럿이면 앞의 것부터 씀 */
const STAND_INS: StandIn[] = [
    { neededName: "레몬 주스", ownedName: "레몬", note: "레몬을 짜서" },
    { neededName: "라임 주스", ownedName: "라임", note: "라임을 짜서" },
    { neededName: "오렌지 주스", ownedName: "오렌지", note: "오렌지를 짜서" },
    { neededName: "설탕 시럽", ownedName: "설탕", note: "설탕을 물에 녹여서" },
    { neededName: "설탕 시럽", ownedName: "각설탕", note: "각설탕을 물에 녹여서" },
    { neededName: "설탕", ownedName: "각설탕", note: "각설탕을 부숴서" },
    { neededName: "각설탕", ownedName: "설탕", note: "각설탕 대신 설탕으로" },
    { neededName: "꿀 시럽", ownedName: "꿀", note: "꿀을 물에 녹여서" },
];

export function findStandIn(neededName: string, ownedNames: Set<string>): StandIn | undefined {
    return STAND_INS.find((standIn) => standIn.neededName === neededName && ownedNames.has(standIn.ownedName));
}
