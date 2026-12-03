import { useState } from 'react'
import { useLangue, useT } from '../../i18n/index.jsx'
import { Alerte, Bouton } from '../../design/composants.jsx'
import { QUESTIONS, noter } from './questions.js'

// Activité hors connexion : tout est dans le code, aucun appel réseau.
export default function Quiz() {
  const t = useT()
  const langue = useLangue()
  const [n, setN] = useState(0)
  const [choix, setChoix] = useState(null)
  const [valide, setValide] = useState(false)
  const [reponses, setReponses] = useState([])

  const fini = n >= QUESTIONS.length
  if (fini) {
    return (
      <section className="panneau" aria-labelledby="titre-quiz">
        <h2 id="titre-quiz">{t('quiz.resultat')}</h2>
        <p>{t('quiz.score')} : <span className="valeur">{noter(reponses)}/{QUESTIONS.length}</span></p>
        <Bouton onClick={() => { setN(0); setChoix(null); setValide(false); setReponses([]) }}>{t('quiz.rejouer')}</Bouton>
      </section>
    )
  }

  const question = QUESTIONS[n]
  const { q, options } = question[langue] ?? question.fr
  const juste = choix === question.bonne

  function valider(e) {
    e.preventDefault()
    if (choix === null) return
    setValide(true)
    setReponses([...reponses, choix])
  }

  return (
    <section className="panneau" aria-labelledby="titre-quiz">
      <h2 id="titre-quiz">{t('quiz.titre')}</h2>
      <p className="legende">{t('quiz.question')} {n + 1} {t('quiz.sur')} {QUESTIONS.length}</p>
      <form onSubmit={valider}>
        <fieldset disabled={valide}>
          <legend>{q}</legend>
          {options.map((o, k) => (
            <label key={k} className="choix">
              <input type="radio" name="quiz" checked={choix === k} onChange={() => setChoix(k)} /> {o}
            </label>
          ))}
        </fieldset>
        {!valide && <Bouton type="submit" disabled={choix === null}>{t('quiz.valider')}</Bouton>}
        {!valide && choix === null && <p className="legende">{t('quiz.choisir')}</p>}
      </form>
      <div role="status" aria-live="polite">
        {valide && (
          <>
            <Alerte>{juste ? t('quiz.bon') : `${t('quiz.mauvais')} ${options[question.bonne]}`}</Alerte>
            <Bouton onClick={() => { setN(n + 1); setChoix(null); setValide(false) }}>{t('quiz.suivante')}</Bouton>
          </>
        )}
      </div>
    </section>
  )
}
