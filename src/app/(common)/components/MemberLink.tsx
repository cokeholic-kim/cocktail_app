import Link from "next/link";
import { memberPath } from "@/app/(common)/detailPaths";

/** 누르면 그 회원이 올린 레시피를 보여 주는 닉네임 */
export default function MemberLink({ nickName }: { nickName: string }) {
    return (
        <Link href={memberPath(nickName)} className="font-semibold hover:text-seokganju hover:underline hover:underline-offset-4">
            {nickName}
        </Link>
    );
}
