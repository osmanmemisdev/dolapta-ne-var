import { useEffect, useMemo, useRef, useState } from 'react'
import { App as CapacitorApp } from '@capacitor/app'
import { Capacitor } from '@capacitor/core'
import type { PluginListenerHandle } from '@capacitor/core'
import './App.css'
import BackupModal from './components/BackupModal'
import {COOKING_KEY,isCookingSession,backupEntries} from './userData'
import type {CookingSession,UserData} from './userData'
import {restoreStored} from './storage'
import {cookingSteps} from './recipeGuidance'
import { useDialog } from './useDialog'
import type { Filter, Food, MealPlan, Modal, NavTarget, RecipeSuggestion, ShoppingListItem } from './types'
import { dateAfter, FAVORITES_KEY, findFoodForIngredient, getDaysLeft, MEAL_PLAN_KEY, normalizeIngredient, recipeCatalog, SAVED_KEY, SHOPPING_LIST_KEY, starterFoods, STORAGE_KEY } from './data'
import Icon from './components/Icon'
import HomePage from './pages/HomePage'
import PantryPage from './pages/PantryPage'
import RecipesPage from './pages/RecipesPage'
import ImpactPage from './pages/ImpactPage'
import { recipeImageUrl, recipeImagePosition } from './media'
import CookingMode from './components/CookingMode'
import ShoppingListModal from './components/ShoppingListModal'
import InstallAppButton from './components/InstallAppButton'
import { isDateString, isFoodList, isShoppingList, MAX_FOODS, MAX_SHOPPING_ITEMS, hasStorageRecovery, readStored, readStoredCount, writeStored, writeStoredString } from './storage'
import { foodPhotoOptions, categoryTones, foodCategories } from './foodPhotos'
import FoodEntryForm from './components/FoodEntryForm'
import PhotoCredits from './components/PhotoCredits'
import DatePicker from './components/DatePicker'
import type { FoodDraft } from './components/FoodEntryForm'
import { EXPERIENCE_KEY, formatIngredient, isCookingExperience, cuisineName } from './recipeGuidance'
import type { CookingExperience } from './types'
import ExperienceSelector from './components/ExperienceSelector'
import RecipeInstructions from './components/RecipeInstructions'

const routePaths: Record<NavTarget, string> = {
  home: '/',
  pantry: '/dolabim',
  recipes: '/tarifler',
  impact: '/etkim',
}

function getPageFromHash(): NavTarget {
  const route = window.location.hash.replace(/^#/, '') || '/'
  const match = Object.entries(routePaths).find(([, path]) => path === route)
  return (match?.[0] as NavTarget | undefined) ?? 'home'
}

const validRecipeIds = new Set(recipeCatalog.map((recipe) => recipe.id))

function isFavoriteIds(value: unknown): value is string[] {
  return Array.isArray(value)
    && value.length <= validRecipeIds.size
    && value.every((id) => typeof id === 'string' && validRecipeIds.has(id))
    && new Set(value).size === value.length
}

function isMealPlan(value: unknown): value is MealPlan {
  if (typeof value !== 'object' || value === null || Array.isArray(value)) return false
  const entries = Object.entries(value)
  return entries.length <= 400
    && entries.every(([date, id]) => isDateString(date) && typeof id === 'string' && validRecipeIds.has(id))
}

function getWeekDates() {
  const today = new Date()
  const monday = new Date(today.getFullYear(), today.getMonth(), today.getDate())
  monday.setDate(monday.getDate() - ((monday.getDay() + 6) % 7))
  return Array.from({ length: 7 }, (_, index) => {
    const date = new Date(monday)
    date.setDate(monday.getDate() + index)
    const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
    const label = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(date)
    return { key, label }
  })
}

function App() {
  const [activeCooking,setActiveCooking]=useState<CookingSession|null>(()=>readStored(COOKING_KEY,null,(v):v is CookingSession|null=>v===null||isCookingSession(v)))
  const [foods, setFoods] = useState<Food[]>(() => readStored(STORAGE_KEY, starterFoods, isFoodList))
  const [savedCount, setSavedCount] = useState(() => readStoredCount(SAVED_KEY, 0))
  const [favoriteIds, setFavoriteIds] = useState<string[]>(() => readStored(FAVORITES_KEY, [], isFavoriteIds))
  const [shoppingItems, setShoppingItems] = useState<ShoppingListItem[]>(() => readStored(SHOPPING_LIST_KEY, [], isShoppingList))
  const [mealPlan, setMealPlan] = useState<MealPlan>(() => readStored(MEAL_PLAN_KEY, {}, isMealPlan))
  const [experience, setExperience] = useState<CookingExperience>(() => readStored(EXPERIENCE_KEY, 'beginner', isCookingExperience))
  const [storageRecovered] = useState(hasStorageRecovery)
  const [filter, setFilter] = useState<Filter>('Tümü')
  const [modal, setModal] = useState<Modal>(null)
  const [activeNav, setActiveNav] = useState<NavTarget>(getPageFromHash)
  useDialog(modal, () => setModal(modal === 'cook' ? 'recipe' : null))
  const modalRef = useRef(modal)
  const activeNavRef = useRef(activeNav)
  const [selectedRecipeId, setSelectedRecipeId] = useState<string | null>(null)
  const [recipeServings, setRecipeServings] = useState(1)
  const [planRecipeId, setPlanRecipeId] = useState('')
  const [planDraftDate, setPlanDraftDate] = useState(dateAfter(0))
  const [consumingFoodIds, setConsumingFoodIds] = useState<number[]>([])
  const [toast, setToast] = useState('')
  const [storageWarning, setStorageWarning] = useState(false)

  useEffect(() => {
    if (!writeStored(STORAGE_KEY, foods)) setStorageWarning(true)
  }, [foods])

  useEffect(() => {
    if (!writeStoredString(SAVED_KEY, String(savedCount))) setStorageWarning(true)
  }, [savedCount])

  useEffect(() => { if (!writeStored(FAVORITES_KEY, favoriteIds)) setStorageWarning(true) }, [favoriteIds])
  useEffect(() => { if (!writeStored(SHOPPING_LIST_KEY, shoppingItems)) setStorageWarning(true) }, [shoppingItems])
  useEffect(() => { if (!writeStored(MEAL_PLAN_KEY, mealPlan)) setStorageWarning(true) }, [mealPlan])
  useEffect(() => { if (!writeStored(EXPERIENCE_KEY, experience)) setStorageWarning(true) }, [experience])

  useEffect(() => {
    const syncRoute = () => {
      setActiveNav(getPageFromHash())
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', syncRoute)
    return () => window.removeEventListener('hashchange', syncRoute)
  }, [])

  useEffect(() => { modalRef.current = modal }, [modal])
  useEffect(() => { activeNavRef.current = activeNav }, [activeNav])

  useEffect(() => {
    if (Capacitor.getPlatform() !== 'android') return
    let disposed = false
    let listener: PluginListenerHandle | undefined

    void CapacitorApp.addListener('backButton', () => {
      const currentModal = modalRef.current
      if (currentModal === 'cook') {
        setModal('recipe')
        return
      }
      if (currentModal) {
        setModal(null)
        return
      }
      if (activeNavRef.current !== 'home') {
        window.location.hash = routePaths.home
        return
      }
      void CapacitorApp.exitApp()
    }).then((handle) => {
      if (disposed) void handle.remove()
      else listener = handle
    }).catch(() => {})

    return () => {
      disposed = true
      if (listener) void listener.remove()
    }
  }, [])

  useEffect(() => {
    if (!toast) return
    const timeout = window.setTimeout(() => setToast(''), 2600)
    return () => window.clearTimeout(timeout)
  }, [toast])

  const visibleFoods = useMemo(() => foods
    .filter((food) => {
      const days = getDaysLeft(food.expiresAt)
      if (filter === 'Bugün') return days <= 0
      if (filter === 'Yaklaşan') return days > 0 && days <= 3
      return true
    })
    .sort((a, b) => getDaysLeft(a.expiresAt) - getDaysLeft(b.expiresAt)), [foods, filter])

  const allRecipeSuggestions = useMemo<RecipeSuggestion[]>(() => recipeCatalog
    .map((recipe) => {
      const matches = recipe.needs.map((ingredient) => findFoodForIngredient(foods, ingredient))
      const matchedFoods = matches.filter((food): food is Food => Boolean(food))
      const missing = recipe.needs.filter((_, index) => !matches[index])
      const urgency = matchedFoods.reduce((total, food) => total + Math.max(0, 4 - getDaysLeft(food.expiresAt)), 0)
      return { ...recipe, matchedFoods, missing, score: matchedFoods.length * 5 + urgency }
    })
    .sort((a, b) => b.score - a.score), [foods])
  const recipeSuggestions = allRecipeSuggestions.filter((recipe) => recipe.matchedFoods.length > 0)

  const featuredRecipe = recipeSuggestions[0]
  const selectedRecipe = allRecipeSuggestions.find((recipe) => recipe.id === selectedRecipeId) ?? featuredRecipe
  const todayLabel = new Intl.DateTimeFormat('tr-TR', { weekday: 'long', day: 'numeric', month: 'long' }).format(new Date())
  const urgentCount = foods.filter((food) => getDaysLeft(food.expiresAt) <= 1).length
  const homeNavActive = activeNav === 'home' || activeNav === 'impact'

  function navigateTo(target: NavTarget) {
    const nextHash = `#${routePaths[target]}`
    if (window.location.hash === nextHash) {
      window.scrollTo({ top: 0, behavior: 'smooth' })
      return
    }
    window.location.hash = routePaths[target]
  }

  function saveCooking(session:CookingSession|null){
    if(!writeStored(COOKING_KEY,session))setStorageWarning(true)
    setActiveCooking(session)
  }
  function startCooking(){
    if(!selectedRecipe)return
    if(activeCooking?.recipeId!==selectedRecipe.id||activeCooking.experience!==experience){
      saveCooking({recipeId:selectedRecipe.id,experience,servings:recipeServings,step:0,remaining:(cookingSteps(selectedRecipe,experience)[0].minutes??0)*60,deadlineAt:null})
    }else setRecipeServings(activeCooking.servings)
    setModal('cook')
  }
  function resumeCooking(){
    if(!activeCooking)return
    setSelectedRecipeId(activeCooking.recipeId);setRecipeServings(activeCooking.servings);setModal('cook')
  }
  function restoreBackup(data:UserData){
    if(!restoreStored(backupEntries(data)))return false
    setFoods(data.foods);setSavedCount(data.savedCount);setFavoriteIds(data.favoriteIds);setShoppingItems(data.shoppingItems);setMealPlan(data.mealPlan);setExperience(data.experience);setFilter('Tümü');setStorageWarning(false)
    return true
  }

  function openAddModal() {
    setSelectedRecipeId(null)
    setModal('add')
  }

  function openRecipe(recipe: RecipeSuggestion) {
    setSelectedRecipeId(recipe.id)
    setRecipeServings(recipe.baseServings ?? 1)
    setModal('recipe')
  }

  function openPlanPicker(date?: string, recipe?: RecipeSuggestion) {
    setPlanDraftDate(date ?? dateAfter(0))
    setPlanRecipeId(recipe?.id ?? '')
    setModal('plan')
  }

  function addFood(draft: FoodDraft) {
    const { name: foodName, amount: foodAmount, category: foodCategory, imageId: foodImageId, expiresAt: foodDate, storage } = draft
    const trimmedName = foodName.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 80)
    const normalizedAmount = foodAmount.replace(/[\u0000-\u001F\u007F]/g, ' ').replace(/\s+/g, ' ').trim().slice(0, 40) || '1 adet'
    if (!trimmedName) {
      setToast('Ürün adını kontrol edip yeniden dene')
      return
    }
    if (foods.length >= MAX_FOODS) {
      setToast(`Dolabında en fazla ${MAX_FOODS} ürün tutabilirsin`)
      return
    }
    if (!isDateString(foodDate)) {
      setToast('Geçerli bir tüketim tarihi seç')
      return
    }
    if (!foodPhotoOptions.some((photo) => photo.id === foodImageId && (photo.id === 'produce' || photo.category === foodCategory))) {
      setToast('Yiyeceğine uygun bir fotoğraf seç')
      return
    }
    const category = foodCategories.includes(foodCategory as typeof foodCategories[number]) ? foodCategory : 'Diğer'
    const tone = categoryTones[category] ?? 'other'
    setFoods((current) => {
      if (current.length >= MAX_FOODS) return current
      let id = Date.now()
      while (current.some((food) => food.id === id)) id += 1
      return [{ id, name: trimmedName, category, amount: normalizedAmount, expiresAt: foodDate, tone, imageId: foodImageId, ...(storage ? { storage } : {}) }, ...current]
    })
    setModal(null)
    setFilter('Tümü')
    navigateTo('pantry')
    setToast(`${trimmedName} dolabına eklendi`)
  }

  function markConsumed(food: Food) {
    if (consumingFoodIds.includes(food.id)) return
    setConsumingFoodIds((current) => [...current, food.id])
    window.setTimeout(() => {
      setFoods((current) => current.filter((item) => item.id !== food.id))
      setSavedCount((count) => Math.min(1_000_000, count + 1))
      setConsumingFoodIds((current) => current.filter((id) => id !== food.id))
      setToast(`${food.name} kurtarıldı. Afiyet olsun!`)
    }, 230)
  }

  function favoriteRecipe(recipe: RecipeSuggestion) {
    const isFavorite = favoriteIds.includes(recipe.id)
    setFavoriteIds((current) => isFavorite ? current.filter((id) => id !== recipe.id) : [...current, recipe.id])
    setToast(isFavorite ? `${recipe.title} favorilerden çıkarıldı` : `${recipe.title} favorilerine eklendi`)
  }

  function scaledIngredient(ingredient: string, recipe: RecipeSuggestion, servings = recipeServings) {
    return formatIngredient(ingredient, recipe, servings)
  }

  function addMissingToShoppingList() {
    if (!selectedRecipe || selectedRecipe.missing.length === 0) return
    const missingItems = selectedRecipe.missing.map((ingredient) => ({
      id: `${Date.now()}-${normalizeIngredient(ingredient)}`,
      name: ingredient,
      amount: scaledIngredient(ingredient, selectedRecipe),
      checked: false,
    }))
    const known = new Set(shoppingItems.map((item) => normalizeIngredient(item.name)))
    const unique = missingItems.filter((item) => !known.has(normalizeIngredient(item.name)) && (known.add(normalizeIngredient(item.name)), true))
    const availableSlots = Math.max(0, MAX_SHOPPING_ITEMS - shoppingItems.length)
    const additions = unique.slice(0, availableSlots)
    setShoppingItems((current) => {
      const currentNames = new Set(current.map((item) => normalizeIngredient(item.name)))
      const fresh = additions.filter((item) => !currentNames.has(normalizeIngredient(item.name)))
      return [...current, ...fresh.slice(0, Math.max(0, MAX_SHOPPING_ITEMS - current.length))]
    })
    const addedCount = additions.length
    setModal('shopping')
    setToast(unique.length > availableSlots ? `Alışveriş listesi en fazla ${MAX_SHOPPING_ITEMS} kalem alır. ${addedCount} malzeme eklendi.` : addedCount ? `${addedCount} eksik malzeme alışveriş listene eklendi` : 'Eksik malzemeler zaten listende')
  }

  function toggleShoppingItem(id: string) {
    setShoppingItems((current) => current.map((item) => item.id === id ? { ...item, checked: !item.checked } : item))
  }

  function removeShoppingItem(id: string) {
    setShoppingItems((current) => current.filter((item) => item.id !== id))
  }

  function saveMealPlan() {
    const recipe = allRecipeSuggestions.find((item) => item.id === planRecipeId)
    if (!recipe) return
    setMealPlan((current) => ({ ...current, [planDraftDate]: recipe.id }))
    setModal(null)
    setToast(`${recipe.title} haftalık planına eklendi`)
  }

  function removeMealPlan(date: string) {
    setMealPlan((current) => {
      const next = { ...current }
      delete next[date]
      return next
    })
    setToast('Tarif haftalık plandan kaldırıldı')
  }

  const navItems: { target: NavTarget; label: string; icon: string }[] = [
    { target: 'home', label: 'Genel bakış', icon: 'grid' },
    { target: 'pantry', label: 'Dolabım', icon: 'basket' },
    { target: 'recipes', label: 'Tarifler', icon: 'book' },
  ]
  const pageMeta: Record<NavTarget, { eyebrow: string; title: string; description: string }> = {
    home: { eyebrow: 'MUTFAĞINDA BUGÜN', title: 'Merhaba, mutfak dostu.', description: 'Dolabında güzel şeyler var. Onları birlikte değerlendirelim.' },
    pantry: { eyebrow: 'DOLABINDAKİLER', title: 'Dolabım', description: 'Ürünlerini takip et, önce tarihi yaklaşanları değerlendir.' },
    recipes: { eyebrow: 'ELİNDEKİLERLE', title: 'Tarifler', description: 'Dolabındaki ürünleri lezzetli bir öğüne dönüştür.' },
    impact: { eyebrow: 'DAHA AZ İSRAF', title: 'Etkin', description: 'Küçük seçimlerin mutfağında büyük bir fark yaratıyor.' },
  }

  return <div className="app-shell">
    {storageRecovered && <div className="storage-warning" role="status">Bazı yerel kayıtlar okunamadı. Bozuk kaydın aslı cihazda korundu; ekranda varsayılan bilgiler görünebilir.</div>}
    {storageWarning && <div className="storage-warning" role="alert">Bu cihaz ürün ve liste bilgilerini kaydedemedi. Bu oturum bittikten sonra değişiklikler kaybolabilir.</div>}
    <aside className="sidebar">
      <a className="brand" href="#/" onClick={(event) => { event.preventDefault(); navigateTo('home') }}>
        <span className="brand-mark"><Icon name="leaf" size={22} /></span>
        <span className="brand-copy">dolapta<span>ne var?</span></span>
      </a>
      <div className="side-label">MENÜ</div>
      <nav className="side-nav" aria-label="Ana menü">
        {navItems.map((item) => {
          const isActive = item.target === 'home' ? homeNavActive : activeNav === item.target
          return <button key={item.target} className={`side-link ${isActive ? 'active' : ''}`} aria-current={isActive ? 'page' : undefined} onClick={() => navigateTo(item.target)} type="button">
            <Icon name={item.icon} size={19} /><span>{item.label}</span>{item.target === 'pantry' && <span className="nav-count">{foods.length}</span>}
          </button>
        })}
      </nav>
      <div className="sidebar-spacer" />
      <div className="side-note"><span className="note-icon"><Icon name="sparkle" size={17} /></span><p><strong>Küçük bir hatırlatma</strong>Önce dolabındakileri tüket, sonra alışverişe çık.</p></div>
      <button className="side-link" type="button" onClick={() => navigateTo('impact')}><Icon name="leaf" size={19} /><span>Etkim</span></button>
    </aside>

    <main className="main-content">
      <header className="topbar">
        <div className="breadcrumb"><span className="breadcrumb-dot" /> KİŞİSEL MUTFAĞIN</div>
        <div className="top-actions"><span className="today-date">{todayLabel}</span><InstallAppButton /><button className="mobile-header-add" type="button" aria-label="Ürün ekle" onClick={openAddModal}><Icon name="plus" size={18} /></button><button className="icon-button notification-button" type="button" aria-label="Bildirimler" onClick={() => setToast(urgentCount ? `${urgentCount} ürün yakında tüketilmeli` : 'Şimdilik her şey yolunda!')}><Icon name="bell" size={19} />{urgentCount > 0 && <span className="notification-dot" />}</button></div>
      </header>

      <div className="page-content" key={activeNav}>
        <div className="page-intro reveal">
          <div><p className="eyebrow">{pageMeta[activeNav].eyebrow}</p><h1>{activeNav === 'home' ? <>Merhaba, <em>mutfak dostu.</em></> : pageMeta[activeNav].title}</h1><p className="intro-copy">{pageMeta[activeNav].description}</p></div>
          {(activeNav === 'home' || activeNav === 'pantry') && <button className="primary-button add-top-button" type="button" onClick={openAddModal}><Icon name="plus" size={18} /> Ürün ekle</button>}
        </div>

        {activeCooking&&<aside className="cooking-resume"><div><strong>Pişirmeye kaldığın yerden devam et</strong><p>{recipeCatalog.find(r=>r.id===activeCooking.recipeId)?.title} · Adım {activeCooking.step+1}</p></div><button className="primary-button" onClick={resumeCooking}>Pişirmeye devam et</button><button className="recipe-plan-action" onClick={()=>saveCooking(null)}>Oturumu bitir</button></aside>}
        {activeNav === 'home' && <HomePage foods={foods} savedCount={savedCount} urgentCount={urgentCount} featuredRecipe={featuredRecipe} favoriteIds={favoriteIds} onNavigate={navigateTo} onOpenRecipe={openRecipe} onFavorite={favoriteRecipe} />}
        {activeNav === 'pantry' && <PantryPage foods={foods} visibleFoods={visibleFoods} filter={filter} consumingFoodIds={consumingFoodIds} onFilter={setFilter} onAdd={openAddModal} onConsumed={markConsumed} />}
        {activeNav === 'recipes' && <RecipesPage recipes={allRecipeSuggestions} experience={experience} onExperience={setExperience} favoriteIds={favoriteIds} mealPlan={mealPlan} shoppingCount={shoppingItems.filter((item) => !item.checked).length} onOpenRecipe={openRecipe} onFavorite={favoriteRecipe} onOpenShopping={() => setModal('shopping')} onOpenPlanPicker={openPlanPicker} onRemovePlan={removeMealPlan} onGoToPantry={() => navigateTo('pantry')} />}
        {activeNav === 'impact' && <ImpactPage savedCount={savedCount} foodsCount={foods.length} onNavigate={navigateTo} />}

        <footer className="page-footer"><details className="app-about"><summary>Uygulama hakkında</summary><p>Dolapta Ne Var · 0.7.1</p><button className="photo-credits-open" onClick={()=>setModal('backup')}>Yedekleme ve geri yükleme</button><button className="photo-credits-open" type="button" onClick={() => setModal('credits')}>Telif ve lisanslar</button></details><span>Güzel şeyler çöpe gitmesin.</span><span>Sevgiyle, dolapta ne var? <span className="footer-heart">♥</span></span></footer>
      </div>
    </main>

    <nav className="mobile-nav" aria-label="Mobil gezinme">
      <button type="button" className={homeNavActive ? 'active' : ''} aria-current={homeNavActive ? 'page' : undefined} onClick={() => navigateTo('home')}><Icon name="grid" size={20} /><span>Özet</span></button>
      <button type="button" className={activeNav === 'pantry' ? 'active' : ''} aria-current={activeNav === 'pantry' ? 'page' : undefined} onClick={() => navigateTo('pantry')}><Icon name="basket" size={20} /><span>Dolabım</span></button>
      <button type="button" className={activeNav === 'recipes' ? 'active' : ''} aria-current={activeNav === 'recipes' ? 'page' : undefined} onClick={() => navigateTo('recipes')}><Icon name="book" size={20} /><span>Tarifler</span></button>
    </nav>

    {modal && modal !== 'cook' && modal !== 'shopping' && modal !== 'credits' && modal !== 'backup' && <div className={`modal-backdrop ${modal === 'add' ? 'food-entry-backdrop' : ''}`} role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) setModal(null) }}>
      <section className={`modal-sheet ${modal === 'add' ? 'add-modal' : modal === 'recipe' ? 'recipe-modal' : modal === 'plan' ? 'plan-modal' : ''}`} role="dialog" aria-modal="true" aria-labelledby="modal-title">
        <div className="modal-grabber" />
        <div className="modal-header"><div><p className="eyebrow">{modal === 'add' ? 'DOLABINA EKLE' : modal === 'plan' ? 'HAFTALIK MENÜ' : 'ADIM ADIM'}</p><h2 id="modal-title">{modal === 'add' ? 'Yeni ürün ekle' : modal === 'plan' ? 'Haftalık plana ekle' : selectedRecipe?.title ?? 'Tarif bulalım'}</h2></div><button type="button" className="icon-button close-button" aria-label="Kapat" onClick={() => setModal(null)}><Icon name="close" size={20} /></button></div>
        {modal === 'add' ? <FoodEntryForm onAdd={addFood} /> : modal === 'plan' ? <div className="plan-picker">
          <DatePicker label="Hangi gün?" value={planDraftDate} min={getWeekDates()[0].key} max={getWeekDates()[6].key} onChange={setPlanDraftDate} />
          <label>Hangi tarif?<select value={planRecipeId} onChange={(event) => setPlanRecipeId(event.target.value)}><option value="">Tarif seç</option>{allRecipeSuggestions.map((recipe) => <option key={recipe.id} value={recipe.id}>{recipe.title}</option>)}</select></label>
          {mealPlan[planDraftDate] && mealPlan[planDraftDate] !== planRecipeId && <p className="plan-replace-note">Bu gün için kayıtlı tarif, yeni seçiminle değiştirilecek.</p>}
          <button className="primary-button submit-button" type="button" onClick={saveMealPlan} disabled={!planRecipeId}><Icon name="check" size={17} /> Güne ekle</button>
        </div> : selectedRecipe ? <div className="recipe-details">
          <div className="recipe-detail-hero"><img src={recipeImageUrl(selectedRecipe.id)} style={{objectPosition:recipeImagePosition(selectedRecipe.id)}} alt="" /></div>
          <div className="recipe-meta"><span><Icon name="clock" size={15} /> {selectedRecipe.minutes} dakika</span><span>{recipeServings} kişilik</span><span>{selectedRecipe.difficulty}</span><span>{cuisineName(selectedRecipe)}</span></div>
          {selectedRecipe.description&&<p className="recipe-description">{selectedRecipe.description}</p>}
          <ExperienceSelector value={experience} onChange={setExperience} compact/>
          <div className="serving-control"><div><strong>Porsiyon</strong><span>Miktarlar otomatik güncellenir</span></div><div className="serving-stepper"><button type="button" aria-label="Bir porsiyon azalt" onClick={() => setRecipeServings((count) => Math.max(1, count - 1))} disabled={recipeServings <= 1}>−</button><strong aria-live="polite">{recipeServings}</strong><button type="button" aria-label="Bir porsiyon artır" onClick={() => setRecipeServings((count) => Math.min(20, count + 1))} disabled={recipeServings >= 20}>+</button></div></div>
          <h3>Malzemeler</h3><div className="recipe-detail-ingredients">{[...selectedRecipe.needs,...(selectedRecipe.basicIngredients??[])].map((ingredient) => <span className={selectedRecipe.matchedFoods.some((food) => findFoodForIngredient([food], ingredient)) ? 'in-pantry' : selectedRecipe.missing.includes(ingredient) ? 'shopping-ingredient' : ''} key={ingredient}>{scaledIngredient(ingredient, selectedRecipe)}</span>)}</div>
          {selectedRecipe.extras.length>0&&<p className="recipe-optional-list"><b>İsteğe bağlı:</b> {selectedRecipe.extras.join(', ')}</p>}
          {selectedRecipe.matchedFoods.length > 0 && <p className="recipe-pantry-note">Dolabında: {selectedRecipe.matchedFoods.map((food) => food.name).join(', ')}</p>}
          {selectedRecipe.missing.length > 0 && <div className="missing-shopping-cta"><p>Eksik: {selectedRecipe.missing.join(', ')}</p><button type="button" onClick={addMissingToShoppingList}><Icon name="basket" size={16} /> Eksikleri listeye ekle</button></div>}
          <RecipeInstructions recipe={selectedRecipe} experience={experience}/>
          {activeCooking&&(activeCooking.recipeId!==selectedRecipe.id||activeCooking.experience!==experience)&&<p className="form-note">Yeni pişirmeye başlamak önceki pişirme oturumunun yerini alır.</p>}<div className="recipe-action-row"><button className="primary-button" type="button" onClick={startCooking}><Icon name="clock" size={17} /> Pişirmeye başla</button><button className="recipe-plan-action" type="button" onClick={() => openPlanPicker(undefined, selectedRecipe)}><Icon name="plus" size={16} /> Haftalık plana ekle</button><button className={`recipe-modal-favorite ${favoriteIds.includes(selectedRecipe.id) ? 'is-favorite' : ''}`} type="button" aria-pressed={favoriteIds.includes(selectedRecipe.id)} onClick={() => favoriteRecipe(selectedRecipe)}><Icon name="heart" size={17} /> {favoriteIds.includes(selectedRecipe.id) ? 'Favorilerde' : 'Favoriye ekle'}</button></div>
        </div> : <div className="recipe-details"><p>Tarif eşleştirmek için dolabına birkaç ürün ekle.</p></div>}
      </section>
    </div>}
    {modal === 'cook' && selectedRecipe && activeCooking && <CookingMode key={`${activeCooking.recipeId}-${activeCooking.experience}`} recipe={selectedRecipe} experience={activeCooking.experience} servings={activeCooking.servings} initial={activeCooking} onSave={saveCooking} onFinish={()=>{saveCooking(null);setModal('recipe')}} onClose={() => setModal('recipe')} />}
    {modal === 'backup' && <BackupModal data={{foods,savedCount,favoriteIds,shoppingItems,mealPlan,experience}} onRestore={restoreBackup} onClose={()=>setModal(null)}/> }
    {modal === 'shopping' && <ShoppingListModal items={shoppingItems} onToggle={toggleShoppingItem} onRemove={removeShoppingItem} onClose={() => setModal(null)} />}
    {modal === 'credits' && <PhotoCredits onClose={() => setModal(null)} />}
    {toast && <div className="toast-message" role="status"><span><Icon name="check" size={16} /></span>{toast}</div>}
  </div>
}

export default App
