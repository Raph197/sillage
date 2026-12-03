import { useEffect, useId, useState } from 'react'
import spots from '../../data/spots.json'
import { Alerte, Bouton, Chiffre, LienBouton, Pastille } from '../../design/composants.jsx'
import { formatLocal } from '../surfrider/format.js'
import { SONDE } from './simulation.js'
import { useSonde } from './useSonde.js'

const LIBELLE_ETAT = { normal: 'Normal', vigilance: 'Vigilance', alerte: 'Alerte' }
const L = 600
const H = 220

function Courbe({ releves, seuil, etat }) {
  const max = Math.max(seuil * 1.8, ...releves)
  const x = (k) => (k / (releves.length - 1)) * L
  const y = (v) => H - 10 - (v / max) * (H - 20)
  const points = releves.map((v, k) => `${x(k).toFixed(1)},${y(v).toFixed(1)}`).join(' ')
  return (
    <svg className="courbe" viewBox={`0 0 ${L} ${H}`} preserveAspectRatio="xMinYMid meet" role="img"
      aria-label={`Courbe des ${releves.length} derniers relevés. Dernière valeur ${releves.at(-1)} ${SONDE.unite}, seuil ${seuil}.`}>
      <rect className="courbe-zone" x="0" y="0" width={L} height={y(seuil)} />
      <line className="courbe-sol" x1="0" x2={L} y1={H - 10} y2={H - 10} />
      <line className="courbe-seuil" x1="0" x2={L} y1={y(seuil)} y2={y(seuil)} />
      <text className="courbe-texte" x="6" y={y(seuil) - 8}>seuil {seuil}</text>
      <polyline className={`courbe-trait ${etat === 'alerte' ? 'courbe-alerte' : ''}`} points={points} />
      <circle className={`courbe-point ${etat === 'alerte' ? 'alerte' : ''}`} cx={L} cy={y(releves.at(-1))} r="7" />
    </svg>
  )
}

export default function Sonde() {
  const s = useSonde()
  const idSeuil = useId()
  const [saisie, setSaisie] = useState(null) // texte en cours de frappe, null = afficher le seuil appliqué
  const spot = spots.find((x) => x.id === SONDE.spotId)

  // Le titre de base est lu au moment de l'alerte (après celui posé par App.jsx), puis restauré.
  useEffect(() => {
    if (s.etat !== 'alerte') return undefined
    const base = document.title
    document.title = `Alerte turbidité — ${base}`
    return () => { document.title = base }
  }, [s.etat])

  return (
    <>
      <h1>{SONDE.nom} <Pastille>Mesures simulées</Pastille></h1>
      <p>
        Cette bouée imaginaire mesure la turbidité de l'eau à {spot.nom}, {spot.ville}.
        Une eau trouble après de fortes pluies peut signaler des rejets : la bouée prévient avant que vous
        ne rentriez dans l'eau. Les mesures sont simulées.
      </p>

      <section className="panneau" aria-labelledby="titre-direct">
        <h2 id="titre-direct">En direct</h2>
        <div className="sonde-lecture">
          <Chiffre nombre={s.valeur.toFixed(1)} unite={SONDE.unite} ton={s.etat === 'alerte' ? 'signal' : 'donnee'} />
          <Pastille bleue={s.etat === 'normal'}>{LIBELLE_ETAT[s.etat]}</Pastille>
        </div>
        <Courbe releves={s.releves} seuil={s.seuil} etat={s.etat} />
        <p className="legende">Au-dessus de la ligne pointillée, la zone rosée est la zone d'alerte. Un relevé toutes les 2 secondes, soit 10 minutes de temps simulé.</p>

        <div role="status" aria-live="polite">
          {s.etat === 'alerte' && (
            <Alerte>
              Turbidité au-dessus du seuil : évitez de vous baigner ou de surfer près de cette zone, puis signalez ce que vous voyez.
            </Alerte>
          )}
          {s.etat === 'vigilance' && <p>Vigilance : la valeur approche du seuil.</p>}
        </div>

        <div className="choix-spot">
          <Bouton onClick={s.forcer}>Simuler un dépassement</Bouton>
          <Bouton secondaire onClick={() => s.setEnPause(!s.enPause)} aria-pressed={s.enPause}>
            {s.enPause ? 'Reprendre le direct' : 'Mettre en pause'}
          </Bouton>
          <label htmlFor={idSeuil}>
            Seuil d'alerte ({SONDE.unite})
            {/* Saisie libre, appliquée seulement quand la valeur est dans [5, 60] : taper « 30 » ne passe plus par 5. */}
            <input id={idSeuil} type="number" min="5" max="60" step="1" value={saisie ?? s.seuil}
              onChange={(e) => {
                setSaisie(e.target.value)
                const n = Number(e.target.value)
                if (e.target.value !== '' && n >= 5 && n <= 60) s.setSeuil(n)
              }}
              onBlur={() => setSaisie(null)} />
          </label>
        </div>
        {s.etat === 'alerte' && (
          <p><LienBouton to="/session">Signaler pendant ma session</LienBouton></p>
        )}
      </section>

      <section className="panneau" aria-labelledby="titre-fiche">
        <h2 id="titre-fiche">Fiche d'identité</h2>
        <dl className="valeurs">
          <div><dt>Objet</dt><dd>Bouée connectée « {SONDE.nom} »</dd></div>
          <div><dt>Mesure</dt><dd>{SONDE.mesure} en {SONDE.unite}, un relevé toutes les {SONDE.minutesParReleve} minutes</dd></div>
          <div><dt>Installation</dt><dd>Ancrée au large du spot de {spot.nom}, {spot.ville} (Finistère), là où les surfeurs se mettent à l'eau</dd></div>
          <div><dt>Pourquoi</dt><dd>Une analyse en laboratoire prend plusieurs jours ; la bouée signale tout de suite une eau qui se trouble</dd></div>
          <div><dt>Réaction</dt><dd>Vigilance dès 80 % du seuil, alerte au seuil ({s.seuil} {SONDE.unite}) : message, courbe et chiffre en corail, titre d'onglet, journal</dd></div>
        </dl>
      </section>

      <section aria-labelledby="titre-journal">
        <h2 id="titre-journal">Journal des alertes</h2>
        {s.journal.length === 0 ? (
          <p>Aucune alerte depuis l'ouverture de la page. Utilisez « Simuler un dépassement » pour en provoquer une.</p>
        ) : (
          <ol className="journal">
            {s.journal.map((j) => (
              <li key={j.i}>{formatLocal(j.heure)} (heure simulée) : {j.valeur.toFixed(1)} {SONDE.unite}</li>
            ))}
          </ol>
        )}
      </section>

      <details>
        <summary>Comment les mesures sont simulées</summary>
        <p>
          Chaque relevé additionne un niveau de base, le cycle de la marée (environ 12 h 25), le cycle du jour,
          une dérive lente et un petit bruit de mesure. Tous les deux jours environ, une averse fait monter
          la turbidité, qui redescend ensuite progressivement. La simulation est déterministe : à paramètres égaux, la même courbe.
          « Simuler un dépassement » ajoute un pic qui franchit le seuil immédiatement, quel que soit le seuil choisi.
        </p>
      </details>
    </>
  )
}
