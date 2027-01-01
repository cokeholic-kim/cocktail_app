export interface Ingredient{
    ingredientName: string;
    volume: number | null;
    unit: string;
    imagePath: string;
  }
  
export interface Cocktail{
    cocktailName: string;
    proof: number;
    glass: string;
    method: string;
    garnish: string | null;
    description: string | null;
    imagePath: string;
    ingredients: Ingredient[];
    status:string,
  }

/** 이름과 그림을 보여 주는 데 필요한 것. 공식 칵테일과 회원 레시피가 함께 씀 */
export type Drink = Pick<Cocktail, "cocktailName" | "glass" | "garnish" | "imagePath" | "ingredients">;
