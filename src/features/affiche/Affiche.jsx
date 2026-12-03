import { HAUTEUR, LARGEUR } from './affiche.js'

// Affiche en SVG : deux encres en surimpression. `affiche` vient de genererAffiche.
export default function Affiche({ affiche }) {
  const { traits, heures, sessions } = affiche
  const mot = sessions > 1 ? 'sessions' : 'session'
  return (
    <svg
      className="affiche"
      viewBox={`0 0 ${LARGEUR} ${HAUTEUR}`}
      role="img"
      aria-label={`Affiche de la saison : ${sessions} ${mot}, ${heures} h dans l'eau.`}
    >
      {traits.map((t) => (
        <path key={t.id} d={t.d} className={`encre-${t.encre}`} strokeWidth={t.epaisseur} />
      ))}
      <text x="30" y="40" fontFamily="var(--police-titre)" fontWeight="800" fontSize="34" fill="var(--encre)">
        SILLAGE
      </text>
      <text x="30" y={HAUTEUR - 20} fontFamily="var(--police-chiffres)" fontWeight="700" fontSize="18" fill="var(--encre)">
        {heures} h · {sessions} {mot}
      </text>
    </svg>
  )
}
