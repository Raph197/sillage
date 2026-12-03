import { useEffect, useState } from 'react'
import { Pastille, Valeur } from '../../design/composants.jsx'
import { useT } from '../../i18n/index.jsx'
import { useTraversee } from '../traversee/contexte.jsx'
import { formatLocal } from '../surfrider/format.js'
import { fetchConditions } from './conditions.js'

// Conditions de mer d'un spot (P3). Placé sur l'accueil par P2.
export default function Conditions({ spotId }) {
  const t = useT()
  // Le réseau change (traversée, vraie coupure) : on redemande, pour repasser en direct dès qu'il revient.
  const { reseau } = useTraversee()
  const [c, setC] = useState(undefined) // undefined = chargement, null = indisponible

  useEffect(() => {
    let annule = false
    fetchConditions(spotId).then((r) => !annule && setC(r))
    return () => {
      annule = true
    }
  }, [spotId, reseau])

  if (c === undefined) return <p role="status">{t('cond.chargement')}</p>
  if (c === null) return <p role="status">{t('cond.indispo')}</p>
  return (
    <section aria-label={t('cond.aria')}>
      {c.repli && <p><Pastille>{t('cond.pastille')}</Pastille></p>}
      <dl className="valeurs">
        <div><dt>{t('cond.houle')}</dt><dd><Valeur nombre={c.wave_height} unite="m" /></dd></div>
        <div><dt>{t('cond.periode')}</dt><dd><Valeur nombre={c.wave_period} unite="s" /></dd></div>
        <div><dt>{t('cond.direction')}</dt><dd><Valeur nombre={c.wave_direction} unite="°" /></dd></div>
        <div><dt>{t('cond.niveau')}</dt><dd><Valeur nombre={c.sea_level_height_msl} unite="m" /></dd></div>
      </dl>
      {/* Open-Meteo renvoie l'heure en UTC sans suffixe : on l'ajoute avant de convertir. */}
      <p className="legende">
        {t('cond.niveauAide')}{' '}
        {c.repli ? t('cond.repli') : t('cond.source')}
        {c.time && t('cond.releve', { date: formatLocal(`${c.time}Z`) })}
      </p>
    </section>
  )
}
