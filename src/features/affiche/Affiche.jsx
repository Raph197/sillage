import { HAUTEUR, LARGEUR } from './affiche.js'

// Lignes de houle fixes : le décor de l'affiche, identique pour tous.
const HOULE = [0, 1, 2, 3].map((k) => {
  const y = HAUTEUR - 150 + k * 22
  return `M20 ${y} Q${LARGEUR / 4} ${y - 8} ${LARGEUR / 2} ${y} T${LARGEUR - 20} ${y}`
})

// Affiche en SVG : deux encres en surimpression. `affiche` vient de genererAffiche.
export default function Affiche({ affiche }) {
  const { traits, heures, sessions, saison, spots = [] } = affiche
  const mot = sessions > 1 ? 'sessions' : 'session'
  const lieux = spots.length > 3 ? `${spots.slice(0, 3).join(' · ')} · …` : spots.join(' · ')
  return (
    <svg
      className="affiche"
      viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
      role="img"
      aria-label={`Affiche de la saison${saison ? ` ${saison}` : ''} : ${sessions} ${mot}, ${heures} h dans l'eau${lieux ? `, à ${lieux}` : ''}.`}
    >
      <circle className="affiche-soleil" cx={LARGEUR - 95} cy="130" r="62" />
      {HOULE.map((d) => <path key={d} d={d} className="encre-bleue affiche-houle" strokeWidth="2" />)}
      {traits.map((t) => (
        <path key={t.id} d={t.d} className={`encre-${t.encre}`} strokeWidth={t.epaisseur} />
      ))}
      <text x="30" y="52" fontFamily="var(--police-titre)" fontWeight="800" fontSize="44" fill="var(--encre)">
        SILLAGE
      </text>
      {saison && (
        <text x="30" y="78" fontFamily="var(--police-chiffres)" fontWeight="700" fontSize="15" fill="var(--encre)">
          {saison.toUpperCase()}
        </text>
      )}
      {lieux && (
        <text x="30" y={HAUTEUR - 46} fontFamily="var(--police-corps)" fontWeight="600" fontSize="13" fill="var(--encre)">
          {lieux}
        </text>
      )}
      <text x="30" y={HAUTEUR - 20} fontFamily="var(--police-chiffres)" fontWeight="700" fontSize="18" fill="var(--encre)">
        {heures} h · {sessions} {mot}
      </text>
    </svg>
  )
}
