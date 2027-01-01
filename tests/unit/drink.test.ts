import { describe, expect, it } from "vitest";
import { drinkDetailPath, drinkFacts, newDrinkPath } from "../../src/app/(drinks)/drink";
import { findDrinkError, toDrinkBody, type DrinkFormValues } from "../../src/app/(drinks)/drinkForm";
import { newsPath, newsText, type News } from "../../src/app/(user)/my/news/news";

const values = (patch: Partial<DrinkFormValues> = {}): DrinkFormValues => ({
    name: " 참이슬 후레쉬 ",
    kind: "SOJU",
    origin: "",
    proof: "",
    description: "",
    ...patch,
});

describe("술 올리기", () => {
    it("도수는 비워도 되고 단위를 붙여 적어도 읽습니다", () => {
        expect(toDrinkBody(values())).toEqual({ name: "참이슬 후레쉬", kind: "SOJU", origin: "", proof: null, description: "" });
        expect(toDrinkBody(values({ proof: "15.7도" })).proof).toBe(15.7);
        expect(toDrinkBody(values({ proof: "0" })).proof).toBe(0);
        expect(findDrinkError(values({ proof: "15.7 %" }))).toBeNull();
    });

    it("저장할 수 없는 까닭을 알려 줍니다", () => {
        expect(findDrinkError(values({ name: " " }))).toContain("이름");
        expect(findDrinkError(values({ kind: "" }))).toContain("종류");
        expect(findDrinkError(values({ proof: "사십" }))).toContain("도수");
        expect(findDrinkError(values({ proof: "101" }))).toContain("도수");
    });
});

describe("술 화면의 글과 주소", () => {
    it("아는 정보만 이어서 씁니다", () => {
        expect(drinkFacts({ kind: "WHISKY", origin: "스코틀랜드", proof: 40 })).toBe("위스키, 스코틀랜드, 40도");
        expect(drinkFacts({ kind: "BEER", origin: "", proof: null })).toBe("맥주");
    });

    it("찾던 이름과 펼칠 노트를 주소에 담습니다", () => {
        expect(new URL(newDrinkPath("잭 & 콜라"), "https://example.com").searchParams.get("name")).toBe("잭 & 콜라");
        expect(drinkDetailPath(3)).toBe("/drinks/detail?id=3");
        expect(drinkDetailPath(3, 7)).toBe("/drinks/detail?id=3&note=7");
    });
});

describe("술과 노트의 소식", () => {
    const news = (patch: Partial<News>): News => ({
        type: "LIKE",
        nickName: "손님",
        count: 1,
        content: null,
        recipeId: null,
        storyId: null,
        drinkId: 3,
        noteId: 7,
        title: "테라",
        createdAt: 0,
        isNew: true,
        ...patch,
    });

    it("내 노트와 내가 올린 술을 구분해서 말합니다", () => {
        expect(newsText(news({ count: 2 }))).toBe("내 ‘테라’ 노트에 공감 2개");
        expect(newsText(news({ type: "COMMENT" }))).toBe("손님 님이 내 ‘테라’ 노트에 댓글을 남겼어요");
        expect(newsText(news({ type: "NOTE" }))).toBe("손님 님이 내가 올린 ‘테라’에 테이스팅 노트를 남겼어요");
        expect(newsText(news({ type: "COMMENT", noteId: null }))).toBe("손님 님이 ‘테라’에 댓글을 남겼어요");
    });

    it("노트 소식은 그 노트로, 술의 댓글 소식은 댓글 자리로 갑니다", () => {
        expect(newsPath(news({ type: "COMMENT" }))).toBe("/drinks/detail?id=3&note=7");
        expect(newsPath(news({ type: "COMMENT", noteId: null }))).toBe("/drinks/detail?id=3&reaction=COMMENT");
    });
});
