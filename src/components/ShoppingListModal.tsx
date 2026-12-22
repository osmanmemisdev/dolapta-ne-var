import type { ShoppingListItem } from '../types'
import Icon from './Icon'

type ShoppingListModalProps = {
  items: ShoppingListItem[]
  onToggle: (id: string) => void
  onRemove: (id: string) => void
  onClose: () => void
}

export default function ShoppingListModal({ items, onToggle, onRemove, onClose }: ShoppingListModalProps) {
  const remaining = items.filter((item) => !item.checked).length
  return <div className="modal-backdrop shopping-backdrop" role="presentation" onMouseDown={(event) => { if (event.target === event.currentTarget) onClose() }}>
    <section className="modal-sheet shopping-modal" role="dialog" aria-modal="true" aria-labelledby="shopping-title">
      <div className="modal-grabber" />
      <div className="modal-header"><div><p className="eyebrow">ALIŞVERİŞE HAZIR</p><h2 id="shopping-title">Alışveriş listem</h2></div><button type="button" className="icon-button close-button" aria-label="Kapat" onClick={onClose}><Icon name="close" size={20} /></button></div>
      <p className="shopping-summary">{remaining ? `${remaining} ürün kaldı` : items.length ? 'Hepsi tamamlandı, harika!' : 'Tariflerden eksik malzemeleri buraya ekleyebilirsin.'}</p>
      {items.length ? <ul className="shopping-items">{items.map((item) => <li className={item.checked ? 'checked' : ''} key={item.id}><button className="shopping-check" type="button" aria-label={`${item.name} ${item.checked ? 'alınmadı olarak işaretle' : 'alındı olarak işaretle'}`} aria-pressed={item.checked} onClick={() => onToggle(item.id)}>{item.checked && <Icon name="check" size={15} />}</button><span className="shopping-item-copy"><strong>{item.name}</strong><small>{item.amount}</small></span><button className="shopping-remove" type="button" aria-label={`${item.name} listeden sil`} onClick={() => onRemove(item.id)}><Icon name="close" size={16} /></button></li>)}</ul> : <div className="shopping-empty"><span><Icon name="basket" size={21} /></span><p>Tarif detayındaki “Eksikleri listeye ekle” düğmesiyle başlayabilirsin.</p></div>}
      <button className="primary-button submit-button" type="button" onClick={onClose}>Listeyi kapat</button>
    </section>
  </div>
}
