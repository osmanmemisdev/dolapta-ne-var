export type Food = {
  id: number
  name: string
  category: string
  amount: string
  expiresAt: string
  tone: string
  imageId?: string
  storage?: string
}

export type Filter = 'Tümü' | 'Yaklaşan' | 'Bugün'
export type Modal = 'add' | 'recipe' | 'shopping' | 'plan' | 'cook' | 'credits' | 'backup' | null
export type NavTarget = 'home' | 'pantry' | 'recipes' | 'impact'
export type CookingExperience = 'beginner' | 'experienced'
export type CookingStep = { title: string; instruction: string; tip?: string; doneWhen?: string; minutes?: number }
export type RecipeGuide = { equipment: string[]; prepNote?: string; steps: CookingStep[] }

export type Recipe = {
  id: string
  title: string
  category: string
  isTurkish: boolean
  cuisine?: string
  description?: string
  servingNote?: string
  guide?: RecipeGuide
  basicIngredients?: string[]
  sources?: { title: string; url: string }[]
  needs: string[]
  extras: string[]
  minutes: number
  servings: string
  baseServings?: number
  ingredientAmounts?: Record<string, { quantity: number; unit: string }>
  stepTimers?: Record<number, number>
  difficulty: string
  steps: string[]
}

export type RecipeSuggestion = Recipe & { matchedFoods: Food[]; missing: string[]; score: number }

export type ShoppingListItem = { id: string; name: string; amount: string; checked: boolean }
export type MealPlan = Record<string, string>
