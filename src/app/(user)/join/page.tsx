import type { Metadata } from "next";
import JoinForm from "./JoinForm";

export const metadata: Metadata = { title: "회원가입" };

export default function JoinPage() {
    return <JoinForm />;
}
