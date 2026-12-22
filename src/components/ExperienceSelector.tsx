import type { CookingExperience } from '../types'
import Icon from './Icon'
export default function ExperienceSelector({value,onChange,compact=false}:{value:CookingExperience;onChange:(value:CookingExperience)=>void;compact?:boolean}) {
 return <fieldset className={`experience-selector ${compact?'compact':''}`}><legend>Nasıl anlatalım?</legend><div className="experience-options">
  <button type="button" aria-pressed={value==='beginner'} onClick={()=>onChange('beginner')}><Icon name="leaf" size={19}/><span><strong>Yeni başlayanım</strong><small>Teknikler, ipuçları ve kıvam kontrolü</small></span>{value==='beginner'&&<Icon name="check" size={16}/>}</button>
  <button type="button" aria-pressed={value==='experienced'} onClick={()=>onChange('experienced')}><Icon name="sparkle" size={19}/><span><strong>Deneyimliyim</strong><small>Kısa anlatım, doğrudan adımlar</small></span>{value==='experienced'&&<Icon name="check" size={16}/>}</button>
 </div><p className="experience-caption">{value==='beginner'?'Birlikte, neye bakacağını bilerek ilerleyelim.':'Malzemeler aynı; anlatım daha kısa.'}</p></fieldset>
}
