import Icon from './Icon'

type ImpactCardProps = { savedCount: number; onOpen?: () => void }

export default function ImpactCard({ savedCount, onOpen }: ImpactCardProps) {
  return <section className="impact-card reveal" aria-label="Bu ayki etkin">
    <div className="impact-heading"><span className="impact-icon"><Icon name="leaf" size={17} /></span><span>ETKİN</span><span className="impact-period">Bu ay</span></div>
    <div className="impact-main"><strong>{savedCount * 3}</strong><span>öğünlük değer<br />çöpe gitmedi</span></div>
    <div className="impact-track"><i style={{ width: `${Math.min(88, 25 + savedCount * 3)}%` }} /></div>
    <div className="impact-caption"><span>Aylık hedef</span><strong>30 öğün</strong></div>
    {onOpen && <button type="button" className="impact-open-link" onClick={onOpen}>Tüm etkini gör <Icon name="arrow" size={14} /></button>}
    <div className="impact-flower" aria-hidden="true">✿</div>
  </section>
}
