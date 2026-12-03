import { useLocation } from 'react-router-dom'
import { dureeMinutes } from '../contracts/session.js'
import { loadSessions } from '../store/sessions.js'
import { formatLocal } from '../features/surfrider/format.js'
import { Chiffres, LienBouton, Pastille } from '../design/composants.jsx'
import { useT } from '../i18n/index.jsx'

export default function Debrief() {
  const t = useT()
  const { state } = useLocation()
  const toutes = loadSessions()
  const s = toutes.find((x) => x.id === state?.id) ?? toutes.at(-1)

  if (!s) {
    return (
      <>
        <h1>{t('debrief.aucune.titre')}</h1>
        <p>{t('debrief.aucune.texte')}</p>
        <LienBouton to="/session">{t('session.nouvelle')}</LienBouton>
      </>
    )
  }

  const pastilles = (cles, prefixe, signal) =>
    cles.length
      ? <p className="liste-nue">{cles.map((c) => <Pastille key={c} neutre={!signal}>{t(`${prefixe}.${c}`)}</Pastille>)}</p>
      : <p className="legende">{t('debrief.rien')}</p>
  return (
    <>
      <h1>{t('debrief.titre')}</h1>
      <p className="chapo">{t('debrief.chapo', { spot: s.spot, ville: s.ville, date: formatLocal(s.debut) })}</p>
      <Chiffres items={[
        { libelle: t('debrief.minutes'), nombre: dureeMinutes(s), ton: 'donnee' },
        { libelle: t('debrief.pratiquants'), nombre: s.frequentation.pratiquants },
        { libelle: t('debrief.baigneurs'), nombre: s.frequentation.baigneurs },
      ]} />
      <h2>{t('debrief.vu')}</h2>
      {pastilles(s.observations, 'obs', true)}
      <h2>{t('debrief.produits')}</h2>
      {pastilles(s.produits, 'prod', false)}
      <p className="actions">
        <LienBouton to="/affiche">{t('debrief.affiche')}</LienBouton>
        <LienBouton secondaire to="/session">{t('session.nouvelle')}</LienBouton>
      </p>
    </>
  )
}
