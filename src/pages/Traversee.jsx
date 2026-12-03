import { useEffect } from 'react'
import { Link, useLocation } from 'react-router-dom'
import { useT } from '../i18n/index.jsx'
import { Bouton } from '../design/composants.jsx'
import { useTraversee } from '../features/traversee/contexte.jsx'
import { PastilleReseau } from '../features/traversee/BandeauTraversee.jsx'
import { PHASES } from '../features/traversee/evenements.js'
import Quiz from '../features/traversee/Quiz.jsx'

const temps = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`
const HORS_LIGNE = ['session', 'debrief', 'affiche', 'conditions', 'sonde', 'quiz']
const LIENS = { session: '/session', debrief: '/debrief', affiche: '/affiche', sonde: '/sonde' }

export default function Traversee() {
  const t = useT()
  const { hash } = useLocation()
  const { actif, etat, lancer, arreter, allerA } = useTraversee()

  // Lien « Jouer au quiz » du bandeau : on amène l'activité à l'écran et le focus dessus.
  useEffect(() => {
    if (hash !== '#activite') return
    const cible = document.getElementById('activite')
    cible?.scrollIntoView({ block: 'start' })
    cible?.focus({ preventScroll: true })
  }, [hash])

  return (
    <>
      <h1>{t('trav.titre')}</h1>
      <p className="chapo">{t('trav.intro')}</p>
      <p className="actions">
        <Bouton onClick={actif ? arreter : lancer}>{actif ? t('bandeau.arreter') : t('bandeau.lancer')}</Bouton>
        <PastilleReseau />
      </p>

      <h2 id="titre-frise">{t('frise.titre')}</h2>
      <p className="legende">{t('frise.aide')}</p>
      <ol className="frise" aria-labelledby="titre-frise">
        {PHASES.map((p) => {
          const courant = actif && etat.phase === p.phase
          return (
            <li key={p.phase} className={courant ? 'frise-courant' : ''} aria-current={courant ? 'step' : undefined}>
              <span className="frise-emoji" aria-hidden="true">{p.emoji}</span>
              <div>
                <h3>
                  <span className="frise-temps">{temps(p.debut)}</span> {t(`frise.${p.phase}.titre`)}
                  {courant && <span className="pastille">{t('frise.enCours')}</span>}
                </h3>
                <p>{t(`frise.${p.phase}.effet`)}</p>
              </div>
              <Bouton secondaire onClick={() => allerA(p.phase)} aria-label={t('frise.allerA', { etape: t(`frise.${p.phase}.titre`) })}>
                {t('frise.aller')}
              </Bouton>
            </li>
          )
        })}
      </ol>

      <h2>{t('hl.titre')}</h2>
      <ul className="hors-ligne">
        {HORS_LIGNE.map((k) => (
          <li key={k}>
            <span aria-hidden="true">✓ </span>
            {LIENS[k] ? <Link to={LIENS[k]}>{t(`hl.${k}.titre`)}</Link> : <strong>{t(`hl.${k}.titre`)}</strong>}
            {' — '}{t(`hl.${k}.texte`)}
          </li>
        ))}
        <li className="hors-ligne-non">
          <span aria-hidden="true">✗ </span><strong>{t('hl.non.titre')}</strong>{' — '}{t('hl.non.texte')}
        </li>
      </ul>

      <Quiz />
    </>
  )
}
