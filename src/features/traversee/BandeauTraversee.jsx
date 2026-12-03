import { Link, useLocation } from 'react-router-dom'
import { useT } from '../../i18n/index.jsx'
import { Bouton } from '../../design/composants.jsx'
import { useTraversee } from './contexte.jsx'
import { DUREE, PHASES } from './evenements.js'

const formatTemps = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const ICONE_RESEAU = { bon: '📶', faible: '📶', coupe: '🚫' }

// Pastille d'état du réseau : texte + icône + couleur, jamais la couleur seule.
export function PastilleReseau() {
  const t = useT()
  const { reseau, simule } = useTraversee()
  return (
    <span className={`reseau reseau-${reseau}`}>
      <span aria-hidden="true">{ICONE_RESEAU[reseau]} </span>
      {t(`reseau.${reseau}`)}{simule && ` ${t('reseau.simule')}`}
    </span>
  )
}

// Monté une fois dans App.jsx : visible sur toutes les pages.
export default function BandeauTraversee() {
  const t = useT()
  const { pathname } = useLocation()
  const { actif, secondes, etat, reseau, lancer, arreter } = useTraversee()
  const pret = 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller)
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches
  const { emoji } = PHASES.find((p) => p.phase === etat.phase) ?? {}
  const part = Math.min(1, secondes / DUREE)
  const arrive = etat.phase === 'arrivee'

  return (
    <section className={`bandeau-traversee ${actif ? 'bandeau-actif' : ''}`} aria-label={t('bandeau.aria')}>
      <div className="bandeau-ligne">
        {actif && <span className="bandeau-emoji" aria-hidden="true">{emoji}</span>}
        {/* Une seule zone annoncée, toujours montée : chaque changement d'état est lu par les lecteurs d'écran. */}
        <div role="status" aria-live="polite" className="bandeau-message">
          {actif ? (
            <p><strong>{t(`phase.${etat.phase}`)}</strong>{etat.phase === 'remous' && calme ? ` ${t('bandeau.calme')}` : ''}</p>
          ) : (
            <p>{reseau === 'bon' ? t('bandeau.invite') : <strong>{t(`bandeau.vrai.${reseau}`)}</strong>}</p>
          )}
        </div>
        {actif && etat.phase === 'pause' && pathname !== '/traversee' && <Link to="/traversee#activite">{t('bandeau.jouer')}</Link>}
        {actif
          ? <Bouton secondaire onClick={arreter}>{arrive ? t('bandeau.terminer') : t('bandeau.arreter')}</Bouton>
          : <Bouton onClick={lancer}>{t('bandeau.lancer')}</Bouton>}
        {!actif && reseau !== 'bon' && <PastilleReseau />}
        {!actif && import.meta.env.PROD && reseau === 'bon' && <span className="legende">{pret ? t('bandeau.pret') : t('bandeau.pasPret')}</span>}
      </div>
      {actif && (
        <div className="bandeau-ligne bandeau-trajet">
          <span className="legende trajet-borne">{t('bandeau.depart')}</span>
          <span className="trajet" aria-hidden="true">
            <span className="trajet-fait" style={{ '--part': part }} />
            <span className="trajet-navette" style={{ '--part': part }}>🚆</span>
          </span>
          <span className="legende trajet-borne">{t('bandeau.arrivee')}</span>
          <span className="legende">{arrive ? t('bandeau.arrive') : t('bandeau.reste', { temps: formatTemps(DUREE - secondes) })}</span>
          <PastilleReseau />
        </div>
      )}
    </section>
  )
}
