import type { RecipeSuggestion } from '../types'
import Icon from './Icon'
import { recipeImageUrl, recipeImagePosition } from '../media'
import { cuisineName } from '../recipeGuidance'

type RecipeCardProps = {
  recipe: RecipeSuggestion
  onOpen: (recipe: RecipeSuggestion) => void
  onFavorite?: (recipe: RecipeSuggestion) => void
  isFavorite?: boolean
  featured?: boolean
  delay?: number
}

export default function RecipeCard({ recipe, onOpen, onFavorite, isFavorite = false, featured = false, delay = 0 }: RecipeCardProps) {
  return <article className={`${featured ? 'recipe-card' : 'recipe-browser-card'} reveal`} style={{ animationDelay: `${delay}ms` }}>
    <div className="recipe-topline">
      <span className="recipe-badge"><Icon name="sparkle" size={14} /> {recipe.matchedFoods.length === recipe.needs.length ? 'ELİNDEKİLERLE' : recipe.matchedFoods.length ? 'DOLABINA GÖRE' : recipe.isTurkish ? 'POPÜLER TARİF' : recipe.cuisine&&recipe.cuisine!=='Günlük mutfak' ? 'DÜNYA MUTFAĞI' : 'PRATİK FİKİR'}</span>
      {onFavorite && <button className={`recipe-favorite ${isFavorite ? 'is-favorite' : ''}`} type="button" aria-label={isFavorite ? 'Tarifi favorilerden çıkar' : 'Tarifi favorilere ekle'} aria-pressed={isFavorite} onClick={() => onFavorite(recipe)}><Icon name="heart" size={18} /></button>}
    </div>
    <div className="recipe-art"><img src={recipeImageUrl(recipe.id)} style={{objectPosition:recipeImagePosition(recipe.id)}} alt="" loading="lazy" /></div>
    <p className="eyebrow recipe-eyebrow">{cuisineName(recipe)} · {recipe.category}</p>
    <h2>{recipe.title}</h2>
    <div className="ingredient-tags">
      {recipe.matchedFoods.slice(0,3).map((food,index) => <span key={`${food.id}-${index}`}>{food.name}</span>)}
      {recipe.missing.slice(0,Math.max(1,4-recipe.matchedFoods.slice(0,3).length)).map((item) => <span className="missing-ingredient" key={item}>+ {item}</span>)}
      <span className="extra-ingredients">{recipe.needs.length} malzeme · Tümünü gör</span>
    </div>
    <div className="recipe-bottom"><span><Icon name="clock" size={15} /> {recipe.minutes} dakika</span><span>{recipe.difficulty}</span></div>
    <button className="recipe-button" type="button" onClick={() => onOpen(recipe)}>Tarife göz at <Icon name="arrow" size={17} /></button>
  </article>
}
