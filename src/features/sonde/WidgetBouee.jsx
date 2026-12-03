import { Link } from 'react-router-dom'
import { Pastille, Valeur } from '../../design/composants.jsx'
import { SONDE } from './simulation.js'
import { useSonde } from './useSonde.js'

const LIBELLE_ETAT = { normal: 'Normal', vigilance: 'Vigilance', alerte: 'Alerte' }

// Version réduite pour l'accueil.
export default function WidgetBouee() {
  const { valeur, etat } = useSonde()
  return (
    <section className="panneau" aria-labelledby="titre-widget-bouee">
      <h2 id="titre-widget-bouee">{SONDE.nom}</h2>
      <div className="sonde-lecture">
        <Valeur nombre={valeur.toFixed(1)} unite={SONDE.unite} />
        <Pastille bleue={etat === 'normal'}>{LIBELLE_ETAT[etat]}</Pastille>
      </div>
      <p><Link to="/sonde">Voir la courbe et tester le seuil</Link></p>
    </section>
  )
}
