import type { PhotoCredit } from "@/app/(common)/photoCredits";

const LINK = "underline underline-offset-4";

/** 찍은 사람과 원본, 사용 조건, 고친 점 */
export default function PhotoCreditText({ credit }: { credit: PhotoCredit }) {
    return (
        <>
            <a href={credit.sourceUrl} target="_blank" rel="noreferrer" className={LINK}>
                {credit.author}, 위키미디어 공용
            </a>
            {" · "}
            <a href={credit.licenseUrl} target="_blank" rel="license noreferrer" className={LINK}>
                {credit.license}
            </a>
            {" · "}
            {credit.change}
        </>
    );
}
