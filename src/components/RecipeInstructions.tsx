import type { CookingExperience, Recipe } from '../types'
import { cookingSteps } from '../recipeGuidance'
import Icon from './Icon'
export default function RecipeInstructions({recipe,experience}:{recipe:Recipe;experience:CookingExperience}) {
 const steps=cookingSteps(recipe,experience)
 return <div className={`recipe-instructions ${experience}`}>
  {recipe.guide&&<div className="recipe-preparation"><strong><Icon name="basket" size={16}/> Hazırlık</strong><p><b>Gereçler:</b> {recipe.guide.equipment.join(' · ')}</p>{recipe.guide.prepNote&&<p>{recipe.guide.prepNote}</p>}</div>}
  {experience==='beginner'&&<details className="recipe-measure-help"><summary>Ölçüleri ve mutfak terimlerini aç</summary><dl><dt>Bu uygulamadaki ölçüler</dt><dd>1 su bardağı = 200 ml; 1 yemek kaşığı = 15 ml; 1 tatlı kaşığı = 10 ml; 1 çay kaşığı = 5 ml. Kaşıkları silme doldur.</dd><dt>g ve ml</dt><dd>Gram için mutfak tartısı, mililitre için ölçü kabı kullan. Hacim ve ağırlık her malzemede aynı değildir.</dd><dt>Kesirli adet</dt><dd>0,5 adet yarım demektir. Kesirli yumurtayı çırpıp gereken kısmını ölçerek ayırabilirsin.</dd><dt>Sotelemek</dt><dd>Az yağlı sıcak tavada, karıştırarak kısa süre pişirmek.</dd><dt>Kısık ateş</dt><dd>Yemek hafif kabarcık çıkarır; hızlı, taşacak gibi kaynamaz.</dd><dt>Poşe etmek</dt><dd>Yumurtayı kabuksuz olarak, hafif titreşen sıcak suda pişirmek.</dd></dl></details>}
  <h3>{experience==='beginner'?'Adım adım, birlikte':'Kısa hazırlanış'}</h3>
  <ol className="recipe-step-list">{steps.map((step,index)=><li key={`${recipe.id}-${index}`}><div><strong>{experience==='beginner'&&<>{index+1}. {step.title}</>}</strong><p>{step.instruction}</p>{experience==='beginner'&&step.doneWhen&&<p className="step-done-check"><Icon name="check" size={15}/><span><b>Nasıl anlarım?</b> {step.doneWhen}</span></p>}</div></li>)}</ol>
  <p className="recipe-time-note">Süreler yaklaşık. Ocak, kap ve porsiyona göre değişebilir; kıvamı da kontrol et.</p>
  {recipe.servingNote&&<aside className="recipe-preparation"><strong>Bu tarife özel not</strong><p>{recipe.servingNote}</p></aside>}
 </div>
}
