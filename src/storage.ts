import type { Food, ShoppingListItem } from './types'
import { isFoodPhotoId, foodCategories as categoryList } from './foodPhotos'

const foodCategories = new Set<string>(categoryList)
const foodTones = new Set(['berry', 'greens', 'milk', 'bread', 'other'])
export const MAX_FOODS = 300
export const MAX_SHOPPING_ITEMS = 500
const MAX_STORED_CHARACTERS = 256_000
const protectedStorageKeys = new Set<string>()
let storageRecoveryDetected = false

export function hasStorageRecovery() {
  return storageRecoveryDetected
}

// Retain one bounded copy of an invalid record. Never overwrite an older recovery.
// If the original cannot be copied safely, prevent subsequent effects from erasing it.
function preserveInvalidRecord(key: string, stored: string) {
  storageRecoveryDetected = true
  if (stored.length > MAX_STORED_CHARACTERS) {
    protectedStorageKeys.add(key)
    return
  }
  try {
    const recoveryKey = `${key}-recovery-v1`
    const previous = localStorage.getItem(recoveryKey)
    if (previous === null) localStorage.setItem(recoveryKey, stored)
    else if (previous !== stored) protectedStorageKeys.add(key)
  } catch {
    protectedStorageKeys.add(key)
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function isBoundedText(value: unknown, maxLength: number) {
  return typeof value === 'string' && value.trim().length > 0 && value.length <= maxLength
}

export function isDateString(value: unknown): value is string {
  if (typeof value !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  if (year < 1900 || month < 1 || month > 12 || day < 1 || day > 31) return false
  const date = new Date(Date.UTC(year, month - 1, day))
  return date.getUTCFullYear() === year && date.getUTCMonth() === month - 1 && date.getUTCDate() === day
}

function isFood(value: unknown): value is Food {
  if (!isRecord(value)) return false
  return Number.isSafeInteger(value.id) && Number(value.id) > 0
    && isBoundedText(value.name, 80)
    && typeof value.category === 'string' && foodCategories.has(value.category)
    && isBoundedText(value.amount, 40)
    && isDateString(value.expiresAt)
    && (value.storage === undefined || (typeof value.storage === 'string' && ['Buzdolabı', 'Dondurucu', 'Kiler'].includes(value.storage)))
    && typeof value.tone === 'string' && foodTones.has(value.tone)
    && (value.imageId === undefined || isFoodPhotoId(value.imageId))
}

export function isFoodList(value: unknown): value is Food[] {
  if (!Array.isArray(value) || value.length > MAX_FOODS || !value.every(isFood)) return false
  return new Set(value.map((food) => food.id)).size === value.length
}

function isShoppingListItem(value: unknown): value is ShoppingListItem {
  return isRecord(value)
    && isBoundedText(value.id, 120)
    && isBoundedText(value.name, 80)
    && isBoundedText(value.amount, 120)
    && typeof value.checked === 'boolean'
}

export function isShoppingList(value: unknown): value is ShoppingListItem[] {
  if (!Array.isArray(value) || value.length > MAX_SHOPPING_ITEMS || !value.every(isShoppingListItem)) return false
  return new Set(value.map((item) => item.id)).size === value.length
}

export function readStored<T>(key: string, fallback: T, validate: (value: unknown) => value is T): T {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(key)
    if (stored === null) return fallback
    if (stored.length > MAX_STORED_CHARACTERS) {
      preserveInvalidRecord(key, stored)
      return fallback
    }
    const value: unknown = JSON.parse(stored)
    if (validate(value)) return value
  } catch {
    // A denied read is handled by the normal write warning as well.
  }
  if (stored !== null) preserveInvalidRecord(key, stored)
  return fallback
}

export function readStoredCount(key: string, fallback: number): number {
  let stored: string | null = null
  try {
    stored = localStorage.getItem(key)
    if (stored === null) return fallback
    if (/^\d{1,7}$/.test(stored)) {
      const value = Number(stored)
      if (Number.isSafeInteger(value) && value >= 0 && value <= 1_000_000) return value
    }
  } catch {
    // Leave the app usable when local storage is denied.
  }
  if (stored !== null) preserveInvalidRecord(key, stored)
  return fallback
}

export function writeStored(key: string, value: unknown): boolean {
  if (protectedStorageKeys.has(key)) return false
  try {
    const serialized = JSON.stringify(value)
    if (serialized.length > MAX_STORED_CHARACTERS) return false
    localStorage.setItem(key, serialized)
    return true
  } catch {
    return false
  }
}

export function writeStoredString(key: string, value: string): boolean {
  if (protectedStorageKeys.has(key) || value.length > MAX_STORED_CHARACTERS) return false
  try {
    localStorage.setItem(key, value)
    return true
  } catch {
    return false
  }
}

export function restoreStored(entries:[string,string][]):boolean {
 if(entries.some(([key,value])=>protectedStorageKeys.has(key)||value.length>MAX_STORED_CHARACTERS))return false
 const previous:[string,string|null][]=[]
 try {
  for(const [key] of entries)previous.push([key,localStorage.getItem(key)])
  for(const [key,value] of entries)localStorage.setItem(key,value)
  return true
 }catch{
  for(const [key,value] of previous){try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{/* Keep recovery records untouched. */}}
  return false
 }
}
