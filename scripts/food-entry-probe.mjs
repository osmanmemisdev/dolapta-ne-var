import { chromium, expect } from '@playwright/test'
import { mkdir, readFile, writeFile } from 'node:fs/promises'
const browser = await chromium.launch({channel:'msedge',headless:true})
const base = process.env.DEMO_URL ?? 'http://127.0.0.1:4173'
const out = 'demo/food-entry-review'
await mkdir(out,{recursive:true})
const findings=[]
const catalog=JSON.parse((await readFile('src/foodCatalog.generated.ts','utf8')).split('export const foodCatalog: FoodPhotoOption[] = ')[1])
try {
 for (const width of [320,390,430,800]) {
  const context=await browser.newContext({viewport:{width,height:844},isMobile:true,hasTouch:true,reducedMotion:'reduce'})
  const page=await context.newPage(); const errors=[];page.on('pageerror',e=>errors.push(e.message))
  await page.goto(base)
  if(catalog) {
   expect(catalog.filter(f=>!f.generic)).toHaveLength(135)
   const failures=await page.evaluate(async foods=>(await Promise.all(foods.map(food=>new Promise(resolve=>{const im=new Image();im.onload=()=>resolve(im.naturalWidth?null:food.id);im.onerror=()=>resolve(food.id);im.src=food.src})))).filter(Boolean),catalog)
   expect(failures).toEqual([])
  }
  const open=async()=>{await page.getByRole('button',{name:'Ürün ekle',exact:true}).filter({visible:true}).first().click();await expect(page.getByRole('dialog')).toBeVisible()}
  const name=page.getByPlaceholder('Örn. Avokado'),save=page.getByRole('button',{name:'Dolabıma ekle',exact:true}),category=page.getByRole('combobox',{name:'Kategori',exact:true})
  await open()
  expect(await category.locator('option').count()).toBe(15)
  await save.click();await expect(page.getByRole('alert')).toHaveText('Önce ürünün adını yaz.')
  await name.fill('seftali');await page.getByRole('group',{name:'Yiyecek önerileri'}).getByRole('button',{name:'Şeftali Meyve',exact:true}).click()
  await expect(name).toHaveValue('Şeftali');await expect(category).toHaveValue('Meyve')
  await page.locator('.food-photo-toggle').click();await page.getByRole('button',{name:'Nektarin fotoğrafını seç',exact:true}).click()
  await name.fill('Şeftali köyden');await expect(page.getByRole('button',{name:'Nektarin fotoğrafını seç',exact:true})).toHaveAttribute('aria-pressed','true')
  await page.getByLabel('Miktar',{exact:true}).fill('0,5');await page.getByLabel('Miktar birimi').selectOption('kg');await page.getByRole('combobox',{name:/^Saklama yeri/}).selectOption('Buzdolabı')
  const box=await save.boundingBox();expect(box.y+box.height).toBeLessThanOrEqual(844)
  await page.screenshot({path:`${out}/${width}-photos.png`})
  await page.setViewportSize({width,height:480});await expect(save).toBeInViewport();const small=await save.boundingBox();expect(small.y+small.height).toBeLessThanOrEqual(480)
  await page.setViewportSize({width,height:844});await save.click();await expect(page.getByRole('dialog')).toHaveCount(0)
  await expect(page.locator('.food-info h3').filter({hasText:'Şeftali köyden'})).toBeVisible()
  await page.reload();await expect(page.locator('.food-info h3').filter({hasText:'Şeftali köyden'})).toBeVisible()
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('dolapta-ne-var-foods-v1')).find(f=>f.name==='Şeftali köyden'))
  expect(saved).toMatchObject({amount:'0,5 kg',category:'Meyve',imageId:'nectarine',storage:'Buzdolabı'})
  await open();await name.fill('hıyar');await page.getByRole('group',{name:'Yiyecek önerileri'}).getByRole('button',{name:'Salatalık Sebze',exact:true}).click();await expect(category).toHaveValue('Sebze')
  await name.fill('Nohut');await expect(category).toHaveValue('Bakliyat');await save.click()
  await page.reload();await expect(page.locator('.food-info h3').filter({hasText:'Nohut'})).toBeVisible()
  await open();await name.fill('Ev yapımı çorba');await category.selectOption('Diğer');await save.click()
  await page.reload();await expect(page.locator('.food-info h3').filter({hasText:'Ev yapımı çorba'})).toBeVisible()
  expect(await page.evaluate(()=>document.documentElement.scrollWidth<=innerWidth)).toBe(true)
  expect(errors).toEqual([])
  await page.screenshot({path:`${out}/${width}-saved.png`})
  findings.push({width,status:'pass',checks:'15 categories, local photos, Turkish search, photo preservation, decimal quantity, storage, short viewport, persistence, custom product, no overflow'})
  console.log('PASS',width,'food catalog and entry')
  await context.close()
 }
} finally {await browser.close();await writeFile(`${out}/results.json`,JSON.stringify(findings,null,2))}
