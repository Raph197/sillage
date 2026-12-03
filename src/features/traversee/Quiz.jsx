import { useEffect, useRef, useState } from 'react'
import { useLangue, useT } from '../../i18n/index.jsx'
import { Bouton } from '../../design/composants.jsx'
import { EQUIPES, QUESTIONS, equipeDe, noter } from './questions.js'

const EMOJI = { mouettes: '🐦', phoques: '🦭' }

// Activité « Pause en famille » : tout est dans le code, aucun appel réseau.
// Seul, ou en deux équipes qui répondent à tour de rôle (parents contre enfants, par exemple).
export default function Quiz() {
  const t = useT()
  const langue = useLangue()
  const [nbEquipes, setNbEquipes] = useState(1)
  const [n, setN] = useState(0)
  const [choix, setChoix] = useState(null)
  const [valide, setValide] = useState(false)
  const [reponses, setReponses] = useState([])
  // Le focus suit la partie au clavier ; jamais déplacé au premier affichage de la page.
  const aFocaliser = useRef(null)
  const refSuivante = useRef(null)
  const refPremier = useRef(null)
  const refResultat = useRef(null)

  useEffect(() => {
    const cible = { suivante: refSuivante, premier: refPremier, resultat: refResultat }[aFocaliser.current]
    cible?.current?.focus()
    aFocaliser.current = null
  })

  const fini = n >= QUESTIONS.length
  const commence = reponses.length > 0
  const nomEquipe = (k) => `${t(`quiz.equipe.${EQUIPES[k]}`)} ${EMOJI[EQUIPES[k]]}`

  function rejouer() {
    setN(0); setChoix(null); setValide(false); setReponses([])
    aFocaliser.current = 'premier'
  }

  let contenu
  if (fini) {
    const scores = noter(reponses, nbEquipes)
    let verdict
    if (nbEquipes === 1) verdict = scores[0] >= QUESTIONS.length * 0.8 ? t('quiz.fin.top') : t('quiz.fin.bien')
    else if (scores[0] === scores[1]) verdict = t('quiz.fin.egalite')
    else verdict = t('quiz.fin.gagne', { equipe: nomEquipe(scores[0] > scores[1] ? 0 : 1) })
    contenu = (
      <>
        <h3 ref={refResultat} tabIndex={-1}>{t('quiz.resultat')}</h3>
        <ul className="liste-nue quiz-scores">
          {scores.map((s, k) => (
            <li key={k}>
              {nbEquipes > 1 ? nomEquipe(k) : t('quiz.score')} : <span className="valeur">{s}/{nbEquipes > 1 ? Math.ceil((QUESTIONS.length - k) / nbEquipes) : QUESTIONS.length}</span>
            </li>
          ))}
        </ul>
        <p><strong>{verdict}</strong></p>
        <Bouton onClick={rejouer}>{t('quiz.rejouer')}</Bouton>
      </>
    )
  } else {
    const question = QUESTIONS[n]
    const { q, options, info } = question[langue] ?? question.fr
    const juste = choix === question.bonne

    const valider = (e) => {
      e.preventDefault()
      if (choix === null) return
      setValide(true)
      setReponses([...reponses, choix])
      aFocaliser.current = 'suivante'
    }
    const suivante = () => {
      setN(n + 1); setChoix(null); setValide(false)
      aFocaliser.current = n + 1 >= QUESTIONS.length ? 'resultat' : 'premier'
    }

    contenu = (
      <>
        {!commence && (
          <fieldset className="pastilles quiz-mode">
            <legend>{t('quiz.mode')}</legend>
            {[1, 2].map((k) => (
              <label key={k}>
                <input type="radio" name="quiz-mode" checked={nbEquipes === k} onChange={() => setNbEquipes(k)} /> {t(`quiz.mode.${k}`)}
              </label>
            ))}
          </fieldset>
        )}
        <p className="legende">
          {t('quiz.progression', { n: n + 1, total: QUESTIONS.length })}
          {nbEquipes > 1 && <> · <strong className="quiz-tour">{t('quiz.tour', { equipe: nomEquipe(equipeDe(n, nbEquipes)) })}</strong></>}
        </p>
        <form onSubmit={valider}>
          <fieldset disabled={valide} className="quiz-question">
            <legend>{q}</legend>
            {options.map((o, k) => (
              <label key={k} className={`choix ${valide && k === question.bonne ? 'choix-bon' : ''} ${valide && k === choix && !juste ? 'choix-faux' : ''}`}>
                <input ref={k === 0 ? refPremier : undefined} type="radio" name="quiz" checked={choix === k} onChange={() => setChoix(k)} /> {o}
                {valide && k === question.bonne && <span className="sr-only"> ({t('quiz.bonneReponse')})</span>}
              </label>
            ))}
          </fieldset>
          {!valide && <Bouton type="submit" disabled={choix === null}>{t('quiz.valider')}</Bouton>}
          {!valide && choix === null && <p className="legende">{t('quiz.choisir')}</p>}
        </form>
        {/* Zone annoncée toujours présente : le verdict est lu dès qu'il apparaît. */}
        <div role="status" aria-live="polite">
          {valide && (
            <div className={`${juste ? 'retour' : 'alerte'} apparait`}>
              <p><strong>{juste ? t('quiz.bon') : t('quiz.mauvais', { reponse: options[question.bonne] })}</strong></p>
              <p>{t('quiz.savais')} {info}</p>
            </div>
          )}
        </div>
        {valide && <Bouton ref={refSuivante} onClick={suivante}>{n + 1 >= QUESTIONS.length ? t('quiz.voirScore') : t('quiz.suivante')}</Bouton>}
      </>
    )
  }

  return (
    <section className="panneau quiz" id="activite" tabIndex={-1} aria-labelledby="titre-quiz">
      <h2 id="titre-quiz"><span aria-hidden="true">🎲 </span>{t('quiz.titre')}</h2>
      <p>{t('quiz.intro')}</p>
      {contenu}
    </section>
  )
}
