import type { Metadata } from "next";
import PhotoCreditText from "@/app/(common)/components/PhotoCreditText";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { PHOTO_CREDITS } from "@/app/(common)/photoCredits";

export const metadata: Metadata = {
    title: "사진 출처",
    description: "술래에 나오는 칵테일 사진을 찍은 사람과 사용 조건을 알려 드려요.",
    alternates: { canonical: "/photos" },
};

/** 목록처럼 사진만 작게 나오는 화면의 출처를 한곳에 모음 */
export default function PhotosPage() {
    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={uiTokenStyles.heading.page}>사진 출처</h1>
            <p className="mt-2 max-w-2xl text-lg">
                아래 칵테일 사진은 위키미디어 공용에서 가져왔어요. 고친 사진도 원래 사진과 같은 조건으로 쓸 수 있어요.
            </p>
            <ul className="mt-8 max-w-2xl">
                {PHOTO_CREDITS.map((credit) => (
                    <li key={credit.imagePath} className="border-b border-line py-3">
                        <span className="block font-semibold">{credit.cocktailName}</span>
                        <PhotoCreditText credit={credit} />
                    </li>
                ))}
            </ul>
        </div>
    );
}
