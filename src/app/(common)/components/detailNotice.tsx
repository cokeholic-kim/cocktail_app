import type { FetchResult } from "../fetchUtils";
import { DataStateNotice } from "./dataStateNotice";

interface DetailNoticeProps {
    result: FetchResult<unknown> | null;
    pageLabel: string;
}

/** 상세 화면의 로딩, 없는 이름, 오류 안내 */
export function DetailNotice({ result, pageLabel }: DetailNoticeProps) {
    if (!result) {
        return <DataStateNotice state="loading" pageLabel={pageLabel} />;
    }
    if (result.ok) {
        return null;
    }
    // API는 이름이 없거나 등록되지 않은 이름이면 400을 보냄
    if (result.status === 400) {
        return <DataStateNotice state="empty" pageLabel={pageLabel} message="찾을 수 없습니다." />;
    }
    return <DataStateNotice state="error" pageLabel={pageLabel} />;
}
