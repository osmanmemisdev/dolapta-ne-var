import type { CookingExperience, CookingStep, Recipe } from './types'

export const EXPERIENCE_KEY = 'dolapta-ne-var-cooking-experience-v1'
export function isCookingExperience(value: unknown): value is CookingExperience {
  return value === 'beginner' || value === 'experienced'
}
export function cookingSteps(recipe: Recipe, experience: CookingExperience): CookingStep[] {
  if (experience === 'beginner' && recipe.guide) return recipe.guide.steps
  return recipe.steps.map((instruction, index) => ({ title: `Adım ${index + 1}`, instruction, minutes: recipe.stepTimers?.[index] }))
}
export function formatIngredient(ingredient: string, recipe: Recipe, servings: number) {
  const amount = recipe.ingredientAmounts?.[ingredient]
  if (!amount) return ingredient
  const quantity = amount.quantity * servings / (recipe.baseServings ?? 1)
  return `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(quantity)} ${amount.unit} ${ingredient}`
}
export function cuisineName(recipe: Recipe) {
  return recipe.cuisine ?? (recipe.isTurkish ? 'Türkiye' : 'Günlük mutfak')
}
