export const isProduction = process.env.NODE_ENV === "production";

export const isDebugUiEnabled =
    !isProduction || process.env.NEXT_PUBLIC_DEBUG_UI === "true";

// 등록 API가 생기기 전에는 등록 단추를 보여 주지 않음
export const isRegisterEnabled = process.env.NEXT_PUBLIC_REGISTER === "true";

export const isDebugLogEnabled =
    !isProduction || process.env.NEXT_PUBLIC_DEBUG_LOGS === "true";
