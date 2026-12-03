import { LienBouton } from '../design/composants.jsx'
import { useT } from '../i18n/index.jsx'

export default function NotFound() {
  const t = useT()
  return (
    <>
      <h1>{t('nf.titre')}</h1>
      <p>{t('nf.texte')}</p>
      <LienBouton to="/">{t('nf.retour')}</LienBouton>
    </>
  )
}
