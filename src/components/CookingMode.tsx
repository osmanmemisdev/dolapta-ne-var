import { useEffect, useState } from 'react'
import type { CookingExperience, RecipeSuggestion } from '../types'
import { cookingSteps, formatIngredient } from '../recipeGuidance'
import Icon from './Icon'

type CookingModeProps = { recipe: RecipeSuggestion; experience: CookingExperience; servings: number; onClose: () => void }

function formatTime(totalSeconds: number) {
  const minutes = Math.floor(totalSeconds / 60).toString().padStart(2, '0')
  const seconds = (totalSeconds % 60).toString().padStart(2, '0')
  return `${minutes}:${seconds}`
}

export default function CookingMode({ recipe, experience, servings, onClose }: CookingModeProps) {
  const steps = cookingSteps(recipe,experience)
  const [step, setStep] = useState(0)
  const [remaining, setRemaining] = useState((steps[0].minutes ?? 0) * 60)
  const [running, setRunning] = useState(false)
  const [deadlineAt, setDeadlineAt] = useState<number | null>(null)
  const duration = (steps[step].minutes ?? 0) * 60

  useEffect(() => {
    if (!running || deadlineAt === null) return

    const updateRemaining = () => {
      const nextRemaining = Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000))
      setRemaining(nextRemaining)
      if (nextRemaining === 0) {
        setRunning(false)
        setDeadlineAt(null)
      }
    }

    updateRemaining()
    const interval = window.setInterval(updateRemaining, 1000)
    document.addEventListener('visibilitychange', updateRemaining)
    window.addEventListener('focus', updateRemaining)
    return () => {
      window.clearInterval(interval)
      document.removeEventListener('visibilitychange', updateRemaining)
      window.removeEventListener('focus', updateRemaining)
    }
  }, [running, deadlineAt])

  const moveTo = (nextStep: number) => {
    setRemaining((steps[nextStep].minutes ?? 0) * 60)
    setStep(nextStep)
    setRunning(false)
    setDeadlineAt(null)
  }

  const toggleTimer = () => {
    if (running && deadlineAt !== null) {
      setRemaining(Math.max(0, Math.ceil((deadlineAt - Date.now()) / 1000)))
      setRunning(false)
      setDeadlineAt(null)
      return
    }
    if (remaining > 0) {
      setDeadlineAt(Date.now() + remaining * 1000)
      setRunning(true)
    }
  }

  const resetTimer = () => {
    setRemaining(duration)
    setRunning(false)
    setDeadlineAt(null)
  }

  return <div className="modal-backdrop cook-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="cook-mode" role="dialog" aria-modal="true" aria-labelledby="cook-title">
      <div className="cook-mode-top"><span className="cook-mode-label"><Icon name="sparkle" size={15} /> PİŞİRME MODU</span><button className="icon-button close-button" type="button" aria-label="Pişirme modunu kapat" onClick={onClose}><Icon name="close" size={20} /></button></div>
      <p className="eyebrow">{recipe.title} · {servings} kişilik</p>
      <span className="cook-experience-label">{experience==='beginner'?'Açıklamalı anlatım':'Kısa anlatım'}</span>
      <details className="cook-preparation"><summary>Malzemeler ve hazırlık</summary><ul>{[...recipe.needs,...(recipe.basicIngredients??[])].map(name=><li key={name}>{formatIngredient(name,recipe,servings)}</li>)}</ul>{recipe.guide&&<><p><b>Gereçler:</b> {recipe.guide.equipment.join(' · ')}</p>{recipe.guide.prepNote&&<p>{recipe.guide.prepNote}</p>}</>}</details>
      <h2 id="cook-title">Adım {step + 1}<span> / {steps.length}</span></h2>
      <div className="cook-progress" aria-label={`Adım ${step + 1} / ${steps.length}`}><i style={{ width: `${((step + 1) / steps.length) * 100}%` }} /></div>
      <div className="cook-step-card"><span className="cook-step-number">{String(step + 1).padStart(2, '0')}</span><div>{experience==='beginner'&&<h3>{steps[step].title}</h3>}<p>{steps[step].instruction}</p></div></div>
      {experience==='beginner'&&steps[step].doneWhen&&<p className="step-done-check cook-done-check"><Icon name="check" size={17}/><span><b>Nasıl anlarım?</b> {steps[step].doneWhen}</span></p>}
      {step===steps.length-1&&recipe.servingNote&&<aside className="cook-preparation"><strong>Bu tarife özel not</strong><p>{recipe.servingNote}</p></aside>}
      {duration > 0 && <div className={`cook-timer ${remaining === 0 ? 'timer-done' : ''}`}><div><span className="cook-timer-caption"><Icon name="clock" size={15} /> BU ADIM İÇİN SÜRE</span><strong aria-live="polite">{formatTime(remaining)}</strong></div><div className="cook-timer-actions"><button type="button" onClick={toggleTimer} disabled={remaining === 0}>{running ? 'Duraklat' : remaining === 0 ? 'Tamamlandı' : 'Başlat'}</button><button type="button" aria-label="Sayacı sıfırla" onClick={resetTimer}>↺</button></div></div>}
      {duration>0&&<p className="recipe-time-note">Sayaç yardımcıdır; adımın kıvam kontrolünü de takip et.</p>}
      <div className="cook-mode-footer"><button className="cook-secondary" type="button" onClick={() => moveTo(Math.max(0, step - 1))} disabled={step === 0}>Önceki adım</button>{step < steps.length - 1 ? <button className="primary-button" type="button" onClick={() => moveTo(step + 1)}>Sonraki adım <Icon name="arrow" size={17} /></button> : <button className="primary-button" type="button" onClick={onClose}><Icon name="check" size={17} /> Afiyet olsun!</button>}</div>
    </section>
  </div>
}
