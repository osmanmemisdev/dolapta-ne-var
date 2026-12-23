import { recipeCatalog, STORAGE_KEY, SAVED_KEY, FAVORITES_KEY, SHOPPING_LIST_KEY, MEAL_PLAN_KEY } from './data'
import { EXPERIENCE_KEY, isCookingExperience, cookingSteps } from './recipeGuidance'
import { isFoodList, isShoppingList, isDateString } from './storage'
import type { Food, ShoppingListItem, MealPlan, CookingExperience } from './types'
export const COOKING_KEY='dolapta-ne-var-active-cooking-v1'
export const MAX_BACKUP_BYTES=1_000_000
export type UserData={foods:Food[];savedCount:number;favoriteIds:string[];shoppingItems:ShoppingListItem[];mealPlan:MealPlan;experience:CookingExperience}
export type CookingSession={recipeId:string;experience:CookingExperience;servings:number;step:number;remaining:number;deadlineAt:number|null}
const record=(v:unknown):v is Record<string,unknown>=>!!v&&typeof v==='object'&&!Array.isArray(v)
const ids=new Set(recipeCatalog.map(r=>r.id))
export function isUserData(v:unknown):v is UserData {
 if(!record(v))return false
 return isFoodList(v.foods)&&Number.isSafeInteger(v.savedCount)&&Number(v.savedCount)>=0&&Number(v.savedCount)<=1_000_000&&Array.isArray(v.favoriteIds)&&v.favoriteIds.length<=ids.size&&v.favoriteIds.every(id=>typeof id==='string'&&ids.has(id))&&new Set(v.favoriteIds).size===v.favoriteIds.length&&isShoppingList(v.shoppingItems)&&record(v.mealPlan)&&Object.keys(v.mealPlan).length<=400&&Object.entries(v.mealPlan).every(([date,id])=>isDateString(date)&&typeof id==='string'&&ids.has(id))&&isCookingExperience(v.experience)
}
export function isCookingSession(v:unknown):v is CookingSession {
 if(!record(v)||typeof v.recipeId!=='string'||!isCookingExperience(v.experience))return false
 const recipe=recipeCatalog.find(r=>r.id===v.recipeId);if(!recipe)return false
 const steps=cookingSteps(recipe,v.experience)
 if(!Number.isInteger(v.step)||Number(v.step)<0||Number(v.step)>=steps.length)return false
 const duration=(steps[Number(v.step)].minutes??0)*60
 return Number.isInteger(v.servings)&&Number(v.servings)>=1&&Number(v.servings)<=20&&Number.isInteger(v.remaining)&&Number(v.remaining)>=0&&Number(v.remaining)<=duration&&(v.deadlineAt===null||(typeof v.deadlineAt==='number'&&Number.isSafeInteger(v.deadlineAt)&&v.deadlineAt>0&&v.deadlineAt<8_640_000_000_000_000&&duration>0))
}
export function backupText(data:UserData){if(!isUserData(data))throw Error('Kayıtlar yedeklemeye uygun değil.');return JSON.stringify({app:'dolapta-ne-var',schemaVersion:1,createdAt:new Date().toISOString(),data},null,2)}
export function parseBackup(text:string):UserData {
 if(new TextEncoder().encode(text).length>MAX_BACKUP_BYTES)throw Error('Yedek en fazla 1 MB olabilir.')
 let v:unknown;try{v=JSON.parse(text)}catch{throw Error('Dosya geçerli bir JSON yedeği değil.')}
 if(!record(v)||v.app!=='dolapta-ne-var'||v.schemaVersion!==1||!isUserData(v.data))throw Error('Yedek biçimi veya kayıtları desteklenmiyor. Mevcut verilerin değişmedi.')
 return v.data
}
export function backupEntries(d:UserData):[string,string][]{return [[STORAGE_KEY,JSON.stringify(d.foods)],[SAVED_KEY,String(d.savedCount)],[FAVORITES_KEY,JSON.stringify(d.favoriteIds)],[SHOPPING_LIST_KEY,JSON.stringify(d.shoppingItems)],[MEAL_PLAN_KEY,JSON.stringify(d.mealPlan)],[EXPERIENCE_KEY,JSON.stringify(d.experience)]]}
