import { Link } from 'react-router-dom'
import { Chiffre, Pastille } from '../../design/composants.jsx'
import { SONDE } from './simulation.js'
import { useSonde } from './useSonde.js'

const LIBELLE_ETAT = { normal: 'Eau claire', vigilance: 'Vigilance', alerte: 'Alerte' }

// Version réduite pour l'accueil.
export default function WidgetBouee() {
  const { valeur, etat, seuil } = useSonde()
  return (
    <section className="panneau" aria-labelledby="titre-widget-bouee">
      <h2 id="titre-widget-bouee">{SONDE.nom}</h2>
      <p className="legende">Bouée imaginaire, mesures simulées : la turbidité de l'eau, en direct.</p>
      <div className="sonde-lecture">
        <Chiffre nombre={valeur.toFixed(1)} unite={SONDE.unite} ton={etat === 'alerte' ? 'signal' : 'donnee'} />
        <Pastille bleue={etat === 'normal'}>{LIBELLE_ETAT[etat]}</Pastille>
      </div>
      <p className="legende">Alerte à partir de {seuil} {SONDE.unite}.</p>
      <p><Link to="/sonde">Voir la courbe et tester le seuil</Link></p>
    </section>
  )
}
