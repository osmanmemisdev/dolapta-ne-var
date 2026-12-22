import type { Filter, Food } from '../types'
import { getDaysLeft, getExpiryLabel } from '../data'
import Icon from '../components/Icon'
import { foodImageUrl } from '../media'

type PantryPageProps = {
  foods: Food[]
  visibleFoods: Food[]
  filter: Filter
  consumingFoodIds: number[]
  onFilter: (filter: Filter) => void
  onAdd: () => void
  onConsumed: (food: Food) => void
}

export default function PantryPage({ foods, visibleFoods, filter, consumingFoodIds, onFilter, onAdd, onConsumed }: PantryPageProps) {
  return <section className="pantry-section pantry-page reveal">
    <div className="pantry-page-summary"><div><span className="summary-icon"><Icon name="basket" size={19} /></span><strong>{foods.length}</strong><span>ürün dolabında</span></div><button type="button" className="primary-button" onClick={onAdd}><Icon name="plus" size={17} /> Ürün ekle</button></div>
    <div className="section-heading"><div><p className="eyebrow">SON KULLANMA TARİHİNE GÖRE</p><h2>Önce bunlara bakalım <span className="heading-sparkle">✳</span></h2></div></div>
    <div className="filter-row" role="tablist" aria-label="Ürünleri filtrele">
      {(['Tümü', 'Yaklaşan', 'Bugün'] as Filter[]).map((item) => <button type="button" key={item} role="tab" aria-selected={filter === item} className={`filter-chip ${filter === item ? 'selected' : ''}`} onClick={() => onFilter(item)}>{item}{item === 'Tümü' && <span>{foods.length}</span>}</button>)}
      <span className="sort-label"><Icon name="clock" size={15} /> Tarihe göre</span>
    </div>
    <div className="food-list">
      {visibleFoods.length ? visibleFoods.map((food, index) => {
        const days = getDaysLeft(food.expiresAt)
        const isConsuming = consumingFoodIds.includes(food.id)
        return <article className={`food-row ${isConsuming ? 'is-consuming' : ''}`} key={food.id} style={{ animationDelay: `${index * 65}ms` }}>
          <img className={`food-photo ${food.tone}`} src={foodImageUrl(food)} alt="" loading="lazy" />
          <div className="food-info"><div className="food-title-line"><h3>{food.name}</h3><span className={`expiry-pill ${days <= 0 ? 'urgent' : days === 1 ? 'soon' : ''}`}><i />{getExpiryLabel(food.expiresAt)}</span></div><p>{food.category} <span>·</span> {food.amount}{food.storage && <> <span>·</span> {food.storage}</>}</p></div>
          <button className="consume-button" type="button" disabled={isConsuming} aria-label={`${food.name} ürününü tükettim olarak işaretle`} onClick={() => onConsumed(food)}><Icon name="check" size={16} /><span>Tükettim</span></button>
        </article>
      }) : <div className="empty-state"><span className="empty-state-icon"><Icon name="basket" size={22} /></span><strong>{foods.length ? 'Bu filtrede ürün yok.' : 'Dolabın şimdilik boş.'}</strong><p>{foods.length ? 'Başka bir filtre seçebilir veya ürün ekleyebilirsin.' : 'İlk ürününü ekleyince burada görünecek.'}</p><button type="button" className="text-button" onClick={onAdd}>Ürün ekle <Icon name="plus" size={16} /></button></div>}
    </div>
    {visibleFoods.length > 0 && <div className="pantry-footer"><span className="footer-leaf"><Icon name="leaf" size={15} /></span><span>Bir ürünü tükettin mi? Yanındaki işarete dokun.</span><button type="button" onClick={() => onFilter('Tümü')}>Tüm ürünler <Icon name="arrow" size={15} /></button></div>}
  </section>
}
