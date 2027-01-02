import { liquidMl } from "@/app/(common)/glassDrawing";

interface ProofItem {
    ingredientName: string;
    volume: number | null;
    unit: string;
    proof?: number | null;
}

// 서양 술의 대표 도수(%). 위에서부터 먼저 맞는 값을 씀
const PROOF_RULES: [RegExp, number][] = [
    [/오버프루프 럼/, 63],
    [/압생트/, 65],
    [/그린 샤르트뢰즈/, 55],
    [/럼 아그리콜/, 50],
    [/비터스$/, 44],
    [/위스키$/, 43],
    [/^진$|보드카$|럼$|데킬라$|메스칼$|카샤사|아구아르디엔테|^브랜디$|코냑|칼바도스|피스코|그라파/, 40],
    [/블루 큐라소/, 25],
    [/트리플 섹|큐라소|그랑 마니에르|샤르트뢰즈|베네딕틴|드람부이|페르넷/, 40],
    [/아마로/, 35],
    [/마라스키노$|체리 리큐르/, 30],
    [/아마레토/, 28],
    [/캄파리/, 25],
    [/올스파이스 드램/, 22],
    [/리큐르$|^크렘 드|애프리콧 브랜디|프란젤리코|포트 와인/, 20],
    [/셰리$/, 18],
    [/베르무트$|릴레|^시나$/, 17],
    [/샴페인|프로세코|와인$/, 12],
    [/^소주$/, 17],
    [/아페롤|팔레르넘/, 11],
    [/맥주$/, 4.5],
];

// 방법마다 녹아 들어가는 얼음의 비율. 공식 레시피 112종의 도수와 1도 안팎으로 맞는 값
const MELTED_ICE: Record<string, number> = { SHAKE: 0.25, STIR: 0.22, BUILD: 0.1, BLEND: 0.5, MUDDLE: 0.15, FLOAT: 0 };

function proofOf(item: ProofItem, liquors: Map<string, number>): number {
    return (
        item.proof ??
        liquors.get(item.ingredientName) ??
        PROOF_RULES.find(([pattern]) => pattern.test(item.ingredientName))?.[1] ??
        0
    );
}

/** 재료의 도수와 양, 녹는 얼음으로 계산한 예상 도수(%). liquors는 전통주 이름별 도수 */
export function estimateProof(items: ProofItem[], method: string, liquors: Map<string, number>): number {
    const total = items.reduce((sum, item) => sum + liquidMl(item), 0);
    const alcohol = items.reduce((sum, item) => sum + (liquidMl(item) * proofOf(item, liquors)) / 100, 0);
    return total === 0 ? 0 : Math.round((alcohol / (total * (1 + (MELTED_ICE[method] ?? 0)))) * 100);
}
