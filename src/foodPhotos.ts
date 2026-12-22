export const foodCategories = ['Meyve', 'Sebze', 'Yeşillik', 'Süt ürünleri', 'Yumurta', 'Et ve tavuk', 'Balık ve deniz ürünleri', 'Bakliyat', 'Tahıl ve makarna', 'Fırın', 'Kuruyemiş', 'Baharat', 'Yağ ve sos', 'Kahvaltılık', 'Diğer'] as const
export type FoodPhotoCategory = typeof foodCategories[number]
export const categoryTones: Record<string, string> = { Meyve: 'berry', Sebze: 'greens', Yeşillik: 'greens', 'Süt ürünleri': 'milk', Fırın: 'bread' }
export const foodUnits = ['adet', 'g', 'kg', 'ml', 'litre', 'bağ', 'paket', 'kase', 'şişe', 'kavanoz'] as const

export type FoodPhotoOption = {
  id: string
  label: string
  category: FoodPhotoCategory
  src: string
  aliases: string[]
  generic?: boolean
  defaultUnit?: string
}

export { foodCatalog as foodPhotoOptions } from './foodCatalog.generated'
import { foodCatalog as foodPhotoOptions } from './foodCatalog.generated'

const foodPhotoIds = new Set(foodPhotoOptions.map((photo) => photo.id))

export function normalizeFoodName(value: string) {
  return value
    .toLocaleLowerCase('tr-TR')
    .replace(/ı/g, 'i')
    .normalize('NFD')
    .replace(/\p{Diacritic}/gu, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim()
}

export function isFoodPhotoId(value: unknown): value is string {
  return typeof value === 'string' && foodPhotoIds.has(value)
}

export function getFoodPhoto(photoId?: string) {
  return foodPhotoOptions.find((photo) => photo.id === photoId)
}

function findFoodPhotoByName(name: string) {
  const normalizedName = ` ${normalizeFoodName(name)} `
  if (!normalizedName.trim()) return undefined

  return [...foodPhotoOptions].sort((a, b) => b.label.length - a.label.length).find((photo) => photo.aliases.some((alias) => normalizedName.includes(` ${normalizeFoodName(alias)} `)))
}

export function suggestFoodCategory(name: string) {
  return findFoodPhotoByName(name)?.category ?? ''
}

export function suggestFoodPhotoId(name: string, category: string) {
  const photo = findFoodPhotoByName(name)
  return photo?.category === category ? photo.id : ''
}

export function getFoodPhotoChoices(category: string, name: string) {
  const suggestedId = suggestFoodPhotoId(name, category)
  return foodPhotoOptions
    .filter((photo) => photo.category === category)
    .sort((a, b) => Number(b.id === suggestedId) - Number(a.id === suggestedId))
}

export function searchFoods(query: string) {
  const normalized = normalizeFoodName(query)
  if (normalized.length < 2) return []
  return foodPhotoOptions.filter(photo => photo.id !== 'produce' && [photo.label, ...photo.aliases].some(value => normalizeFoodName(value).includes(normalized)))
    .sort((a, b) => Number(normalizeFoodName(b.label) === normalized) - Number(normalizeFoodName(a.label) === normalized)).slice(0, 8)
}
