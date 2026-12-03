import { useEffect, useState } from 'react'
import { useT } from '../../i18n/index.jsx'
import { Bouton } from '../../design/composants.jsx'
import { useTraversee } from './contexte.jsx'

const formatTemps = (s) => `${String(Math.floor(s / 60)).padStart(2, '0')}:${String(s % 60).padStart(2, '0')}`

function useEnLigne() {
  const [enLigne, setEnLigne] = useState(navigator.onLine)
  useEffect(() => {
    const maj = () => setEnLigne(navigator.onLine)
    addEventListener('online', maj)
    addEventListener('offline', maj)
    return () => {
      removeEventListener('online', maj)
      removeEventListener('offline', maj)
    }
  }, [])
  return enLigne
}

// Monté une fois dans App.jsx : visible sur toutes les pages.
export default function BandeauTraversee() {
  const t = useT()
  const { actif, secondes, etat, lancer, arreter } = useTraversee()
  const enLigne = useEnLigne()
  const pret = 'serviceWorker' in navigator && Boolean(navigator.serviceWorker.controller)
  const calme = matchMedia('(prefers-reduced-motion: reduce)').matches

  return (
    <section className="bandeau-traversee" aria-label={t('bandeau.aria')}>
      <div className="bandeau-ligne">
        {actif ? (
          <>
            <span className="valeur" aria-hidden="true">{formatTemps(secondes)}</span>
            <Bouton secondaire onClick={arreter}>{t('bandeau.arreter')}</Bouton>
          </>
        ) : (
          <>
            <span>{t('bandeau.invite')}</span>
            <Bouton onClick={lancer}>{t('bandeau.lancer')}</Bouton>
          </>
        )}
        {import.meta.env.PROD && !actif && enLigne && <span className="legende">{pret ? t('bandeau.pret') : t('bandeau.pasPret')}</span>}
      </div>
      <div role="status" aria-live="polite">
        {actif && <p><strong>{t(`phase.${etat.phase}`)}</strong>{etat.phase === 'remous' && calme ? ` ${t('bandeau.calme')}` : ''}</p>}
        {!enLigne && <p>{t('bandeau.hors')}</p>}
      </div>
    </section>
  )
}
