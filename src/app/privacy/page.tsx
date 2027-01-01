import type { Metadata } from "next";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

export const metadata: Metadata = {
    title: "개인정보 안내",
    description: "술래가 저장하는 정보와 지우는 방법을 알려 드려요.",
    alternates: { canonical: "/privacy" },
};

const SECTIONS = [
    {
        title: "저장하는 것",
        items: [
            "로그인 확인 값: 구글이나 네이버가 알려 주는 회원 번호를 알아볼 수 없게 바꾼 값이에요. 원래 번호는 저장하지 않아요.",
            "직접 정한 닉네임",
            "고른 재료와 찜한 칵테일",
            "직접 올린 레시피와 사진, 댓글, 좋아요와 찜, 신고한 기록. 공개한 레시피와 댓글은 닉네임과 함께 누구나 볼 수 있어요.",
            "올린 술과 사진, 테이스팅 노트(별점, 고른 향과 맛, 마신 방법, 글, 처음 남긴 시각)와 노트에 누른 공감. 술과 노트는 닉네임과 함께 누구나 볼 수 있어요.",
            "만들어 본 잔의 기록(또 만들지, 고른 맛, 메모, 처음 남긴 시각): 기록과 메모는 나에게만 보여요. 맛과 또 만들지는 다섯 명 이상 모이면 닉네임 없이 수만 보여 줘요.",
            "에디터라면 쓴 글과 올린 사진: 사진은 다시 저장해서 촬영 장소 같은 숨은 정보를 지워요.",
            "소식함을 마지막으로 연 시각: 새 소식을 표시하는 데 써요.",
            "로그인을 유지하는 값: 로그인하고 30일이 지나면 쓸 수 없어요.",
        ],
    },
    {
        title: "저장하지 않는 것",
        items: [
            "이메일, 이름, 비밀번호, 전화번호, 생년월일, 프로필 사진",
            "마신 횟수나 장소, 같이 마신 사람",
            "만 19세 이상인지는 가입할 때 확인만 하고 기록하지 않아요.",
        ],
    },
    {
        title: "쓰는 곳과 기간",
        items: [
            "로그인을 유지하고 내 재료와 찜, 직접 올린 글을 보여 주는 데만 써요. 신고한 사람은 다른 회원에게 알리지 않아요. 광고에 쓰거나 다른 곳에 넘기지 않아요.",
            "탈퇴할 때까지 보관하고, 탈퇴하면 바로 지워요. 호스팅 회사(닷홈)의 자동 백업에는 3일 동안 남을 수 있어요.",
            "올린 술에 다른 회원의 노트나 댓글이 있으면 탈퇴한 뒤에도 술 이름과 정보는 닉네임과 사진 없이 남아요.",
            "에디터가 게시한 이야기는 탈퇴한 뒤에도 닉네임 없이 남아요. 남기지 않으려면 탈퇴하기 전에 글을 지워 주세요.",
        ],
    },
    {
        title: "직접 할 수 있는 것",
        items: [
            "내 정보에서 닉네임을 바꾸거나 탈퇴할 수 있어요. 직접 올린 레시피와 댓글, 테이스팅 노트, 한 잔 기록은 언제든 지울 수 있어요.",
            "구글이나 네이버와의 연결은 그 서비스의 계정 설정에서 끊을 수 있어요.",
        ],
    },
];

export default function PrivacyPage() {
    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={uiTokenStyles.heading.page}>개인정보 안내</h1>
            <p className="mt-2 max-w-2xl text-lg">
                로그인하지 않으면 아무것도 저장하지 않아요. 로그인하면 아래 내용만 저장해요.
            </p>
            <div className="mt-8 max-w-2xl space-y-8">
                {SECTIONS.map(({ title, items }) => (
                    <section key={title}>
                        <h2 className={`${uiTokenStyles.heading.section} mb-3`}>{title}</h2>
                        <ul className="list-disc space-y-2 pl-5">
                            {items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </section>
                ))}
                <p className="text-muted">2027년 1월 1일부터 적용해요.</p>
            </div>
        </div>
    );
}
