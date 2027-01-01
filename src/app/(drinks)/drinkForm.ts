export interface DrinkFormValues {
    name: string;
    kind: string;
    origin: string;
    /** 입력 칸에 적은 그대로의 도수 */
    proof: string;
    description: string;
}

/** 40, 15.7도처럼 적어도 읽음. 비었으면 null, 읽을 수 없으면 NaN */
function parseProof(text: string): number | null {
    const trimmed = text.trim().replace(/\s*[도%]$/, "");
    if (trimmed === "") {
        return null;
    }
    return /^\d{1,3}(\.\d+)?$/.test(trimmed) ? Number(trimmed) : Number.NaN;
}

/** 저장할 수 없는 까닭. 없으면 null */
export function findDrinkError({ name, kind, proof }: DrinkFormValues): string | null {
    if (!name.trim()) {
        return "술 이름을 적어 주세요.";
    }
    if (!kind) {
        return "종류를 골라 주세요.";
    }
    const value = parseProof(proof);
    if (value !== null && !(value >= 0 && value <= 100)) {
        return "도수는 0부터 100 사이의 숫자로 적어 주세요.";
    }
    return null;
}

export const toDrinkBody = ({ name, kind, origin, proof, description }: DrinkFormValues) => ({
    name: name.trim(),
    kind,
    origin: origin.trim(),
    proof: parseProof(proof),
    description: description.trim(),
});
