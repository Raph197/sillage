import { LienBouton } from '../design/composants.jsx'

export default function NotFound() {
  return (
    <>
      <h1>Page introuvable</h1>
      <p>L'adresse demandée n'existe pas, ou elle a changé.</p>
      <LienBouton to="/">Revenir à l'accueil</LienBouton>
    </>
  )
}
