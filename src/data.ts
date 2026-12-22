import type { Food, Recipe } from './types'
import { worldRecipes } from './worldRecipes'
import { legacyRecipeGuides, legacyRequiredIngredients } from './legacyRecipeGuides'

export const STORAGE_KEY = 'dolapta-ne-var-foods-v1'
export const SAVED_KEY = 'dolapta-ne-var-saved-v1'
export const FAVORITES_KEY = 'dolapta-ne-var-favorites-v1'
export const SHOPPING_LIST_KEY = 'dolapta-ne-var-shopping-list-v1'
export const MEAL_PLAN_KEY = 'dolapta-ne-var-meal-plan-v1'

export function dateAfter(days: number) {
  const date = new Date()
  date.setHours(12, 0, 0, 0)
  date.setDate(date.getDate() + days)
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}-${String(date.getDate()).padStart(2, '0')}`
}

export const starterFoods: Food[] = [
  { id: 1, name: 'Çilek', category: 'Meyve', amount: '1 kase', expiresAt: dateAfter(0), tone: 'berry', imageId: 'strawberry' },
  { id: 2, name: 'Süt', category: 'Süt ürünleri', amount: '1 şişe', expiresAt: dateAfter(1), tone: 'milk', imageId: 'milk' },
  { id: 3, name: 'Ekşi mayalı ekmek', category: 'Fırın', amount: 'Yarım somun', expiresAt: dateAfter(2), tone: 'bread', imageId: 'bread' },
  { id: 4, name: 'Ispanak', category: 'Sebze', amount: '1 bağ', expiresAt: dateAfter(4), tone: 'greens', imageId: 'spinach' },
]

export const commonFoodShortcuts = [
  { name: 'Avokado', amount: '1 adet', category: 'Meyve' },
  { name: 'Domates', amount: '2 adet', category: 'Sebze' },
  { name: 'Yoğurt', amount: '1 kase', category: 'Süt ürünleri' },
  { name: 'Ekmek', amount: '1 adet', category: 'Fırın' },
] as const

export const expiryShortcuts = [
  { label: 'Bugün', days: 0 },
  { label: 'Yarın', days: 1 },
  { label: '3 gün', days: 3 },
  { label: '1 hafta', days: 7 },
]

const recipeCatalogData: Recipe[] = [
  {
    id: 'strawberry-smoothie',
    title: 'Çilekli sütlü smoothie',
    category: 'İçecek',
    isTurkish: false,
    needs: ['Çilek', 'Süt'],
    extras: ['Bal', 'Buz'],
    minutes: 5,
    servings: '1 kişilik',
    difficulty: 'Kolay',
    steps: ['Çilekleri yıka ve saplarını ayır.', 'Çilekleri sütle birlikte blenderdan geçir.', 'İstersen bal ve birkaç buz ekleyip hemen servis et.'],
  },
  {
    id: 'spinach-toast',
    title: 'Ispanaklı kıtır ekmek',
    category: 'Kahvaltı',
    isTurkish: false,
    needs: ['Ispanak', 'Ekmek'],
    extras: ['Zeytinyağı', 'Sarımsak'],
    minutes: 10,
    servings: '1 kişilik',
    difficulty: 'Kolay',
    steps: ['Ekmeği küçük parçalar halinde kızart.', 'Ispanakları tavada zeytinyağı ve sarımsakla kısa süre çevir.', 'Ispanağı kıtır ekmeğin üzerine alıp sıcak servis et.'],
  },
  {
    id: 'strawberry-toast',
    title: 'Çilekli ekmek üstü',
    category: 'Kahvaltı',
    isTurkish: false,
    needs: ['Çilek', 'Ekmek'],
    extras: ['Labne', 'Bal'],
    minutes: 6,
    servings: '1 kişilik',
    difficulty: 'Çok kolay',
    steps: ['Ekmeği hafifçe kızart.', 'Varsa labneyi ekmeğe sür.', 'Çilekleri dilimle, üzerine diz ve az bal gezdir.'],
  },
  {
    id: 'mercimek-corbasi',
    title: 'Mercimek çorbası',
    category: 'Çorba',
    isTurkish: true,
    needs: ['Kırmızı mercimek', 'Soğan', 'Havuç'],
    extras: ['Tereyağı', 'Kimyon', 'Limon'],
    minutes: 35,
    servings: '4 kişilik',
    difficulty: 'Kolay',
    steps: ['Soğanı ve havucu doğrayıp tencerede az yağla yumuşat.', 'Yıkanmış mercimeği ve 5 su bardağı sıcak suyu ekle; mercimekler dağılana kadar pişir.', 'Çorbayı pürüzsüz olana dek blenderdan geçir. Tuz, kimyon ve limonla servis et.'],
  },
  {
    id: 'menemen',
    title: 'Menemen',
    category: 'Kahvaltı',
    isTurkish: true,
    needs: ['Yumurta', 'Domates', 'Yeşil biber'],
    extras: ['Zeytinyağı', 'Tuz', 'Karabiber'],
    minutes: 18,
    servings: '2 kişilik',
    difficulty: 'Çok kolay',
    steps: ['Biberleri ince doğrayıp tavada zeytinyağıyla yumuşat.', 'Küp doğranmış domatesleri ekle ve suyunu biraz çekene kadar pişir.', 'Yumurtaları kırıp sarılarını dağıtmadan ya da karıştırarak istediğin kıvamda pişir.'],
  },
  {
    id: 'kisir',
    title: 'Kısır',
    category: 'Salata',
    isTurkish: true,
    needs: ['İnce bulgur', 'Domates salçası', 'Maydanoz'],
    extras: ['Taze soğan', 'Limon', 'Nar ekşisi'],
    minutes: 25,
    servings: '4 kişilik',
    difficulty: 'Kolay',
    steps: ['İnce bulguru geniş bir kaba alıp üzerini az geçecek kadar sıcak suyla ıslat; kapağını kapatıp şişmesini bekle.', 'Salçayı, zeytinyağını ve limon suyunu bulgura yedir.', 'İnce kıyılmış maydanoz ve taze soğanı ekleyip karıştır; soğuk servis et.'],
  },
  {
    id: 'nohut-yemegi',
    title: 'Nohut yemeği',
    category: 'Ana yemek',
    isTurkish: true,
    needs: ['Nohut', 'Soğan', 'Domates salçası'],
    extras: ['Zeytinyağı', 'Pul biber', 'Pirinç'],
    minutes: 50,
    servings: '4 kişilik',
    difficulty: 'Kolay',
    steps: ['Bir gece önceden ıslatılmış nohudu yumuşayana kadar haşla (konserve nohut kullanıyorsan durula).', 'Soğanı yağda kavur, salçayı ekleyip kokusu çıkana kadar karıştır.', 'Nohutları ve üzerini örtecek kadar sıcak suyu ekle; kısık ateşte 25 dakika pişir.'],
  },
  {
    id: 'mucver',
    title: 'Kabak mücveri',
    category: 'Hafif',
    isTurkish: true,
    needs: ['Kabak', 'Yumurta', 'Un'],
    extras: ['Dereotu', 'Beyaz peynir', 'Yoğurt'],
    minutes: 30,
    servings: '3 kişilik',
    difficulty: 'Kolay',
    steps: ['Kabakları rendele, suyunu iyice sık.', 'Yumurta ve unu ekle; varsa dereotu ve ufalanmış peyniri de karıştır.', 'Karışımdan kaşık kaşık alıp yağlanmış tavada iki yüzünü altın rengi olana kadar pişir.'],
  },
  {
    id: 'cilbir',
    title: 'Çılbır',
    category: 'Kahvaltı',
    isTurkish: true,
    needs: ['Yumurta', 'Yoğurt'],
    extras: ['Sarımsak', 'Tereyağı', 'Pul biber'],
    minutes: 15,
    servings: '2 kişilik',
    difficulty: 'Orta',
    steps: ['Yoğurdu ezilmiş sarımsak ve az tuzla karıştırıp tabaklara yay.', 'Sirkeli, hafif kaynayan suda yumurtaları 3 dakika kadar poşe et.', 'Yumurtaları yoğurdun üzerine al; pul biberli kızgın tereyağı gezdir.'],
  },
  {
    id: 'bulgur-pilavi',
    title: 'Domatesli bulgur pilavı',
    category: 'Ana yemek',
    isTurkish: true,
    needs: ['Pilavlık bulgur', 'Domates', 'Soğan'],
    extras: ['Biber salçası', 'Tereyağı', 'Maydanoz'],
    minutes: 30,
    servings: '4 kişilik',
    difficulty: 'Kolay',
    steps: ['Soğanı ve varsa biberi yağda yumuşat; rendelenmiş domatesi ekle.', 'Yıkanmış bulguru tencereye alıp birkaç dakika kavur.', 'Üzerine sıcak su ve tuz ekle. Kısık ateşte suyunu çekene kadar pişirip 10 dakika dinlendir.'],
  },
  {
    id: 'cacik',
    title: 'Cacık',
    category: 'Meze',
    isTurkish: true,
    needs: ['Yoğurt', 'Salatalık'],
    extras: ['Nane', 'Zeytinyağı', 'Sarımsak'],
    minutes: 10,
    servings: '3 kişilik',
    difficulty: 'Çok kolay',
    steps: ['Salatalıkları küçük küpler hâlinde doğra ya da rendele.', 'Yoğurdu soğuk suyla istediğin kıvama getirip salatalıkla karıştır.', 'Nane ve az zeytinyağı ekle; soğuk servis et.'],
  },
  {
    id: 'gozleme',
    title: 'Ispanaklı gözleme',
    category: 'Hamur işi',
    isTurkish: true,
    needs: ['Yufka', 'Ispanak', 'Beyaz peynir'],
    extras: ['Soğan', 'Zeytinyağı'],
    minutes: 25,
    servings: '2 kişilik',
    difficulty: 'Kolay',
    steps: ['Ispanakları ince doğrayıp az yağda soldur; soğuyunca ufalanmış peynirle karıştır.', 'Yufkanın ortasına iç harcı koyup kenarlarını kapat.', 'Yağsız tavada iki tarafını da kızart; sıcakken dilimle.'],
  },
  {
    id: 'kiymali-borek',
    title: 'Kıymalı börek',
    category: 'Hamur işi',
    isTurkish: true,
    needs: ['Yufka', 'Kıyma', 'Soğan'],
    extras: ['Yoğurt', 'Yumurta', 'Susam'],
    minutes: 45,
    servings: '6 kişilik',
    difficulty: 'Orta',
    steps: ['Soğanı ve kıymayı tavada kavurup tuz ve karabiberle tatlandır.', 'Yufkaları tepsiye kat kat yerleştir, aralarına az yağ sür ve kıymalı harcı dağıt.', 'Üzerine yumurta sarısı sürüp 190 derece fırında kızarana kadar pişir.'],
  },
  {
    id: 'kuru-fasulye',
    title: 'Kuru fasulye',
    category: 'Ana yemek',
    isTurkish: true,
    needs: ['Kuru fasulye', 'Soğan', 'Domates salçası'],
    extras: ['Zeytinyağı', 'Pul biber', 'Pirinç pilavı'],
    minutes: 55,
    servings: '4 kişilik',
    difficulty: 'Kolay',
    steps: ['Bir gece önceden ıslatılmış fasulyeyi yumuşayana kadar haşla.', 'Soğanı yağda kavur, salçayı ekle ve kısa süre çevir.', 'Fasulyeleri ve sıcak suyu ekleyip kısık ateşte kıvam alana kadar pişir.'],
  },
  {
    id: 'islim-kebabi',
    title: 'İslim kebabı',
    category: 'Ana yemek',
    isTurkish: true,
    needs: ['Patlıcan', 'Kıyma', 'Domates'],
    extras: ['Yeşil biber', 'Soğan', 'Salça'],
    minutes: 60,
    servings: '4 kişilik',
    difficulty: 'Orta',
    steps: ['Patlıcanları uzun şeritler hâlinde kesip yağlı tavada yumuşat.', 'Çiğ kıymayı rendelenmiş soğan ve tuzla yoğur; küçük köfteler yapıp tavada pişir.', 'Köfteleri patlıcana sar; domates ve suyla açılmış salçayı ekleyip 190 °C fırında yaklaşık 25 dakika pişir.'],
  },
  {
    id: 'cig-kofte',
    title: 'Etsiz çiğ köfte',
    category: 'Meze',
    isTurkish: true,
    needs: ['İnce bulgur', 'Domates salçası', 'İsot'],
    extras: ['Limon', 'Maydanoz', 'Marul'],
    minutes: 35,
    servings: '4 kişilik',
    difficulty: 'Orta',
    steps: ['İnce bulguru geniş bir tepsiye alıp salça, isot ve az suyla yoğurmaya başla.', 'Bulgur yumuşayıp karışım toparlanana kadar 15–20 dakika yoğur; gerekirse azar azar su ekle.', 'Limon suyu ve ince kıyılmış maydanozu ekle. Elinle şekil verip marulla servis et.'],
  },
]

const recipePortions: Record<string, { servings: number; ingredients: Record<string, [number, string]>; timers?: Record<number, number> }> = {
  'strawberry-smoothie': { servings: 1, ingredients: { Çilek: [150, 'g'], Süt: [200, 'ml'] } },
  'spinach-toast': { servings: 1, ingredients: { Ispanak: [60, 'g'], Ekmek: [2, 'dilim'] } },
  'strawberry-toast': { servings: 1, ingredients: { Çilek: [100, 'g'], Ekmek: [1, 'dilim'] } },
  'mercimek-corbasi': { servings: 4, ingredients: { 'Kırmızı mercimek': [1, 'su bardağı'], Soğan: [1, 'adet'], Havuç: [1, 'adet'] }, timers: { 1: 25 } },
  menemen: { servings: 2, ingredients: { Yumurta: [3, 'adet'], Domates: [2, 'adet'], 'Yeşil biber': [2, 'adet'] }, timers: { 1: 8 } },
  kisir: { servings: 4, ingredients: { 'İnce bulgur': [1.5, 'su bardağı'], 'Domates salçası': [1, 'yemek kaşığı'], Maydanoz: [0.5, 'demet'] }, timers: { 0: 10 } },
  'nohut-yemegi': { servings: 4, ingredients: { Nohut: [2, 'su bardağı'], Soğan: [1, 'adet'], 'Domates salçası': [1, 'yemek kaşığı'] }, timers: { 2: 25 } },
  mucver: { servings: 3, ingredients: { Kabak: [2, 'adet'], Yumurta: [2, 'adet'], Un: [4, 'yemek kaşığı'] }, timers: { 2: 8 } },
  cilbir: { servings: 2, ingredients: { Yumurta: [2, 'adet'], Yoğurt: [1, 'su bardağı'] }, timers: { 1: 3 } },
  'bulgur-pilavi': { servings: 4, ingredients: { 'Pilavlık bulgur': [1.5, 'su bardağı'], Domates: [2, 'adet'], Soğan: [1, 'adet'] }, timers: { 2: 12 } },
  cacik: { servings: 3, ingredients: { Yoğurt: [2, 'su bardağı'], Salatalık: [1, 'adet'] } },
  gozleme: { servings: 2, ingredients: { Yufka: [2, 'adet'], Ispanak: [150, 'g'], 'Beyaz peynir': [100, 'g'] }, timers: { 2: 4 } },
  'kiymali-borek': { servings: 6, ingredients: { Yufka: [3, 'adet'], Kıyma: [300, 'g'], Soğan: [1, 'adet'] }, timers: { 2: 30 } },
  'kuru-fasulye': { servings: 4, ingredients: { 'Kuru fasulye': [2, 'su bardağı'], Soğan: [1, 'adet'], 'Domates salçası': [1, 'yemek kaşığı'] }, timers: { 2: 30 } },
  'islim-kebabi': { servings: 4, ingredients: { Patlıcan: [2, 'adet'], Kıyma: [300, 'g'], Domates: [2, 'adet'] }, timers: { 2: 25 } },
  'cig-kofte': { servings: 4, ingredients: { 'İnce bulgur': [2, 'su bardağı'], 'Domates salçası': [2, 'yemek kaşığı'], İsot: [1, 'yemek kaşığı'] }, timers: { 1: 15 } },
}

export const recipeCatalog: Recipe[] = [...recipeCatalogData.map((recipe) => {
  const portion = recipePortions[recipe.id]
  const additional = legacyRequiredIngredients[recipe.id] ?? []
  const needs = [...new Set([...recipe.needs, ...additional.filter(([name]) => name !== 'Su').map(([name]) => name)])]
  return { ...recipe, needs, extras: recipe.extras.filter(name => !needs.includes(name)), cuisine: recipe.isTurkish ? 'Türkiye' : 'Günlük mutfak', guide: legacyRecipeGuides[recipe.id], basicIngredients: additional.some(([name]) => name === 'Su') ? ['Su'] : [], baseServings: portion.servings, ingredientAmounts: { ...Object.fromEntries(recipe.needs.map((ingredient) => [ingredient, { quantity: portion.ingredients[ingredient][0], unit: portion.ingredients[ingredient][1] }])), ...Object.fromEntries(additional.map(([name, quantity, unit]) => [name, { quantity, unit }])) }, stepTimers: portion.timers }
}), ...worldRecipes]

export function getDaysLeft(date: string) {
  const today = new Date()
  today.setHours(0, 0, 0, 0)
  const target = new Date(`${date}T00:00:00`)
  return Math.round((target.getTime() - today.getTime()) / 86_400_000)
}

export function getExpiryLabel(date: string) {
  const days = getDaysLeft(date)
  if (days < 0) return `${Math.abs(days)} gün geçti`
  if (days === 0) return 'Bugün tüket'
  if (days === 1) return 'Yarın tüket'
  return `${days} gün kaldı`
}

export function normalizeIngredient(value: string) {
  return value.toLocaleLowerCase('tr-TR').replace(/[^a-z0-9çğıöşü]/g, '')
}

export function findFoodForIngredient(foods: Food[], ingredient: string) {
  const normalizedIngredient = normalizeIngredient(ingredient)
  return foods.find((food) => normalizeIngredient(food.name).includes(normalizedIngredient))
}
