import Link from "next/link";
import { NoticePanel } from "./(common)/components/dataStateNotice";
import { uiTokenStyles } from "./(common)/components/uiTokens";

export default function NotFound() {
    return (
        <div className={`${uiTokenStyles.layout.gutter} py-10`}>
            <h1 className={`${uiTokenStyles.heading.page} mb-5`}>없는 주소예요</h1>
            <NoticePanel broken title="찾는 화면이 없어요" description="주소가 바뀌었거나 잘못 적혔을 수 있어요.">
                <Link href="/" className={uiTokenStyles.button.primary}>
                    홈으로 가기
                </Link>
            </NoticePanel>
        </div>
    );
}
