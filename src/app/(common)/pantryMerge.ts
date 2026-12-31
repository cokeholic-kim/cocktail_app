interface PantryState {
    /** 이 브라우저에 있는 재료 */
    local: string[];
    /** 계정에 저장된 재료 */
    saved: string[];
    /** 이 브라우저의 재료를 이미 계정에 합쳤는지 */
    isLinked: boolean;
    /** 이 브라우저에서 바꾼 재료를 아직 계정에 저장하지 못했는지 */
    isChanged: boolean;
}

/**
 * 로그인했을 때 쓸 재료를 정합니다. 처음에는 둘을 합치고, 그 뒤에는 계정을 따릅니다.
 * 매번 합치면 다른 기기에서 뺀 재료가 되살아나기 때문입니다.
 */
export function mergePantry({ local, saved, isLinked, isChanged }: PantryState): string[] {
    if (!isLinked) {
        return [...new Set([...saved, ...local])];
    }
    return isChanged ? local : saved;
}
