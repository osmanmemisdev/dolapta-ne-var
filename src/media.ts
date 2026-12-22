import type { Food } from './types'
import { getFoodPhoto, suggestFoodPhotoId } from './foodPhotos'
import { worldRecipePhotos, worldRecipePhotoFocus } from './worldRecipePhotos.generated'

export function recipeImagePosition(recipeId: string) {
  return worldRecipePhotoFocus[recipeId] ?? '50% 50%'
}

const photos = {
  fruit: '/images/strawberries.jpg',
  dairy: '/images/milk.jpg',
  bread: '/images/sourdough.jpg',
  vegetables: '/images/spinach.jpg',
  produce: '/images/produce-counter.jpg',
  lemon: '/images/lemons.jpg',
  smoothie: '/images/strawberry-smoothie.jpg',
} as const

export function foodImageUrl(food: Pick<Food, 'name' | 'category' | 'imageId'>) {
  const savedPhoto = getFoodPhoto(food.imageId)
  if (savedPhoto) return savedPhoto.src
  const matchedPhoto = getFoodPhoto(suggestFoodPhotoId(food.name, food.category))
  return matchedPhoto?.src ?? '/images/food-generic.svg'
}

export function recipeImageUrl(recipeId: string) {
  if (worldRecipePhotos[recipeId]) return worldRecipePhotos[recipeId]
  if (recipeId === 'strawberry-smoothie') return photos.smoothie
  if (recipeId === 'strawberry-toast') return photos.fruit
  if (recipeId === 'spinach-toast') return '/images/spinach-toast.jpg'
  const recipePhotos: Record<string, string> = {
    'mercimek-corbasi': '/images/mercimek-corbasi.jpg',
    menemen: '/images/menemen.jpg',
    kisir: '/images/kisir.jpg',
    'nohut-yemegi': '/images/nohut-yemegi.jpg',
    mucver: '/images/pexels-6911885.jpg',
    cilbir: '/images/cilbir.jpg',
    'bulgur-pilavi': '/images/pexels-35578778.jpg',
    cacik: '/images/pexels-5191723.jpg',
    gozleme: '/images/pexels-35386137.jpg',
    'kiymali-borek': '/images/pexels-31233888.jpg',
    'kuru-fasulye': '/images/pexels-35589639.jpg',
    'islim-kebabi': '/images/pexels-20488731.jpg',
    'cig-kofte': '/images/cig-kofte.jpg',
  }
  if (recipePhotos[recipeId]) return recipePhotos[recipeId]
  return photos.produce
}

export const produceHeroImageUrl = photos.produce
