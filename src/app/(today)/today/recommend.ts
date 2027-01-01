import type { Cocktail } from "@/app/(cocktails)/typeinterface";
import { findLiquorCocktails, type Liquor } from "@/app/(common)/liquorSwap";
import { flavorProfile, FLAVORS, type FlavorProfile } from "./flavorProfile";
import { type Choices, chosenAnswers, type Flavor, QUESTIONS } from "./questions";

const MIN_PROOF = 5;
const PROOF_RANGE = 29;
/** 도수가 이만큼 다르면 점수를 1쯤 잃음 */
const PROOF_STEP = 6;
/** 날마다 결과가 조금씩 달라지는 정도 */
const DAILY_CHANGE = 0.4;
/** 우리 술 칵테일은 다른 칵테일보다 이만큼 자주 나오게 함 */
const LIQUOR_SHARE = 3.2;
const BALANCE_ROUNDS = 30;
const SAMPLE_POURS = [0.1, 0.3, 0.5, 0.7, 0.9];
// 처음 만난 사람에게 권하기에 이름이 민망한 칵테일
const EXCLUDED = ["섹스 온 더 비치", "포른스타 마티니"];
const MAX_REASONS = 3;
const NOTICEABLE = 0.25;

const REASONS: Record<Flavor, string> = {
    sweet: "달콤하게",
    sour: "새콤하게",
    bitter: "쌉쌀하게",
    fizzy: "톡 쏘게",
    fruity: "과일 맛으로",
    fragrant: "향긋하게",
    soft: "부드럽게",
    deep: "깊고 진한 향으로",
};

export interface Recommended {
    cocktail: Cocktail;
    isLiquor: boolean;
    profile: FlavorProfile;
}

interface Candidate extends Recommended {
    /** 다른 칵테일과 견준 맛의 세기 */
    relative: FlavorProfile;
    /** 날짜와 쏠림을 반영한 점수 */
    base: number;
}

export interface Recommender {
    /** 잘 맞는 순서. pour는 따른 양(0~1) */
    rank: (choices: Choices, pour: number) => Recommended[];
    reasons: (choices: Choices, drink: Recommended) => { because: string; flavor: string }[];
}

/** 따른 양에 맞는 도수 */
export const pouredProof = (pour: number) => Math.round(MIN_PROOF + pour * PROOF_RANGE);

/** 같은 글자에는 늘 같은 값(0~1)을 줌 */
function hash(text: string): number {
    let value = 2166136261;
    for (const letter of text) {
        value = Math.imul(value ^ letter.charCodeAt(0), 16777619);
    }
    value = Math.imul(value ^ (value >>> 13), 0x5bd1e995);
    return ((value ^ (value >>> 15)) >>> 0) / 4294967296;
}

const mapFlavors = (value: (flavor: Flavor) => number) =>
    Object.fromEntries(FLAVORS.map((flavor) => [flavor, value(flavor)])) as FlavorProfile;

function flavorScore(choices: Choices, { relative, isLiquor }: Candidate): number {
    const wants = mapFlavors(() => 0);
    let wantsLiquor = 0;
    for (const answer of chosenAnswers(choices)) {
        for (const flavor of FLAVORS) {
            wants[flavor] += answer.wants[flavor] ?? 0;
        }
        wantsLiquor += answer.wantsLiquor ?? 0;
    }
    const sum = FLAVORS.reduce((total, flavor) => total + wants[flavor] * relative[flavor], 0);
    return sum / Math.hypot(...Object.values(wants), 1) + (isLiquor ? wantsLiquor * 0.45 : 0);
}

const proofPenalty = ({ cocktail }: Candidate, pour: number) =>
    ((cocktail.proof - pouredProof(pour)) / PROOF_STEP) ** 2 * 0.9;

function allChoices(): Choices[] {
    return QUESTIONS.reduce<Choices[]>(
        (lists, { answers }) => lists.flatMap((list) => answers.map((_, index) => [...list, index])),
        [[]]
    );
}

/** 모든 답을 미리 넣어 보고, 자주 뽑히는 칵테일의 점수를 낮춰 추천이 몇 잔에 몰리지 않게 함 */
function balance(candidates: Candidate[]) {
    const tastes = allChoices().map((choices) => candidates.map((candidate) => flavorScore(choices, candidate)));
    const penalties = SAMPLE_POURS.map((pour) => candidates.map((candidate) => proofPenalty(candidate, pour)));
    const weights: number[] = candidates.map(({ isLiquor }) => (isLiquor ? LIQUOR_SHARE : 1));
    const unit = (tastes.length * penalties.length) / weights.reduce((sum, weight) => sum + weight, 0);
    const starts = candidates.map(({ base }) => base);

    for (let round = 0; round < BALANCE_ROUNDS; round++) {
        const counts = candidates.map(() => 0);
        for (const taste of tastes) {
            for (const penalty of penalties) {
                let best = 0;
                let bestScore = -Infinity;
                for (let index = 0; index < candidates.length; index++) {
                    const score = taste[index] - penalty[index] + candidates[index].base;
                    if (score > bestScore) {
                        best = index;
                        bestScore = score;
                    }
                }
                counts[best]++;
            }
        }
        candidates.forEach((candidate, index) => {
            const next = candidate.base - 0.08 * Math.log((counts[index] + 3) / (unit * weights[index] + 3));
            candidate.base = Math.min(starts[index] + 0.6, Math.max(starts[index] - 1.2, next));
        });
    }
}

/** day가 같으면 같은 답에 같은 칵테일을 권함 */
export function createRecommender(cocktails: Cocktail[], liquors: Liquor[], day: string): Recommender {
    const liquorCocktails = new Set(findLiquorCocktails(cocktails, liquors));
    const drinks = cocktails
        .filter(({ cocktailName }) => !EXCLUDED.includes(cocktailName))
        .map((cocktail) => ({ cocktail, isLiquor: liquorCocktails.has(cocktail), profile: flavorProfile(cocktail) }));

    const average = mapFlavors(
        (flavor) => drinks.reduce((sum, { profile }) => sum + profile[flavor], 0) / drinks.length
    );
    const spread = mapFlavors(
        (flavor) =>
            Math.sqrt(
                drinks.reduce((sum, { profile }) => sum + (profile[flavor] - average[flavor]) ** 2, 0) / drinks.length
            ) || 1
    );
    const candidates = drinks.map(
        (drink): Candidate => ({
            ...drink,
            relative: mapFlavors((flavor) =>
                Math.max(-1, Math.min(1.5, (drink.profile[flavor] - average[flavor]) / spread[flavor]))
            ),
            base: hash(drink.cocktail.cocktailName + day) * DAILY_CHANGE,
        })
    );
    balance(candidates);

    return {
        rank: (choices, pour) =>
            candidates
                .map((candidate) => ({
                    candidate,
                    score: flavorScore(choices, candidate) - proofPenalty(candidate, pour) + candidate.base,
                }))
                .sort((a, b) => b.score - a.score)
                .map(({ candidate }) => candidate),
        reasons: (choices, { isLiquor, profile }) => {
            const used = new Set<Flavor>();
            const reasons = chosenAnswers(choices).flatMap(({ because, wants, wantsLiquor }) => {
                if (wantsLiquor && isLiquor) {
                    return [{ because, flavor: "우리 술로" }];
                }
                const strength = (flavor: Flavor) => (wants[flavor] ?? 0) * profile[flavor];
                const [flavor] = FLAVORS.filter(
                    (name) => wants[name] && !used.has(name) && profile[name] >= Math.max(NOTICEABLE, average[name])
                ).sort((a, b) => strength(b) - strength(a));
                if (!flavor) {
                    return [];
                }
                used.add(flavor);
                return [{ because, flavor: REASONS[flavor] }];
            });
            return reasons.slice(0, MAX_REASONS);
        },
    };
}
