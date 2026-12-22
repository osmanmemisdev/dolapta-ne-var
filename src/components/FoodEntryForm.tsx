import { useEffect, useRef, useState } from 'react'
import type { FormEvent } from 'react'
import { commonFoodShortcuts, dateAfter, expiryShortcuts } from '../data'
import { foodCategories, foodPhotoOptions, foodUnits, getFoodPhoto, getFoodPhotoChoices, searchFoods, suggestFoodCategory, suggestFoodPhotoId } from '../foodPhotos'
import type { FoodPhotoOption } from '../foodPhotos'
import { isDateString } from '../storage'
import Icon from './Icon'
import DatePicker from './DatePicker'

export type FoodDraft = { name: string; amount: string; category: string; imageId: string; expiresAt: string; storage?: string }
export default function FoodEntryForm({ onAdd }: { onAdd: (draft: FoodDraft) => void }) {
  const [name, setName] = useState('')
  const [quantity, setQuantity] = useState('1')
  const [unit, setUnit] = useState('adet')
  const [category, setCategory] = useState('Meyve')
  const [imageId, setImageId] = useState('produce')
  const [date, setDate] = useState(dateAfter(3))
  const [storage, setStorage] = useState('')
  const [photosOpen, setPhotosOpen] = useState(false)
  const [suggestionsOpen, setSuggestionsOpen] = useState(false)
  const [manualPhoto, setManualPhoto] = useState(false)
  const [manualCategory, setManualCategory] = useState(false)
  const [error, setError] = useState('')
  const formRef = useRef<HTMLFormElement>(null)
  const nameRef = useRef<HTMLInputElement>(null)
  const quantityRef = useRef<HTMLInputElement>(null)
  const dateRef = useRef<HTMLButtonElement>(null)
  const photo = getFoodPhoto(imageId)
  const suggestions = searchFoods(name)

  useEffect(() => {
    const backdrop = formRef.current?.closest<HTMLElement>('.food-entry-backdrop')
    const update = () => backdrop?.style.setProperty('--food-viewport-height', `${Math.round(window.visualViewport?.height ?? window.innerHeight)}px`)
    update()
    window.visualViewport?.addEventListener('resize', update)
    window.addEventListener('resize', update)
    return () => { window.visualViewport?.removeEventListener('resize', update); window.removeEventListener('resize', update); backdrop?.style.removeProperty('--food-viewport-height') }
  }, [])

  function chooseFood(food: FoodPhotoOption) {
    setName(food.label); setCategory(food.category); setImageId(food.id)
    const nextUnit = food.defaultUnit ?? 'adet'
    setUnit(nextUnit); setQuantity(nextUnit === 'g' || nextUnit === 'ml' ? '250' : '1')
    setManualPhoto(false); setManualCategory(false); setSuggestionsOpen(false); setError('')
  }
  function changeName(value: string) {
    const nextCategory = manualCategory ? category : suggestFoodCategory(value) || category
    setName(value); setCategory(nextCategory); setSuggestionsOpen(true); setError('')
    const chosenPhoto = getFoodPhoto(imageId)
    if (!manualPhoto || (chosenPhoto?.category !== nextCategory && imageId !== 'produce')) {
      setImageId(suggestFoodPhotoId(value, nextCategory) || 'produce'); setManualPhoto(false)
    }
  }
  function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault()
    if (!name.trim()) { setError('Önce ürünün adını yaz.'); nameRef.current?.focus(); return }
    const value = Number(quantity.replace(',', '.'))
    if (!/^\d+(?:[.,]\d{1,2})?$/.test(quantity.trim()) || value <= 0 || value > 9999) { setError('Miktarı 0 ile 9999 arasında, en fazla iki ondalık basamakla yaz.'); quantityRef.current?.focus(); return }
    if (!isDateString(date) || date < dateAfter(0)) { setError('Bugün veya sonrası için geçerli bir tüketim tarihi seç.'); dateRef.current?.focus(); return }
    const amount = `${new Intl.NumberFormat('tr-TR', { maximumFractionDigits: 2 }).format(value)} ${unit}`
    onAdd({ name, amount, category, imageId, expiresAt: date, ...(storage ? { storage } : {}) })
  }

  return <form ref={formRef} className="food-form food-entry-form" onSubmit={submit} noValidate>
    <div className="food-entry-fields">
      <div className="food-name-field"><label htmlFor="food-name">Ne eklemek istersin?</label><input id="food-name" ref={nameRef} maxLength={80} value={name} onChange={e => changeName(e.target.value)} onFocus={() => setSuggestionsOpen(true)} placeholder="Örn. Avokado" autoComplete="off" enterKeyHint="next" aria-describedby="food-catalog-note" />
        <p id="food-catalog-note" className="food-catalog-note">{foodPhotoOptions.filter(food => food.id !== 'produce').length} yiyecek, {foodCategories.length} kategori. Bulamazsan adını kendin yazabilirsin.</p>
        {suggestionsOpen && suggestions.length > 0 && <div className="food-suggestions" role="group" aria-label="Yiyecek önerileri">{suggestions.map(food => <button key={food.id} type="button" onClick={() => chooseFood(food)}>{food.generic ? <Icon name="leaf" size={22} /> : <img src={food.src} alt="" />}<span><strong>{food.label}</strong><small>{food.category}</small></span><Icon name="plus" size={16} /></button>)}</div>}
      </div>
      <div className="quick-foods food-entry-shortcuts">{commonFoodShortcuts.map(shortcut => <button className="quick-food-chip" key={shortcut.name} type="button" onClick={() => { const item = foodPhotoOptions.find(f => f.label === shortcut.name); if (item) chooseFood(item) }}>{shortcut.name}</button>)}</div>
      <div className="food-entry-two-columns"><div><label htmlFor="food-quantity">Miktar</label><div className="food-quantity-row"><input id="food-quantity" ref={quantityRef} value={quantity} onChange={e => { setQuantity(e.target.value); setError('') }} inputMode="decimal" maxLength={8} aria-label="Miktar" /><select value={unit} onChange={e => setUnit(e.target.value)} aria-label="Miktar birimi">{foodUnits.map(item => <option key={item}>{item}</option>)}</select></div></div><label>Kategori<select value={category} onChange={e => { const next = e.target.value; setCategory(next); setManualCategory(true); setImageId(suggestFoodPhotoId(name, next) || 'produce'); setManualPhoto(false); setSuggestionsOpen(false) }}>{foodCategories.map(item => <option key={item}>{item}</option>)}</select></label></div>
      <DatePicker buttonRef={dateRef} label="Tüketim tarihi" value={date} min={dateAfter(0)} onChange={value=>{setDate(value);setError('')}} />
      <div className="quick-foods">{expiryShortcuts.map(shortcut => <button className={`quick-food-chip ${date === dateAfter(shortcut.days) ? 'selected' : ''}`} type="button" key={shortcut.label} onClick={() => { setDate(dateAfter(shortcut.days)); setError('') }}>{shortcut.label}</button>)}</div>
      <label>Saklama yeri <span className="food-optional">isteğe bağlı</span><select value={storage} onChange={e => setStorage(e.target.value)}><option value="">Seç</option><option>Buzdolabı</option><option>Dondurucu</option><option>Kiler</option></select></label>
      <div className="food-photo-picker">
        <button className="food-photo-toggle" type="button" aria-expanded={photosOpen} aria-controls="food-photos" onClick={() => { setPhotosOpen(!photosOpen); setSuggestionsOpen(false) }}>{photo?.generic ? <span className="food-generic-icon"><Icon name="leaf" size={24} /></span> : <img src={photo?.src} alt="" />}<span><strong>{photo?.generic ? 'Genel ürün görseli' : photo?.label}</strong><small>{photosOpen ? 'Fotoğrafları kapat' : 'Fotoğrafı değiştir'}</small></span><span aria-hidden="true">{photosOpen ? '−' : '+'}</span></button>
        {photosOpen && <div id="food-photos" className="food-photo-grid" role="group" aria-label="Ürün fotoğrafını seç">{getFoodPhotoChoices(category, name).map(item => <button className={`food-photo-choice ${imageId === item.id ? 'selected' : ''}`} type="button" key={item.id} aria-label={`${item.label} fotoğrafını seç`} aria-pressed={imageId === item.id} onClick={() => { setImageId(item.id); setManualPhoto(true) }}>{item.generic ? <Icon name="leaf" size={28} /> : <img src={item.src} alt="" loading="lazy" />}<span>{item.label}</span>{imageId === item.id && <b><Icon name="check" size={13} /></b>}</button>)}{category !== 'Diğer' && <button className="food-photo-choice generic-choice" type="button" aria-label="Genel görsel kullan" aria-pressed={imageId === 'produce'} onClick={() => { setImageId('produce'); setManualPhoto(true) }}><Icon name="leaf" size={28} /><span>Genel görsel</span></button>}</div>}
      </div>
    </div>
    <div className="food-entry-footer">{error && <p className="food-form-error" role="alert">{error}</p>}<button className="primary-button submit-button" type="submit"><Icon name="plus" size={18} /> Dolabıma ekle</button><p className="form-note">Tüketim tarihi için ürünün etiketini esas al.</p></div>
  </form>
}
