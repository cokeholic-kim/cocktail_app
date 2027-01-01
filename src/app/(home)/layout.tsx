import type { Metadata } from "next";
import { SITE_URL } from "@/app/(common)/common";

export const metadata: Metadata = { alternates: { canonical: "/" } };

// 검색 결과에 주소 대신 사이트 이름이 보이게 함
const siteSchema = { "@context": "https://schema.org", "@type": "WebSite", name: "술래", url: `${SITE_URL}/` };

export default function HomeLayout({ children }: { children: React.ReactNode }) {
    return (
        <>
            <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: JSON.stringify(siteSchema) }} />
            {children}
        </>
    );
}
