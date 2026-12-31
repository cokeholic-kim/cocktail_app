import type { Metadata } from "next";
import MemberOnly from "@/app/(common)/components/MemberOnly";
import MyRecipeList from "./MyRecipeList";

export const metadata: Metadata = { title: "내 레시피" };

export default function MyRecipesPage() {
    return (
        <MemberOnly need="member">
            <MyRecipeList />
        </MemberOnly>
    );
}
