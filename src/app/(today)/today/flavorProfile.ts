import type { Cocktail, Ingredient } from "@/app/(cocktails)/typeinterface";
import { liquidMl } from "@/app/(common)/glassDrawing";
import type { Flavor } from "./questions";

/** 맛의 세기. 0부터 1까지 */
export type FlavorProfile = Record<Flavor, number>;

// 맛 정보가 따로 없어서, 재료가 잔에서 차지하는 비율에 아래 무게를 곱해 어림함. 위에서부터 먼저 맞는 무게를 씀
const FLAVOR_RULES: Record<Flavor, [RegExp, number][]> = {
    sweet: [
        [/시럽|설탕|꿀|유자청/, 3],
        [/리큐르|크렘|트리플|큐라소|그랑 마니에르|아마레토|드람부이|마라스키노|브랜디$|팔레르넘|코디얼/, 1.3],
        [/오렌지 주스|파인애플|콜라|사이다|진저|토닉|소다|퓌레|소곡주|복분자|스위트 베르무트|포트|사탕수수/, 0.8],
    ],
    sour: [
        [/라임|레몬/, 3.5],
        [/자몽|크랜베리|유자|복분자/, 1.2],
    ],
    bitter: [
        [/캄파리|페르넷|아마로|시나$|앙고스투라/, 1.6],
        [/아페롤|토닉|커피|에스프레소|그린 샤르/, 1.2],
        [/베르무트|맥주/, 0.6],
    ],
    fizzy: [[/탄산수|토닉|사이다|진저|콜라|프로세코|샴페인|소다|맥주/, 1.6]],
    fruity: [
        [/오렌지 주스|^오렌지$|파인애플|크랜베리|퓌레|패션|자몽|복분자/, 1.5],
        [/피치|애프리콧|카시스|뮈르|라즈베리|체리|그레나딘|칼바도스/, 2],
    ],
    fragrant: [
        [/민트|바질|샤르|압생트|엘더|카모마일|비올레트|플라워/, 3],
        [/송화|문배|감홍|이강|유자/, 1.4],
        [/^진$|릴레|베네딕틴/, 0.8],
    ],
    soft: [[/크림|우유|달걀|막걸리|오르쟈/, 2.5]],
    deep: [
        [/위스키|코냑|다크 럼|감홍|셰리|포트|카카오|커피|에스프레소|브랜디$/, 1.3],
        [/골드 럼|아마레토|드람부이|스위트 베르무트|고소리|생강/, 0.8],
    ],
};

export const FLAVORS = Object.keys(FLAVOR_RULES) as Flavor[];

// "라임 1개", "민트 6줄기"처럼 부피가 없어도 맛이 나는 재료를 한 큰술쯤으로 봄
const SOLID_FLAVORS = /민트|바질|라임|레몬|오렌지|설탕|생강|달걀|에스프레소|유자/;
const SOLID_ML = 12;

const flavorMl = (ingredient: Ingredient) =>
    liquidMl(ingredient) || (SOLID_FLAVORS.test(ingredient.ingredientName) ? SOLID_ML : 0);

export function flavorProfile({ ingredients }: Pick<Cocktail, "ingredients">): FlavorProfile {
    const total = ingredients.reduce((sum, ingredient) => sum + flavorMl(ingredient), 0) || 1;
    const strength = (flavor: Flavor) =>
        ingredients.reduce((sum, ingredient) => {
            const rule = FLAVOR_RULES[flavor].find(([pattern]) => pattern.test(ingredient.ingredientName));
            return sum + ((rule?.[1] ?? 0) * flavorMl(ingredient)) / total;
        }, 0);

    return Object.fromEntries(FLAVORS.map((flavor) => [flavor, Math.min(1, strength(flavor))])) as FlavorProfile;
}
