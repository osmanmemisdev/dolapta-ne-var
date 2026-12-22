import { useMemo, useState } from 'react'
import type { CookingExperience, MealPlan, RecipeSuggestion } from '../types'
import RecipeCard from '../components/RecipeCard'
import Icon from '../components/Icon'
import ExperienceSelector from '../components/ExperienceSelector'
import WeeklyMealPlan from '../components/WeeklyMealPlan'
import { cuisineName } from '../recipeGuidance'
import { normalizeFoodName } from '../foodPhotos'
import { countries } from '../countries.generated'

type RecipesPageProps = {
 recipes:RecipeSuggestion[];experience:CookingExperience;onExperience:(value:CookingExperience)=>void;favoriteIds:string[];mealPlan:MealPlan;shoppingCount:number
 onOpenRecipe:(recipe:RecipeSuggestion)=>void;onFavorite:(recipe:RecipeSuggestion)=>void;onOpenShopping:()=>void;onOpenPlanPicker:(date?:string)=>void;onRemovePlan:(date:string)=>void;onGoToPantry:()=>void
}
type Scope='all'|'turkish'|'world'
export default function RecipesPage({recipes,experience,onExperience,favoriteIds,mealPlan,shoppingCount,onOpenRecipe,onFavorite,onOpenShopping,onOpenPlanPicker,onRemovePlan,onGoToPantry}:RecipesPageProps){
 const [search,setSearch]=useState(''),[activeCategory,setActiveCategory]=useState('Tümü'),[showFavorites,setShowFavorites]=useState(false)
 const [scope,setScope]=useState<Scope>('all'),[cuisine,setCuisine]=useState('Tümü'),[difficulty,setDifficulty]=useState('Tümü')
 const [paging,setPaging]=useState({key:'',limit:24})
 const countryNames=new Set(countries.map(country=>country.name))
 const regions=[...new Set(countries.map(country=>country.region))]
 const categories=useMemo(()=>['Tümü',...new Set(recipes.map(recipe=>recipe.category))],[recipes])
 const cuisines=useMemo(()=>[...new Set(recipes.filter(recipe=>!recipe.isTurkish&&recipe.cuisine!=='Günlük mutfak').map(cuisineName))].sort((a,b)=>a.localeCompare(b,'tr')),[recipes])
 const filteredRecipes=useMemo(()=>{
  const query=normalizeFoodName(search)
  return recipes.filter(recipe=>{
   const isWorld=!recipe.isTurkish&&cuisineName(recipe)!=='Günlük mutfak'
   const scopeMatches=scope==='all'||(scope==='turkish'?recipe.isTurkish:isWorld)
   const cuisineMatches=cuisine==='Tümü'||cuisineName(recipe)===cuisine
   const difficultyMatches=difficulty==='Tümü'||(difficulty==='Kolay'?recipe.difficulty.includes('kolay')||recipe.difficulty==='Kolay':recipe.difficulty==='Orta')
   const searchable=normalizeFoodName([recipe.title,recipe.category,cuisineName(recipe),recipe.description??'',...recipe.needs,...recipe.extras].join(' '))
   return scopeMatches&&cuisineMatches&&difficultyMatches&&(activeCategory==='Tümü'||recipe.category===activeCategory)&&(!showFavorites||favoriteIds.includes(recipe.id))&&(!query||searchable.includes(query))
  })
 },[recipes,search,scope,cuisine,difficulty,activeCategory,showFavorites,favoriteIds])
 const filterKey=JSON.stringify([search,scope,cuisine,difficulty,activeCategory,showFavorites])
 const visibleLimit=paging.key===filterKey?paging.limit:24
 const displayedRecipes=filteredRecipes.slice(0,visibleLimit)
 const pantryRecipes=displayedRecipes.filter(recipe=>recipe.matchedFoods.length>0)
 const turkishRecipes=displayedRecipes.filter(recipe=>recipe.matchedFoods.length===0&&recipe.isTurkish)
 const worldRecipes=displayedRecipes.filter(recipe=>recipe.matchedFoods.length===0&&!recipe.isTurkish&&cuisineName(recipe)!=='Günlük mutfak')
 const quickRecipes=displayedRecipes.filter(recipe=>recipe.matchedFoods.length===0&&cuisineName(recipe)==='Günlük mutfak')
 const reset=()=>{setSearch('');setScope('all');setCuisine('Tümü');setDifficulty('Tümü');setActiveCategory('Tümü');setShowFavorites(false)}
 const cardGrid=(items:RecipeSuggestion[])=><div className="recipe-browser-grid">{items.map((recipe,index)=><RecipeCard key={recipe.id} recipe={recipe} onOpen={onOpenRecipe} onFavorite={onFavorite} isFavorite={favoriteIds.includes(recipe.id)} delay={Math.min(index*45,360)}/>)}</div>
 return <section className="recipes-page reveal">
  <div className="recipes-intro-card world-recipes-intro"><div className="world-intro-mark"><Icon name="globe" size={42}/></div><div><p className="eyebrow">DÜNYADAN DOLABINA</p><h2>Dünyadan sofrana.</h2><p>Bir ülke seç; sevilen bir yemeği kendi hızında pişir.</p><span className="world-catalog-count">{recipes.length} tarif · {new Set(recipes.map(cuisineName).filter(name=>countryNames.has(name))).size} ülke</span></div></div>
  <ExperienceSelector value={experience} onChange={onExperience}/>
  <div className="cuisine-explorer"><div className="cuisine-scope" role="group" aria-label="Mutfak seçimi">{([{id:'all',label:'Tüm mutfaklar'},{id:'turkish',label:'Türk mutfağı'},{id:'world',label:'Dünya mutfağı'}] as const).map(item=><button key={item.id} type="button" aria-pressed={scope===item.id} onClick={()=>{setScope(item.id);setCuisine('Tümü');setActiveCategory('Tümü')}}>{item.id==='world'&&<Icon name="globe" size={16}/>} {item.label}</button>)}</div><div className="cuisine-selects">{scope!=='turkish'&&<label>Ülke / bölge<select value={cuisine} onChange={event=>{setCuisine(event.target.value);setActiveCategory('Tümü')}}><option value="Tümü">Tümü</option>{regions.map(region=><optgroup key={region} label={region}>{countries.filter(country=>country.region===region&&(cuisines.includes(country.name)||(scope==='all'&&country.code==='TR'))).sort((a,b)=>a.name.localeCompare(b.name,'tr')).map(country=><option key={country.code}>{country.name}</option>)}</optgroup>)}<optgroup label='Bölgesel mutfaklar'>{cuisines.filter(name=>!countryNames.has(name)).map(name=><option key={name}>{name}</option>)}</optgroup></select></label>}<label>Tarif zorluğu<select value={difficulty} onChange={event=>setDifficulty(event.target.value)}><option value="Tümü">Tüm zorluklar</option><option value="Kolay">Kolay tarifler</option><option value="Orta">Biraz pratik isteyenler</option></select></label></div></div>
  <div className="recipe-discovery-bar"><label className="recipe-search"><Icon name="search" size={18}/><span className="visually-hidden">Tarif veya malzeme ara</span><input type="search" value={search} onChange={event=>setSearch(event.target.value)} placeholder="Tarif, malzeme ya da mutfak ara"/></label><button className="shopping-list-open" type="button" aria-label="Alışveriş listem" onClick={onOpenShopping}><Icon name="basket" size={17}/><span>Alışveriş listem</span>{shoppingCount>0&&<strong>{shoppingCount}</strong>}</button><span className="recipe-result-count" role="status"><strong>{filteredRecipes.length}</strong> / {recipes.length} tarif</span></div>
  <div className="recipe-filter-tools"><div className="recipe-category-row" role="group" aria-label="Tarif kategorileri">{categories.map(category=><button key={category} type="button" className={`recipe-category-chip ${activeCategory===category?'active':''}`} aria-pressed={activeCategory===category} onClick={()=>setActiveCategory(category)}>{category}</button>)}</div><button className={`favorites-filter ${showFavorites?'active':''}`} type="button" aria-pressed={showFavorites} onClick={()=>setShowFavorites(value=>!value)}><Icon name="heart" size={15}/> Favorilerim <span>{favoriteIds.length}</span></button></div>
  {filteredRecipes.length===0?<div className="recipes-empty-state"><span className="empty-state-icon"><Icon name={showFavorites?'heart':'search'} size={22}/></span><h2>{showFavorites?'Bu seçimde favori tarifin yok.':'Bu seçimle tarif bulamadık.'}</h2><p>Aramayı veya mutfak filtrelerini değiştirebilir, tüm tarifleri yeniden görebilirsin.</p><button className="primary-button" type="button" onClick={reset}>Tüm tarifleri göster</button></div>:<>
   {pantryRecipes.length>0&&<section className="recipe-shelf" aria-labelledby="pantry-recipe-title"><div className="recipe-shelf-heading"><div><p className="eyebrow">DOLABINDAN İLHAM AL</p><h2 id="pantry-recipe-title">Elindekilerle yapabileceklerin</h2></div><span>{pantryRecipes.length} tarif</span></div>{cardGrid(pantryRecipes)}</section>}
   {worldRecipes.length>0&&<section className="recipe-shelf world-recipe-shelf" aria-labelledby="world-recipe-title"><div className="recipe-shelf-heading"><div><p className="eyebrow">BİR TABAKLA YENİ YERLERE</p><h2 id="world-recipe-title">Dünya mutfağından sevilenler</h2><p>Farklı mutfakların tanınan yemeklerini evinde dene.</p></div><span>{worldRecipes.length} tarif</span></div>{cardGrid(worldRecipes)}</section>}
   {turkishRecipes.length>0&&<section className="recipe-shelf popular-recipe-shelf" aria-labelledby="popular-recipe-title"><div className="recipe-shelf-heading"><div><p className="eyebrow">SEVİLENLERDEN KLASİKLERE</p><h2 id="popular-recipe-title">Popüler Türk tarifleri</h2><p>Evinden tanıdığın lezzetleri, seçtiğin anlatımla hazırla.</p></div><span>{turkishRecipes.length} tarif</span></div>{cardGrid(turkishRecipes)}</section>}
   {quickRecipes.length>0&&<section className="recipe-shelf" aria-labelledby="quick-recipe-title"><div className="recipe-shelf-heading"><div><p className="eyebrow">GÜNÜ KURTARANLAR</p><h2 id="quick-recipe-title">Pratik tarif fikirleri</h2></div><span>{quickRecipes.length} tarif</span></div>{cardGrid(quickRecipes)}</section>}
  </>}
  {displayedRecipes.length<filteredRecipes.length&&<div className='recipe-load-more'><p>{displayedRecipes.length} / {filteredRecipes.length} tarif gösteriliyor</p><button type='button' className='primary-button' onClick={()=>setPaging({key:filterKey,limit:visibleLimit+24})}>Diğer tarifleri göster <Icon name='plus' size={17}/></button></div>}
  <WeeklyMealPlan recipes={recipes} mealPlan={mealPlan} onOpenRecipe={onOpenRecipe} onOpenPlanPicker={onOpenPlanPicker} onRemovePlan={onRemovePlan}/>
  {pantryRecipes.length===0&&filteredRecipes.length>0&&!showFavorites&&<div className="recipe-pantry-cta"><span><Icon name="basket" size={18}/></span><p>Dolabındaki ürünlere göre tarif bulmak için birkaç malzeme ekleyebilirsin.</p><button type="button" onClick={onGoToPantry}>Dolabıma git <Icon name="arrow" size={15}/></button></div>}
 </section>
}
