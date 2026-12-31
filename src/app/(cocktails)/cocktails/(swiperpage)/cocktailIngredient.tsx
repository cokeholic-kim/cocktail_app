import React, { useState } from "react";
import type { Ingredient } from "@/app/(ingredients)/ingredients/page";
import SearchBox from "@/app/common/components/searchBox";
import IngredientChip from "@/app/(common)/components/IngredientChip";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";
import type { CocktailRequest } from "../AddCocktailSwiper";
import NewIngredientForm from "./(newIngredient)/NewIngredientForm";

interface CocktailIngredientProps {
    ingredients: Ingredient[];
    cocktailRequest: CocktailRequest;
    setCocktailRequest: React.Dispatch<React.SetStateAction<CocktailRequest>>;
}

function CocktailIngredient({ ingredients, cocktailRequest, setCocktailRequest }: CocktailIngredientProps) {
    const [searchValue, setSearchValue] = useState("");
    const [newIngredientPage, setNewIngredientPage] = useState(false);

    if (newIngredientPage) {
        return <NewIngredientForm setNewIngredientPage={setNewIngredientPage} />;
    }

    const selectedNames = cocktailRequest.ingredients.map(({ ingredientName }) => ingredientName);

    const toggle = (ingredient: Ingredient) => {
        setCocktailRequest((prevState) => {
            const others = prevState.ingredients.filter(
                ({ ingredientName }) => ingredientName !== ingredient.ingredientName
            );
            return {
                ...prevState,
                ingredients:
                    others.length < prevState.ingredients.length ? others : [...prevState.ingredients, ingredient],
            };
        });
    };

    return (
        <div className="space-y-4 p-1">
            <SearchBox
                label="재료를 선택해 주세요"
                placeHolder="재료 이름으로 찾기"
                value={searchValue}
                setSearchValue={setSearchValue}
            />
            <div className="flex max-h-[50vh] flex-wrap gap-2 overflow-y-auto p-1">
                {ingredients
                    .filter(({ ingredientName }) => ingredientName.includes(searchValue.trim()))
                    .map((ingredient) => (
                        <IngredientChip
                            key={ingredient.ingredientName}
                            name={ingredient.ingredientName}
                            selected={selectedNames.includes(ingredient.ingredientName)}
                            onToggle={() => toggle(ingredient)}
                        />
                    ))}
            </div>
            <button type="button" className={uiTokenStyles.button.secondary} onClick={() => setNewIngredientPage(true)}>
                목록에 없는 재료 등록
            </button>
        </div>
    );
}

export default CocktailIngredient;
