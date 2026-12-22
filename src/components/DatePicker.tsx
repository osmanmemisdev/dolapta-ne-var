import { useId, useRef, useState } from 'react'
import type { Ref } from 'react'
import Icon from './Icon'

const iso=(date:Date)=>`${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`
const parse=(value:string)=>new Date(`${value}T12:00:00`)
type Props={value:string;min?:string;max?:string;label:string;onChange:(value:string)=>void;buttonRef?:Ref<HTMLButtonElement>}
export default function DatePicker({value,min,max,label,onChange,buttonRef}:Props){
 const id=useId(),root=useRef<HTMLDivElement>(null)
 const [open,setOpen]=useState(false),[month,setMonth]=useState(()=>value.slice(0,7))
 const selected=parse(value),first=parse(`${month}-01`)
 const offset=(first.getDay()+6)%7,days=new Date(first.getFullYear(),first.getMonth()+1,0).getDate()
 const [today]=useState(()=>iso(new Date()))
 const monthTitle=new Intl.DateTimeFormat('tr-TR',{month:'long',year:'numeric'}).format(first)
 const move=(amount:number)=>{const next=new Date(first.getFullYear(),first.getMonth()+amount,1,12);setMonth(iso(next).slice(0,7))}
 const pick=(date:string)=>{onChange(date);setOpen(false);root.current?.querySelector<HTMLButtonElement>('.date-picker-trigger')?.focus()}
 return <div className="date-picker" ref={root} onKeyDown={event=>{if(event.key==='Escape'&&open){event.preventDefault();event.stopPropagation();setOpen(false);root.current?.querySelector<HTMLButtonElement>('.date-picker-trigger')?.focus()}}}>
  <span className="date-picker-label" id={`${id}-label`}>{label}</span>
  <button ref={buttonRef} className="date-picker-trigger" type="button" aria-label={label} aria-expanded={open} aria-controls={`${id}-calendar`} onClick={()=>{if(!open)setMonth(value.slice(0,7));setOpen(!open)}}><span className="date-picker-mark"><Icon name="calendar" size={21}/></span><span><strong>{new Intl.DateTimeFormat('tr-TR',{day:'numeric',month:'long',year:'numeric'}).format(selected)}</strong><small>{new Intl.DateTimeFormat('tr-TR',{weekday:'long'}).format(selected)}</small></span><span className="date-picker-edit">{open?'Kapat':'Değiştir'}</span></button>
  {open&&<section className="date-picker-calendar" id={`${id}-calendar`} aria-labelledby={`${id}-label`}><div className="calendar-heading"><button type="button" aria-label="Önceki ay" disabled={!!min&&month<=min.slice(0,7)} onClick={()=>move(-1)}>‹</button><strong aria-live="polite">{monthTitle}</strong><button type="button" aria-label="Sonraki ay" disabled={!!max&&month>=max.slice(0,7)} onClick={()=>move(1)}>›</button></div><div className="calendar-weekdays" aria-hidden="true">{['Pt','Sa','Ça','Pe','Cu','Ct','Pa'].map(day=><span key={day}>{day}</span>)}</div><div className="calendar-days">{Array.from({length:offset},(_,i)=><span key={`empty-${i}`}/>)}{Array.from({length:days},(_,i)=>{const key=`${month}-${String(i+1).padStart(2,'0')}`;return <button key={key} type="button" className={`${key===value?'selected ':''}${key===today?'is-today':''}`} aria-label={new Intl.DateTimeFormat('tr-TR',{dateStyle:'full'}).format(parse(key))} aria-pressed={key===value} disabled={(!!min&&key<min)||(!!max&&key>max)} onClick={()=>pick(key)}>{i+1}</button>})}</div><div className="calendar-foot"><span>Bir gün seçerek tamamla</span><button type="button" disabled={(!!min&&today<min)||(!!max&&today>max)} onClick={()=>pick(today)}>Bugün</button></div></section>}
 </div>
}
