import type { Food, NavTarget, RecipeSuggestion } from '../types'
import { getExpiryLabel, getDaysLeft } from '../data'
import Icon from '../components/Icon'
import RecipeCard from '../components/RecipeCard'
import ImpactCard from '../components/ImpactCard'
import TipCard from '../components/TipCard'
import { foodImageUrl, produceHeroImageUrl, recipeImageUrl } from '../media'

type HomePageProps = {
  foods: Food[]
  savedCount: number
  urgentCount: number
  featuredRecipe?: RecipeSuggestion
  favoriteIds: string[]
  onNavigate: (target: NavTarget) => void
  onOpenRecipe: (recipe: RecipeSuggestion) => void
  onFavorite: (recipe: RecipeSuggestion) => void
}

export default function HomePage({ foods, savedCount, urgentCount, featuredRecipe, favoriteIds, onNavigate, onOpenRecipe, onFavorite }: HomePageProps) {
  const nextFoods = [...foods].sort((a, b) => getDaysLeft(a.expiresAt) - getDaysLeft(b.expiresAt)).slice(0, 3)

  return <div className="dashboard-grid home-grid">
    <div className="main-column">
      <section className="hero-card reveal" aria-label="Günün önerisi">
        <div className="hero-copy">
          <div className="hero-kicker"><span className="hero-kicker-dot" /> BUGÜNÜN KÜÇÜK HEDEFİ</div>
          <h2>Bugün <span>{urgentCount || 1} ürünü</span><br />kurtarabilirsin.</h2>
          <p>Minik bir seçim, daha az israf ve daha güzel bir öğün demek.</p>
          <button className="hero-button" type="button" onClick={() => onNavigate('pantry')}>Dolabına göz at <Icon name="arrow" size={17} /></button>
        </div>
        <div className="hero-art" aria-hidden="true"><img className="hero-photo" src={produceHeroImageUrl} alt="" fetchPriority="high" /></div>
        <div className="hero-bottom"><span><Icon name="sparkle" size={16} /> Bu haftaki hedefin</span><strong>5 / 7 ürün</strong><div className="hero-progress"><i style={{ width: '71%' }} /></div></div>
      </section>

      <section className="stats-grid reveal" aria-label="Kısa özet">
        <article className="stat-card stat-green"><div className="stat-top"><span className="stat-icon"><Icon name="leaf" size={18} /></span><span className="stat-trend">bu hafta</span></div><strong className="stat-value">{(savedCount * 0.24).toFixed(1)} <small>kg</small></strong><span className="stat-label">yiyeceği kurtardın</span><div className="mini-bars" aria-hidden="true"><i /><i /><i /><i /><i /><i /><i /></div></article>
        <article className="stat-card stat-peach"><div className="stat-top"><span className="stat-icon"><Icon name="heart" size={18} /></span><span className="stat-trend">harika gidiyor</span></div><strong className="stat-value">{savedCount} <small>ürün</small></strong><span className="stat-label">bugüne kadar değerlendirdin</span><div className="stat-foot"><span className="tiny-leaves">✳ ✳ ✳</span><span>her lokma değerli</span></div></article>
      </section>

      <section className="home-pantry-preview reveal">
        <div className="section-heading"><div><p className="eyebrow">İLK ÖNCE BUNLAR</p><h2>Dolabından kısa bir bakış</h2></div><button type="button" className="text-button" onClick={() => onNavigate('pantry')}>Tümünü gör <Icon name="arrow" size={15} /></button></div>
        {nextFoods.length ? <div className="home-food-list">{nextFoods.map((food) => <div className="home-food-item" key={food.id}><img className={`food-photo ${food.tone}`} src={foodImageUrl(food)} alt="" loading="lazy" /><span className="home-food-name">{food.name}</span><span className={`expiry-pill ${getDaysLeft(food.expiresAt) <= 0 ? 'urgent' : getDaysLeft(food.expiresAt) === 1 ? 'soon' : ''}`}>{getExpiryLabel(food.expiresAt)}</span></div>)}</div> : <p className="home-empty-copy">Dolabın boş görünüyor. İlk ürününü eklemek ister misin?</p>}
        <button className="home-add-link" type="button" onClick={() => onNavigate('pantry')}><Icon name="basket" size={16} /> Dolabını düzenle <Icon name="arrow" size={15} /></button>
      </section>
    </div>

    <aside className="right-column">
      {featuredRecipe ? <RecipeCard recipe={featuredRecipe} onOpen={onOpenRecipe} onFavorite={onFavorite} isFavorite={favoriteIds.includes(featuredRecipe.id)} featured /> : <section className="recipe-card recipe-empty reveal"><img className="recipe-empty-art" src={recipeImageUrl('produce')} alt="" loading="lazy" /><h2>Dolabına göre tarif arayalım.</h2><p>Bir ürün daha ekle; elindekilerle yapabileceklerini bulalım.</p><button className="recipe-button" type="button" onClick={() => onNavigate('pantry')}>Dolabına git <Icon name="arrow" size={16} /></button></section>}
      <ImpactCard savedCount={savedCount} onOpen={() => onNavigate('impact')} />
      <TipCard />
    </aside>
  </div>
}
