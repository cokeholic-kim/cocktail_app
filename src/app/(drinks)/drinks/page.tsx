"use client";

import { Suspense } from "react";
import MemberPageLink from "@/app/(common)/components/MemberPageLink";
import SearchBox from "@/app/common/components/searchBox";
import { NoticePanel } from "@/app/(common)/components/dataStateNotice";
import FilterGroup from "@/app/(common)/components/FilterGroup";
import ListFallback from "@/app/(common)/components/ListFallback";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import { useDebounced } from "@/app/(common)/useDebounced";
import { useQueryState } from "@/app/(common)/useQueryState";
import MonthlyLink from "@/app/(monthly)/MonthlyLink";
import { DRINK_KINDS, newDrinkPath } from "../drink";
import NoteList from "../NoteList";
import DrinkChunk from "./DrinkChunk";

const TITLE = "술 노트";
const DESCRIPTION = "마셔 본 술에 별점과 느낌을 남기고 이야기를 나눠요.";

const VIEW_OPTIONS = [
    { value: "", label: "술" },
    { value: "notes", label: "새 노트" },
];
const SORT_OPTIONS = [
    { value: "", label: "노트 많은 순" },
    { value: "new", label: "새로 올라온 순" },
];
const KIND_OPTIONS = [{ value: "", label: "전체" }, ...Object.entries(DRINK_KINDS).map(([value, label]) => ({ value, label }))];

/** 주소에 큰 수를 적어도 요청이 쏟아지지 않게 막는 한도 */
const MAX_PAGE_COUNT = 50;
/** 서버가 찾는 말로 받는 길이 */
const KEYWORD_MAX_LENGTH = 60;

function DrinkList() {
    const { params, update } = useQueryState();
    const keyword = params.get("q") ?? "";
    const settledKeyword = useDebounced(keyword.trim().slice(0, KEYWORD_MAX_LENGTH));
    const kind = params.get("kind") ?? "";
    const sort = params.get("sort") ?? "";
    // 뒤로 돌아와도 보던 자리가 남도록 몇 쪽까지 봤는지 주소에 적음
    const pageCount = Math.min(MAX_PAGE_COUNT, Math.max(1, Math.floor(Number(params.get("show"))) || 1));
    const filter = Object.entries({ q: settledKeyword, kind, sort })
        .filter(([, value]) => value)
        .map(([name, value]) => `&${name}=${encodeURIComponent(value)}`)
        .join("");

    return (
        <>
            <SearchBox
                label="술 찾기"
                hideLabel
                placeHolder="술 이름으로 찾기. 예: 조니워커"
                value={keyword}
                setSearchValue={(value) => update({ q: value, show: "" })}
            />
            <div className="mb-5 mt-3 flex flex-col gap-2">
                <FilterGroup label="종류" options={KIND_OPTIONS} selected={kind} onSelect={(value) => update({ kind: value, show: "" })} />
                {/* 찾는 중에는 결과가 바로 보이게 줄임 */}
                {!keyword && (
                    <FilterGroup label="순서" options={SORT_OPTIONS} selected={sort} onSelect={(value) => update({ sort: value, show: "" })} />
                )}
            </div>
            {!keyword && <MonthlyLink className="mb-5 max-w-3xl" />}
            <div className={uiTokenStyles.layout.grid}>
                {Array.from({ length: pageCount }, (_, index) => (
                    <DrinkChunk
                        key={index}
                        page={index + 1}
                        filter={filter}
                        keyword={settledKeyword}
                        onMore={
                            index === pageCount - 1 && pageCount < MAX_PAGE_COUNT
                                ? () => update({ show: String(pageCount + 1) })
                                : undefined
                        }
                    />
                ))}
            </div>
        </>
    );
}

function DrinkNotes() {
    const { params, update } = useQueryState();
    const view = params.get("view") ?? "";

    return (
        <div className={`${uiTokenStyles.layout.gutter} pb-16 pt-5 md:pt-10`}>
            <div className="flex items-center justify-between gap-3">
                <h1 className={uiTokenStyles.heading.page}>{TITLE}</h1>
                <MemberPageLink href={newDrinkPath()} reason="drink" className={`${uiTokenStyles.button.primary} shrink-0`}>
                    술 올리기
                </MemberPageLink>
            </div>
            <p className="mb-4 mt-1 text-muted">{DESCRIPTION}</p>
            <div className="mb-4">
                <FilterGroup label="보기" options={VIEW_OPTIONS} selected={view} onSelect={(value) => update({ view: value })} />
            </div>
            {view === "notes" ? (
                <div className="mt-7 max-w-3xl">
                    <NoteList
                        showDrink
                        empty={<NoticePanel title="아직 노트가 없어요" description="마셔 본 술을 찾아 첫 노트를 남겨 보세요." />}
                    />
                </div>
            ) : (
                // 보기를 바꾸면 주소를 다시 읽음
                <DrinkList />
            )}
        </div>
    );
}

// 정적 빌드에서 주소의 쿼리를 읽는 컴포넌트는 Suspense 안에 있어야 함
export default function DrinksPage() {
    return (
        <Suspense fallback={<ListFallback title={TITLE} description={DESCRIPTION} />}>
            <DrinkNotes />
        </Suspense>
    );
}
