import { Link } from 'react-router-dom'
import { Chiffre, Pastille } from '../../design/composants.jsx'
import { SONDE } from './simulation.js'
import { useSonde } from './useSonde.js'
import { useT } from '../../i18n/index.jsx'

// Version réduite pour l'accueil.
export default function WidgetBouee() {
  const t = useT()
  const { valeur, etat, seuil } = useSonde()
  return (
    <section className="panneau" aria-labelledby="titre-widget-bouee">
      <h2 id="titre-widget-bouee">{SONDE.nom}</h2>
      <p className="legende">{t('bouee.legende')}</p>
      <div className="sonde-lecture">
        <Chiffre nombre={valeur.toFixed(1)} unite={SONDE.unite} ton={etat === 'alerte' ? 'signal' : 'donnee'} />
        <Pastille bleue={etat === 'normal'}>{t(`bouee.etat.${etat}`)}</Pastille>
      </div>
      <p className="legende">{t('bouee.seuil', { seuil, unite: SONDE.unite })}</p>
      <p><Link to="/sonde">{t('bouee.lien')}</Link></p>
    </section>
  )
}
