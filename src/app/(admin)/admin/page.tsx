import type { Metadata } from "next";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import BackupSection from "./BackupSection";
import EditorSection from "./EditorSection";
import MonthlySection from "./MonthlySection";
import ReportSection from "./ReportSection";
import StorySection from "./StorySection";

export const metadata: Metadata = { title: "관리자 화면", robots: { index: false } };

/** 관리 기능은 구역(section) 하나씩 더함 */
export default function AdminPage() {
    return (
        <MemberOnly need="admin">
            <div className={`${uiTokenStyles.layout.gutter} space-y-12 pb-16 pt-5 md:pt-10`}>
                <h1 className={uiTokenStyles.heading.page}>관리자 화면</h1>
                <ReportSection />
                <MonthlySection />
                <EditorSection />
                <StorySection />
                <BackupSection />
            </div>
        </MemberOnly>
    );
}
