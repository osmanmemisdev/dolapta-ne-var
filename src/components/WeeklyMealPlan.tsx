import type { MealPlan, RecipeSuggestion } from '../types'
import Icon from './Icon'
import { recipeImageUrl } from '../media'
import { useState } from 'react'
type Props={recipes:RecipeSuggestion[];mealPlan:MealPlan;onOpenRecipe:(recipe:RecipeSuggestion)=>void;onOpenPlanPicker:(date?:string)=>void;onRemovePlan:(date:string)=>void}
export default function WeeklyMealPlan({recipes,mealPlan,onOpenRecipe,onOpenPlanPicker,onRemovePlan}:Props){
 const [today]=useState(()=>new Date())
 const monday=new Date(today.getFullYear(),today.getMonth(),today.getDate())
 monday.setDate(monday.getDate()-((monday.getDay()+6)%7))
 const week=Array.from({length:7},(_,index)=>{const date=new Date(monday);date.setDate(monday.getDate()+index);return{key:`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`,date,day:new Intl.DateTimeFormat('tr-TR',{weekday:'short'}).format(date).replace('.',''),number:date.getDate()}})
 const byId=new Map(recipes.map(recipe=>[recipe.id,recipe]))
 return <section className="weekly-plan-panel" aria-labelledby="weekly-plan-title"><div className="recipe-shelf-heading"><div><p className="eyebrow">HAFTANI TATLANDIR</p><h2 id="weekly-plan-title">Haftalık yemek planı</h2><p>Bir tarif seç, haftanın menüsü yavaş yavaş oluşsun.</p></div><span>{Object.keys(mealPlan).filter(date=>week.some(day=>day.key===date)).length} / 7 gün</span></div><div className="weekly-plan-grid">{week.map(day=>{
  const planned=byId.get(mealPlan[day.key]),isToday=today.toDateString()===day.date.toDateString()
  return <article className={`weekly-plan-day ${isToday?'today':''} ${planned?'has-meal':''}`} key={day.key}><div className="weekly-day-heading"><span>{day.day}</span><strong>{day.number}</strong></div>{planned?<><button type="button" className="weekly-meal-button" onClick={()=>onOpenRecipe(planned)}><img src={recipeImageUrl(planned.id)} alt="" loading="lazy"/><span><strong>{planned.title}</strong><small>{planned.minutes} dk · {planned.category}</small></span></button><button type="button" className="weekly-remove-button" aria-label={`${day.day} gününün tarifini plandan kaldır`} onClick={()=>onRemovePlan(day.key)}><Icon name="close" size={14}/></button></>:<button className="weekly-add-button" type="button" onClick={()=>onOpenPlanPicker(day.key)}><Icon name="plus" size={16}/><span>Tarif ekle</span></button>}</article>
 })}</div><p className="plan-scroll-hint">Diğer günler için yana kaydır →</p></section>
}
