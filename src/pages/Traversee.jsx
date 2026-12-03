import { useT } from '../i18n/index.jsx'
import { Bouton } from '../design/composants.jsx'
import { useTraversee } from '../features/traversee/contexte.jsx'
import Quiz from '../features/traversee/Quiz.jsx'

export default function Traversee() {
  const t = useT()
  const { actif, lancer, arreter } = useTraversee()
  return (
    <>
      <h1>{t('trav.titre')}</h1>
      <p>{t('trav.intro')}</p>
      <p>
        <Bouton onClick={actif ? arreter : lancer}>{actif ? t('bandeau.arreter') : t('bandeau.lancer')}</Bouton>
      </p>
      <Quiz />
    </>
  )
}
