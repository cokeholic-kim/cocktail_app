"use client";

import { useSearchParams } from "next/navigation";
import { DetailNotice } from "@/app/(common)/components/detailNotice";
import { useApiBody } from "@/app/(common)/useApiBody";
import { useLoginContext } from "@/app/(context)/LoginContext";
import type { DrinkDetail } from "../../drink";
import DrinkForm from "./DrinkForm";

/** 새로 올리기와 고치기(id)를 주소로 구분해 입력 칸을 채움 */
export default function DrinkEditor() {
    const params = useSearchParams();
    const id = params.get("id");

    return id ? <SavedDrink key={id} id={Number(id) || 0} /> : <DrinkForm startName={params.get("name") ?? ""} />;
}

function SavedDrink({ id }: { id: number }) {
    const { isAdmin } = useLoginContext();
    const result = useApiBody<DrinkDetail>(`/drink/getDetail?id=${id}`);

    if (!result?.ok || (!result.data.drink.isMine && !isAdmin)) {
        return (
            <DetailNotice
                // 남이 올린 술은 고칠 수 없으므로 없는 술과 똑같이 안내함
                result={result?.ok ? { ok: false, data: null, status: 400, error: "Not mine" } : result}
                name="술"
                listPath="/drinks"
                listLabel="술 노트"
            />
        );
    }
    return <DrinkForm saved={result.data.drink} />;
}
