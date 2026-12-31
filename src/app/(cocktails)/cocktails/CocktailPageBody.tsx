"use client";

import React, { useState } from "react";
import CocktailCard from "@/app/(home)/cocktailCard";
import AddCocktailCard from "./AddCocktailCard";
import AddCocktailModal from "./AddCocktailModal";
import { Ingredient } from "@/app/(ingredients)/ingredients/page";
import { Cocktail } from "../typeinterface";
import SearchBox from "@/app/common/components/searchBox";
import { uiTokenStyles } from "@/app/(common)/components/uiTokens";

interface AddCocktailForm {
    glass: string[];
    method: string[];
    ingredients: Ingredient[];
}

function CocktailPageBody({ cocktails, addForm }: { cocktails: Cocktail[]; addForm: AddCocktailForm | null }) {
    const [modalOpen, setModalOpen] = useState(false);
    const [searchValue, setSearchValue] = useState("");

    return (
        <>
            <SearchBox placeHolder="칵테일 검색" setSearchValue={setSearchValue} />
            <div className={`${uiTokenStyles.layout.content} mt-4`}>
                {searchValue === ""
                    ? cocktails.map((cocktail, index) => (
                          <CocktailCard
                              key={index}
                              imagePath={cocktail.imagePath}
                              cocktailName={cocktail.cocktailName}
                              description={cocktail.description}
                          />
                      ))
                    : cocktails
                          .filter((cocktail) => cocktail.cocktailName.includes(searchValue))
                          .map((cocktail, index) => (
                              <CocktailCard
                                  key={index}
                                  imagePath={cocktail.imagePath}
                                  cocktailName={cocktail.cocktailName}
                                  description={cocktail.description}
                              />
                          ))}
                {modalOpen && addForm && <AddCocktailModal {...addForm} setModalOpen={setModalOpen} />}
                {addForm && (
                    <AddCocktailCard
                        imagePath={"/assets/questionMark.png"}
                        name="더 추가하려면 클릭하세요"
                        description="나만의 칵테일을 저장해 보세요"
                        setModalOpen={setModalOpen}
                    />
                )}
            </div>
        </>
    );
}

export default CocktailPageBody;
