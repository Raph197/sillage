import { Link } from 'react-router-dom'
import { DATE_MAJ, EDITEUR, HEBERGEUR } from './tiers.js'

// Information que l'équipe doit renseigner dans tiers.js : signalée en clair tant qu'elle manque.
const Valeur = ({ v, quoi }) => (v ? v : <span className="a-renseigner">À renseigner : {quoi}</span>)

export default function Mentions() {
  return (
    <div className="texte-long">
      <h1>Mentions légales</h1>
      <p>Dernière mise à jour : {DATE_MAJ}.</p>

      <h2>Éditeur du site</h2>
      <p>
        Sillage est un projet réalisé pendant la Nuit de l'Info 2026, concours étudiant, par
        {' '}<Valeur v={EDITEUR.equipe} quoi="nom de l'équipe et de l'établissement" />. Il n'a aucun but lucratif.
      </p>
      <p>Responsable de la publication : <Valeur v={EDITEUR.responsablePublication} quoi="nom d'un membre majeur de l'équipe" />.</p>
      <p>Contact : <Valeur v={EDITEUR.contact} quoi="adresse e-mail de l'équipe" />.</p>

      <h2>Hébergeur</h2>
      <p>
        {HEBERGEUR.nom}, {HEBERGEUR.pays}. Adresse : <Valeur v={HEBERGEUR.adresse} quoi="adresse postale de l'hébergeur, à relever sur son site" />.
        Téléphone : <Valeur v={HEBERGEUR.telephone} quoi="numéro de téléphone de l'hébergeur" />.
      </p>

      <h2>Données affichées</h2>
      <p>
        Les chiffres de l'espace Surfrider (sessions, heures d'exposition, anomalies) sont des <strong>données de
        démonstration fictives</strong>, créées pour le concours, mêlées aux sessions que vous enregistrez vous-même
        sur votre appareil. La bouée « Veilleuse de La Torche » est un objet imaginaire dont les mesures sont simulées.
      </p>
      <p>
        Les prévisions de houle viennent d'Open-Meteo. Sillage s'inspire du sujet « Surfeurs » de la Nuit de l'Info ;
        ce site n'est pas un site officiel de la Surfrider Foundation et n'est pas affilié à elle.
      </p>

      <h2>Propriété intellectuelle</h2>
      <p>
        Le code et les illustrations de Sillage ont été créés par l'équipe pour le concours. Les polices Big Shoulders
        Display et JetBrains Mono sont distribuées sous licence SIL Open Font License 1.1 et hébergées avec le site.
      </p>

      <h2>Cookies et traceurs</h2>
      <p>
        Sillage ne dépose aucun cookie et n'utilise aucun traceur, ni publicitaire ni de mesure d'audience : le
        compteur de pages vues ne lit ni n'écrit rien sur votre appareil. Il n'y a donc rien à accepter ni à refuser. Il garde vos sessions sur votre appareil
        (stockage local du navigateur), voir la <Link to="/confidentialite">politique de confidentialité</Link>.
      </p>

      <h2>Responsabilité</h2>
      <p>
        Les informations de houle et de turbidité sont indicatives et ne remplacent pas les consignes des autorités
        locales ni votre jugement avant d'aller à l'eau.
      </p>
    </div>
  )
}
