import { globalRecipeDefinitions } from './globalRecipeData.generated.ts'
import { makeCountryRecipe } from './globalRecipeFactory.ts'
export const globalRecipes = globalRecipeDefinitions.map(makeCountryRecipe)
