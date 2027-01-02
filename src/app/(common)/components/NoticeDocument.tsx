import type { ReactNode } from "react";
import { uiTokenStyles } from "./uiTokens";

export interface NoticeSection {
    title: string;
    items: string[];
}

/** 개인정보 처리방침과 이용약관처럼 항목을 나눠 적은 안내 글 */
export default function NoticeDocument({
    title,
    intro,
    sections,
    footer,
}: {
    title: string;
    intro: string;
    sections: NoticeSection[];
    footer: ReactNode;
}) {
    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <h1 className={uiTokenStyles.heading.page}>{title}</h1>
            <p className="mt-2 max-w-2xl text-lg">{intro}</p>
            <div className="mt-8 max-w-2xl space-y-8">
                {sections.map((section, index) => (
                    <section key={section.title}>
                        <h2 className={`${uiTokenStyles.heading.section} mb-3`}>
                            {index + 1}. {section.title}
                        </h2>
                        <ul className="list-disc space-y-2 pl-5">
                            {section.items.map((item) => (
                                <li key={item}>{item}</li>
                            ))}
                        </ul>
                    </section>
                ))}
                <div className="space-y-2 border-t border-line pt-6">{footer}</div>
            </div>
        </div>
    );
}
