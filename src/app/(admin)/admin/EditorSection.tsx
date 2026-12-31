"use client";

import { type FormEvent, useCallback, useEffect, useRef, useState } from "react";
import TextField from "@/app/(common)/components/TextField";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { fetchApiBody } from "@/app/(common)/fetchUtils";
import { postApi } from "@/app/(common)/memberApi";
import type { MemberRole } from "@/app/(context)/LoginContext";

interface FoundMember {
    nickName: string;
    role: MemberRole;
}

const ROLE_LABELS: Record<MemberRole, string> = {
    ROLE_USER: "회원",
    ROLE_EDITOR: "에디터",
    ROLE_ADMIN: "관리자",
};

/** 회원을 찾아 에디터로 정하거나 거둠. 찾기 전에는 지금의 관리자와 에디터를 보여 줌 */
export default function EditorSection() {
    const [input, setInput] = useState("");
    const [searched, setSearched] = useState("");
    const [members, setMembers] = useState<FoundMember[] | null>(null);
    const [message, setMessage] = useState<string | null>(null);

    const latestLoad = useRef(0);

    const load = useCallback(async (nickName: string) => {
        const turn = ++latestLoad.current;
        const result = await fetchApiBody<FoundMember[]>(`/admin/members?nickName=${encodeURIComponent(nickName)}`);
        // 먼저 찾은 결과가 늦게 와서 나중에 찾은 결과를 덮지 않게 함
        if (turn !== latestLoad.current) {
            return;
        }
        if (result.ok) {
            setMembers(result.data);
            setSearched(nickName);
        } else {
            setMessage("회원 목록을 불러오지 못했어요. 잠시 뒤 다시 시도해 주세요.");
        }
    }, []);

    useEffect(() => {
        // eslint-disable-next-line react-hooks/set-state-in-effect
        void load("");
    }, [load]);

    const search = (event: FormEvent) => {
        event.preventDefault();
        setMessage(null);
        void load(input.trim());
    };

    const changeRole = async (member: FoundMember, role: MemberRole) => {
        const result = await postApi("/admin/role", { nickName: member.nickName, role });
        setMessage(
            result.ok
                ? `${member.nickName} 님을 ${role === "ROLE_EDITOR" ? "에디터로 정했어요." : "에디터에서 뺐어요."}`
                : "바꾸지 못했어요. 잠시 뒤 다시 시도해 주세요.",
        );
        if (result.ok) {
            await load(searched);
        }
    };

    return (
        <section aria-label="에디터" className="max-w-2xl">
            <h2 className={uiTokenStyles.heading.section}>에디터</h2>
            <p className="mt-1 text-muted">에디터는 이야기를 쓰고, 자기가 쓴 글을 고치거나 내릴 수 있어요.</p>
            <form role="search" className="mt-4 flex items-end gap-3" onSubmit={search}>
                <div className="flex-1">
                    <TextField
                        label="닉네임으로 회원 찾기"
                        name="memberNickName"
                        autoComplete="off"
                        maxLength={20}
                        value={input}
                        onChange={(event) => setInput(event.target.value)}
                    />
                </div>
                <button type="submit" className={`${uiTokenStyles.button.secondary} shrink-0`}>
                    찾기
                </button>
            </form>
            <p role="status" className="mt-3 min-h-[1.5em]">
                {message}
            </p>
            {members && (
                <>
                    <h3 className="mt-2 font-semibold">{searched ? `‘${searched}’ 찾은 결과` : "지금 관리자와 에디터"}</h3>
                    {members.length === 0 && <p className="mt-2 text-muted">맞는 회원이 없어요.</p>}
                    <ul className="mt-2">
                        {members.map((member) => (
                            <li key={member.nickName} className="flex min-h-[64px] items-center gap-3 border-b border-line">
                                <span className="min-w-0 flex-1">
                                    <span className="font-semibold">{member.nickName}</span>
                                    <span className="ml-2 text-muted">{ROLE_LABELS[member.role] ?? "회원"}</span>
                                </span>
                                {member.role !== "ROLE_ADMIN" && (
                                    <button
                                        type="button"
                                        className={uiTokenStyles.button.text}
                                        aria-label={`${member.nickName} ${member.role === "ROLE_EDITOR" ? "에디터에서 빼기" : "에디터로 정하기"}`}
                                        onClick={() =>
                                            changeRole(member, member.role === "ROLE_EDITOR" ? "ROLE_USER" : "ROLE_EDITOR")
                                        }
                                    >
                                        {member.role === "ROLE_EDITOR" ? "에디터에서 빼기" : "에디터로 정하기"}
                                    </button>
                                )}
                            </li>
                        ))}
                    </ul>
                </>
            )}
        </section>
    );
}
