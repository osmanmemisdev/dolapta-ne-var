import { chromium, expect } from '@playwright/test'
import { readFile, mkdir, writeFile, access } from 'node:fs/promises'
import { countries } from '../src/countries.generated.ts'
import { worldRecipes } from '../src/worldRecipes.ts'
import { cookingSteps } from '../src/recipeGuidance.ts'
const base=process.env.DEMO_URL??'http://127.0.0.1:4173',out='demo/country-catalog-review'
await mkdir(out,{recursive:true})
expect(countries).toHaveLength(195)
expect(worldRecipes).toHaveLength(197)
expect(new Set(worldRecipes.map(recipe=>recipe.id)).size).toBe(worldRecipes.length)
const represented=new Set(['Türkiye',...worldRecipes.map(recipe=>recipe.cuisine)])
expect(countries.filter(country=>!represented.has(country.name))).toEqual([])
const photos=JSON.parse(await readFile('scripts/world-recipe-photo-metadata.json','utf8'))
for(const recipe of worldRecipes){
 expect(recipe.sources.length).toBeGreaterThan(0)
 for(const source of recipe.sources)expect(new URL(source.url).protocol).toBe('https:')
 const ingredients=[...recipe.needs,...(recipe.basicIngredients??[])]
 expect(new Set(ingredients).size).toBe(ingredients.length)
 for(const name of ingredients){expect(recipe.ingredientAmounts[name].quantity).toBeGreaterThan(0);expect(recipe.ingredientAmounts[name].unit).toBeTruthy()}
 for(const experience of ['beginner','experienced']){
  const steps=cookingSteps(recipe,experience)
  expect(steps.length).toBeGreaterThanOrEqual(3)
  for(const step of steps){expect(step.instruction.length).toBeGreaterThan(10);if(step.minutes)expect(step.minutes).toBeLessThanOrEqual(recipe.minutes);if(experience==='beginner')expect(step.doneWhen).toBeTruthy()}
 }
 await access('public'+photos[recipe.id].src)
 if(photos[recipe.id].kind==='placeholder')expect(photos[recipe.id].src).toBe('/images/recipe-placeholder.svg')
 else expect(photos[recipe.id].license).toMatch(/^(CC BY|CC0|Public domain)/)
}
const browser=await chromium.launch({channel:'msedge',headless:true}),results=[]
let completed=false
try{
 const context=await browser.newContext({viewport:{width:390,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
 await context.addInitScript(()=>{if(!localStorage.getItem('dolapta-ne-var-favorites-v1'))localStorage.setItem('dolapta-ne-var-favorites-v1','["menemen","mushroom-risotto"]')})
 const page=await context.newPage(),errors=[];page.on('pageerror',error=>errors.push(error.message))
 await page.goto(base+'/#/tarifler')
 await expect(page.locator('.world-catalog-count')).toHaveText('213 tarif · 195 ülke')
 const selector=page.getByRole('combobox',{name:'Ülke / bölge'})
 for(const country of countries){
  await selector.selectOption(country.name)
  await expect(page.locator('.recipe-eyebrow').first()).toContainText(country.name)
  results.push({country:country.name,code:country.code,recipes:await page.locator('.recipe-browser-card').count(),status:'pass'})
 }
 console.log('PASS 195 country filters: every country has a visible recipe')
 await selector.selectOption('Tümü');await expect(page.locator('.recipe-browser-card')).toHaveCount(24)
 await page.getByRole('button',{name:'Diğer tarifleri göster'}).click();await expect(page.locator('.recipe-browser-card')).toHaveCount(48)
 await page.getByRole('searchbox').fill('Tuvalu');await expect(page.locator('.recipe-browser-card')).toHaveCount(1)
 await expect(page.locator('.recipe-eyebrow').first()).toContainText('Tatlı')
 await page.getByRole('button',{name:'Tarife göz at'}).click()
 const dialog=page.getByRole('dialog')
 await expect(dialog).toContainText('Fekei')
 await expect(dialog).toContainText('Bu tarife özel not')
 await dialog.getByRole('button',{name:'Bir porsiyon artır'}).click()
 await expect(dialog.locator('.recipe-detail-ingredients')).toContainText('1.000 g Taro')
 await dialog.getByRole('button',{name:'Favoriye ekle',exact:true}).click()
 await dialog.getByRole('button',{name:'Eksikleri listeye ekle'}).click()
 await expect(page.locator('.shopping-items')).toContainText('Taro')
 await page.getByRole('button',{name:'Listeyi kapat'}).click()
 const favorites=await page.evaluate(()=>JSON.parse(localStorage.getItem('dolapta-ne-var-favorites-v1')))
 expect(favorites).toContain('menemen');expect(favorites).toContain('mushroom-risotto');expect(favorites.length).toBe(3)
 await page.screenshot({path:out+'/mobile-expanded.png'})
 await page.evaluate(async()=>{await navigator.serviceWorker.ready});await page.reload();await page.waitForFunction(()=>!!navigator.serviceWorker.controller)
 await context.setOffline(true);await page.reload()
 await page.getByRole('searchbox').fill('Özbekistan');await expect(page.locator('.recipe-browser-card h2')).toHaveText('Özbek osh')
 await page.getByRole('button',{name:'Tarife göz at'}).click();await expect(dialog).toContainText('1.100')
 expect(errors).toEqual([])
 await context.close()
 console.log('PASS pagination, new-country search, portions, shopping, existing favorites and offline content')
 completed=true
}finally{await browser.close();await writeFile(out+'/results.json',JSON.stringify({countries:results,recipes:worldRecipes.length+16,status:completed?'pass':'incomplete'},null,2))}
