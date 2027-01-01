import Link from "next/link";
import type { FetchResult } from "../fetchUtils";
import { DataStateNotice, NoticePanel } from "./dataStateNotice";
import { FirstContent } from "./FirstContent";
import { uiTokenStyles } from "./uiTokens";

interface DetailNoticeProps {
    result: FetchResult<unknown> | null;
    /** 찾는 이름. 주소에 이름이 없으면 빈 문자열 */
    name: string;
    listPath: string;
    listLabel: string;
}

/** 상세 화면의 로딩, 없는 이름, 오류 안내 */
export function DetailNotice({ result, name, listPath, listLabel }: DetailNoticeProps) {
    if (result?.ok) {
        return null;
    }

    if (!result) {
        return (
            <FirstContent>
                <div className={`${uiTokenStyles.layout.gutter} py-10`}>
                    <DataStateNotice state="loading" pageLabel={name || listLabel} />
                </div>
            </FirstContent>
        );
    }

    return (
        <div className={`${uiTokenStyles.layout.gutter} py-10`}>
            {/* API는 이름이 없거나 등록되지 않은 이름이면 400을 보냄 */}
            {result.status === 400 ? (
                <NoticePanel title={name ? `‘${name}’ 정보를 찾지 못했어요` : "찾는 이름이 없어요"}>
                    <Link href={listPath} className={uiTokenStyles.button.primary}>
                        {listLabel} 보기
                    </Link>
                </NoticePanel>
            ) : (
                <DataStateNotice state="error" pageLabel={name || listLabel} />
            )}
        </div>
    );
}
