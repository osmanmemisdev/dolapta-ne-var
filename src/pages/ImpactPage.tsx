import type { NavTarget } from '../types'
import ImpactCard from '../components/ImpactCard'
import TipCard from '../components/TipCard'
import Icon from '../components/Icon'

type ImpactPageProps = { savedCount: number; foodsCount: number; onNavigate: (target: NavTarget) => void }

export default function ImpactPage({ savedCount, foodsCount, onNavigate }: ImpactPageProps) {
  return <section className="impact-page reveal">
    <div className="impact-page-grid">
      <ImpactCard savedCount={savedCount} />
      <article className="impact-story-card reveal">
        <div className="impact-story-icon"><Icon name="sparkle" size={19} /></div>
        <p className="eyebrow">KÜÇÜK ADIMLAR</p><h2>Her ürünün bir değeri var.</h2>
        <p>Dolabındaki yiyecekleri zamanında değerlendirerek hem bütçene hem de gezegene iyi bakıyorsun.</p>
        <div className="impact-story-stat"><strong>{savedCount}</strong><span>ürünü bugüne kadar değerlendirdin</span></div>
      </article>
    </div>
    <div className="impact-lower-grid">
      <article className="impact-action-card reveal"><span className="impact-action-art" aria-hidden="true"><Icon name="leaf" size={24} /></span><div><p className="eyebrow">SIRADAKİ KÜÇÜK ADIM</p><h2>{foodsCount ? `${foodsCount} ürününü gözden geçir.` : 'Dolabına ilk ürünü ekle.'}</h2><p>Tarihi yaklaşanlardan başlayıp bu haftaki hedefini tamamla.</p><button type="button" className="text-button" onClick={() => onNavigate('pantry')}>Dolabıma git <Icon name="arrow" size={15} /></button></div></article>
      <TipCard />
    </div>
  </section>
}
