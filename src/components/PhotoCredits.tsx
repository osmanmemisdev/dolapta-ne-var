import { foodPhotoCredits } from '../foodPhotoCredits.generated'
import Icon from './Icon'
import { worldRecipePhotoCredits } from '../worldRecipePhotos.generated'
export default function PhotoCredits({ onClose }: { onClose: () => void }) {
  return <div className="modal-backdrop"><section className="modal-sheet" role="dialog" aria-modal="true" aria-labelledby="credits-title"><div className="modal-header"><h2 id="credits-title">Telif ve lisanslar</h2><button className="icon-button close-button" type="button" aria-label="Kapat" onClick={onClose}><Icon name="close" size={20} /></button></div><p>Fotoğraflar hak sahiplerine aittir. Yazar, kaynak ve kullanım koşulları aşağıdadır. Görseller boyutlandırılarak ve kadraja sığdırılarak sunulur.</p><ul className="photo-credits-list">{[...worldRecipePhotoCredits,...foodPhotoCredits].map((item, index) => <li key={index}><strong>{item.food}</strong><br />{item.author}<br /><a href={item.source} target="_blank" rel="noopener noreferrer">Kaynak görsel</a> · {item.licenseUrl ? <a href={item.licenseUrl} target="_blank" rel="noopener noreferrer">{item.license}</a> : item.license}</li>)}</ul></section></div>
}
