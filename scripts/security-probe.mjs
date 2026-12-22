import { chromium, expect } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
const base = process.env.SECURITY_URL ?? 'http://127.0.0.1:4173';
const browser = await chromium.launch({ channel: 'msedge', headless: true });
const findings = [];
const foodKey = 'dolapta-ne-var-foods-v1';
const shoppingKey = 'dolapta-ne-var-shopping-list-v1';
const fakeFood = {id:42,name:'Test ürünü',amount:'1 adet',category:'Sebze',tone:'greens',expiresAt:'2027-01-20',imageId:'tomato'};
async function test(name, fn) {
 const context = await browser.newContext({viewport:{width:390,height:844},reducedMotion:'reduce'});
 const page = await context.newPage(); const errors=[]; page.on('pageerror',e=>errors.push(e.message));
 try { await page.goto(base); await fn(page, context); expect(errors).toEqual([]); findings.push({name,status:'pass'}); console.log('PASS',name) }
 catch(e) { findings.push({name,status:'fail',detail:e.message.slice(0,1600)}); console.log('FAIL',name,e.message.slice(0,250)) }
 finally {await context.close()}
}
async function seed(page,key,value) {await page.evaluate(({key,value})=>localStorage.setItem(key,value),{key,value}); await page.reload()}
try {
 await test('Stored markup renders as text; no executable DOM',async page=>{
  const payload='<img src=x onerror=window.__securityXss=1>';
  await seed(page,foodKey,JSON.stringify([{...fakeFood,name:payload}]));
  await page.locator('.mobile-nav').getByRole('button',{name:'Dolabım'}).click();
  await expect(page.locator('.food-info h3')).toHaveText(payload);
  expect(await page.evaluate(()=>window.__securityXss)).toBeUndefined();
  expect(await page.locator('img[onerror],script[src="x"]').count()).toBe(0);
 });
 await test('Form input markup is harmless after save and reload',async page=>{
  await page.getByRole('button',{name:'Ürün ekle',exact:true}).filter({visible:true}).first().click();
  const payload='<svg onload=window.__securityXss=1>';
  await page.getByPlaceholder('Örn. Avokado').fill(payload);
  await page.getByRole('combobox',{name:'Kategori',exact:true}).selectOption('Diğer');
  await page.getByRole('button',{name:'Dolabıma ekle',exact:true}).click();
  await page.reload();
  await page.locator('.mobile-nav').getByRole('button',{name:'Dolabım'}).click();
  await expect(page.locator('.food-info h3').filter({hasText:payload})).toHaveCount(1);
  expect(await page.evaluate(()=>window.__securityXss)).toBeUndefined();
 });
 await test('Foreign photo URL rejected; no third-party app traffic',async page=>{
  const external=[]; await page.route('**/*',route=>{
   if(new URL(route.request().url()).origin!==base) {external.push(route.request().url()); return route.abort()}
   return route.continue();
  });
  await seed(page,foodKey,JSON.stringify([{...fakeFood,imageId:'https://attacker.invalid/track'}]));
  await page.locator('.mobile-nav').getByRole('button',{name:'Dolabım'}).click();
  expect(await page.locator('.food-info h3').filter({hasText:'Test ürünü'}).count()).toBe(0);
  expect(external).toEqual([]);
 });
 await test('Corrupt storage retained for recovery rather than silently lost',async page=>{
  const raw='[{"name":"recover-this-record", broken JSON';
  await seed(page,foodKey,raw);
  await expect(page.locator('.page-intro h1')).toBeVisible();
  const values=await page.evaluate(({foodKey})=>({source:localStorage.getItem(foodKey),recovery:localStorage.getItem(foodKey+'-recovery-v1')}),{foodKey});
  expect(values.source===raw || values.recovery===raw).toBe(true);
 });
 await test('Existing recovery is not overwritten by a second corrupt record',async page=>{
  await page.evaluate(({foodKey})=>{
   localStorage.setItem(foodKey+'-recovery-v1','first-invalid-record');
   localStorage.setItem(foodKey,'second-invalid-record');
  },{foodKey});
  await page.reload();
  const records=await page.evaluate(({foodKey})=>({source:localStorage.getItem(foodKey),recovery:localStorage.getItem(foodKey+'-recovery-v1')}),{foodKey});
  expect(records).toEqual({source:'second-invalid-record',recovery:'first-invalid-record'});
  await expect(page.getByRole('alert')).toBeVisible();
 });
 await test('Invalid counter is rejected and its original is retained',async page=>{
  const counter='dolapta-ne-var-saved-v1';
  await seed(page,counter,'-900000');
  expect(await page.evaluate(key=>localStorage.getItem(key+'-recovery-v1'),counter)).toBe('-900000');
  expect(await page.evaluate(key=>localStorage.getItem(key),counter)).toBe('0');
 });
 await test('Oversized storage does not freeze app or overwrite original',async page=>{
  const raw='x'.repeat(260000);
  await seed(page,foodKey,raw);
  await expect(page.locator('.page-intro h1')).toBeVisible();
  expect(await page.evaluate(key=>localStorage.getItem(key)?.length,foodKey)).toBe(260000);
 });
 await test('Invalid plan keys and route injection cannot execute code',async page=>{
  await seed(page,'dolapta-ne-var-meal-plan-v1','{"__proto__":{"polluted":true}}');
  await page.goto(base+'/#/<img onerror=window.__securityXss=1>');
  await expect(page.locator('.page-intro h1')).toContainText('Merhaba');
  expect(await page.evaluate(()=>({xss:window.__securityXss,polluted:({}).polluted}))).toEqual({xss:undefined,polluted:undefined});
 });
 await test('Shopping list cap is enforced before saving (500 items)',async page=>{
  const items=Array.from({length:500},(_,i)=>({id:'fixture-'+i,name:'Test malzemesi '+i,amount:'1 adet',checked:false}));
  await seed(page,shoppingKey,JSON.stringify(items));
  await page.locator('.mobile-nav').getByRole('button',{name:'Tarifler'}).click();
  await page.getByRole('searchbox').fill('menemen');
  await page.getByRole('button',{name:'Tarife göz at'}).first().click();
  await page.getByRole('button',{name:'Eksikleri listeye ekle'}).click();
  const count=await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).length,shoppingKey);
  expect(count).toBeLessThanOrEqual(500);
  await page.reload();
  expect(await page.evaluate(key=>JSON.parse(localStorage.getItem(key)).length,shoppingKey)).toBe(500);
 });
 await test('Storage write denial produces a visible warning without crashing',async page=>{
  await page.addInitScript(()=>{Storage.prototype.setItem=function(){throw new DOMException('Denied','QuotaExceededError')}});
  await page.reload(); await expect(page.getByRole('alert')).toContainText('kaydedemedi');
 });
 await test('CSP blocks inline script and off-origin data requests',async page=>{
  const r=await page.evaluate(async()=>{
   const violations=[]; document.addEventListener('securitypolicyviolation',e=>violations.push(e.violatedDirective));
   const s=document.createElement('script');s.textContent='window.__securityInline=1';document.body.append(s);
   await fetch('https://attacker.invalid/no-real-data').catch(()=>{});
   await new Promise(resolve=>setTimeout(resolve,100));
   return {inline:window.__securityInline,violations};
  });
  expect(r.inline).toBeUndefined();expect(r.violations).toContain('script-src-elem');expect(r.violations).toContain('connect-src');
 });
 await test('Preview blocks framing and does not serve local configuration/source',async page=>{
  const response=await page.request.get(base);
  expect(response.headers()['x-frame-options']).toBe('DENY');
  expect(response.headers()['content-security-policy']).toContain("frame-ancestors 'none'");
  for(const path of ['/.env.security-canary','/.git/config','/src/App.tsx','/@fs/C:/Windows/win.ini']) {
   const r=await page.request.get(base+path);const body=await r.text();
   expect(body).not.toContain('SECURITY_CANARY_NOT_A_SECRET');expect(body).not.toContain('[extensions]');
   expect(body).not.toContain('import { useEffect');expect(body).not.toContain('[core]');
  }
 });
} finally {await browser.close();await mkdir('security-review',{recursive:true});await writeFile(process.env.SECURITY_REPORT ?? 'security-review/probe-results.json',JSON.stringify({target:base,findings},null,2))}
if(findings.some(f=>f.status==='fail')) process.exitCode=1;
