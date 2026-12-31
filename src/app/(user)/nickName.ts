export const NICK_NAME_HINT = "한글, 영문, 숫자와 _ - 로 2자부터 20자까지 쓸 수 있어요.";

const NICK_NAME_PATTERN = /^[가-힣a-zA-Z0-9_-]{2,20}$/;

export const isValidNickName = (name: string) => NICK_NAME_PATTERN.test(name.trim());

const MESSAGES: Record<number, string> = {
    301: "가입할 시간이 지났어요. 로그인부터 다시 해 주세요.",
    302: "만 19세 이상만 가입할 수 있어요.",
    303: NICK_NAME_HINT,
    304: "이미 쓰고 있는 닉네임이에요. 다른 닉네임을 적어 주세요.",
};

/** 서버의 오류 번호를 안내 문구로 바꿈 */
export const memberErrorMessage = (code: number) =>
    MESSAGES[code] ?? "저장하지 못했어요. 잠시 뒤 다시 시도해 주세요.";
