import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Alerte, Bouton } from '../../design/composants.jsx'
import { effacerDonnees, exporterDonnees } from './donnees.js'
import { DATE_MAJ, EDITEUR, TIERS } from './tiers.js'

// Ce texte décrit ce que le site fait réellement. Si le code change, il change aussi (tests/legal.test.js).
export default function Confidentialite() {
  const [confirme, setConfirme] = useState(false)
  const [message, setMessage] = useState('')

  function telecharger() {
    const url = URL.createObjectURL(new Blob([JSON.stringify(exporterDonnees(), null, 2)], { type: 'application/json' }))
    Object.assign(document.createElement('a'), { href: url, download: 'mes-donnees-sillage.json' }).click()
    setTimeout(() => URL.revokeObjectURL(url), 10000) // révoquer tout de suite peut annuler le téléchargement
  }

  function effacer() {
    const n = effacerDonnees()
    setConfirme(false)
    setMessage(n ? `${n} élément(s) effacé(s) de cet appareil.` : 'Aucune donnée Sillage sur cet appareil.')
  }

  return (
    <div className="texte-long">
      <h1>Politique de confidentialité</h1>
      <p>Dernière mise à jour : {DATE_MAJ}.</p>

      <h2>En bref</h2>
      <p>
        Pas de compte, pas de cookie, pas de publicité, pas de police chargée depuis un service externe. Vos sessions
        restent sur votre appareil. Le seul envoi vers nos serveurs est un compteur de pages vues anonyme.
      </p>

      <h2>Qui est responsable</h2>
      <p>
        L'équipe du projet, voir les <Link to="/mentions">mentions légales</Link>. Contact :{' '}
        {EDITEUR.contact ?? <span className="a-renseigner">À renseigner : adresse e-mail de l'équipe</span>}.
        Pas de délégué à la protection des données : il n'est pas obligatoire pour ce projet.
      </p>

      <h2>Ce que Sillage enregistre, et où</h2>
      <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Traitements de données (tableau défilable)">
        <table>
          <caption>Traitements de données</caption>
          <thead>
            <tr><th>Traitement</th><th>Données</th><th>Où</th><th>Base et durée</th></tr>
          </thead>
          <tbody>
            <tr>
              <td>Carnet de sessions</td>
              <td>Spot, horaires, pseudo facultatif, fréquentation, observations, produits utilisés</td>
              <td>Votre appareil uniquement (stockage local)</td>
              <td>Service demandé : stockage strictement nécessaire (art. 82 de la loi Informatique et Libertés, art. 6.1.b RGPD). Gardé jusqu'à ce que vous l'effaciez.</td>
            </tr>
            <tr>
              <td>Décisions Data Detective</td>
              <td>Choix (accepter, laisser à vérifier), motif que vous saisissez, date, chiffres avant/après, anomalies en cause, empreinte des données et sceau de la décision</td>
              <td>Votre appareil uniquement</td>
              <td>Même base. Gardé jusqu'à ce que vous l'effaciez.</td>
            </tr>
            <tr>
              <td>Préférences et session en cours</td>
              <td>Pseudo, spot choisi, heure de début du chrono</td>
              <td>Votre appareil uniquement</td>
              <td>Même base. Supprimé à la fin de la session pour le chrono.</td>
            </tr>
            <tr>
              <td>Mesure d'audience</td>
              <td>Page consultée et jour. Pas d'adresse IP, pas d'identifiant, pas de cookie, pas de user-agent, pas de référent.</td>
              <td>Nos serveurs (compteurs)</td>
              <td>Intérêt légitime de connaître la fréquentation (art. 6.1.f RGPD), dispensé de consentement car strictement anonyme et limité à la mesure d'audience. Compteur du jour supprimé après 25 mois ; total par page sans lien avec une personne.</td>
            </tr>
            <tr>
              <td>Journaux techniques de l'hébergeur</td>
              <td>Adresse IP, page demandée, date et heure</td>
              <td>Vercel (hébergeur)</td>
              <td>Intérêt légitime : acheminer les pages et protéger le site (art. 6.1.f RGPD). Conservés environ 1 heure (offre gratuite de Vercel). Sillage ne les exploite pas.</td>
            </tr>
          </tbody>
        </table>
      </div>
      <p>
        Votre adresse IP est vue par l'hébergeur pour acheminer la requête, comme sur tout site. Sillage ne la lit pas
        et ne la stocke pas. Aucune décision automatisée ni aucun profilage n'est fait à partir de vos données.
        Rien n'est obligatoire : le pseudo est facultatif et le site fonctionne sans aucune saisie.
      </p>
      <p>
        N'écrivez pas votre vrai nom dans le champ pseudo : il est facultatif et reste sur votre appareil, mais il
        apparaît dans vos exports.
      </p>

      <h2>Services externes</h2>
      <div className="cadre-tableau" tabIndex={0} role="region" aria-label="Services externes (tableau défilable)">
        <table>
          <caption>Sous-traitants et liens externes</caption>
          <thead>
            <tr><th>Service</th><th>Rôle</th><th>Quand</th><th>Données</th><th>Lieu</th></tr>
          </thead>
          <tbody>
            {TIERS.map((t) => (
              <tr key={t.domaine}>
                <td>{t.nom} <span className="legende">({t.domaine})</span></td>
                <td>{t.role}</td>
                <td>{t.moment}</td>
                <td>{t.donnees}</td>
                <td>{t.lieu ?? 'Hors de notre contrôle (lien externe)'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <p>
        Le site est hébergé par Vercel Inc. (voir mentions légales) ; nos fonctions serveur s'exécutent à Londres,
        à côté des compteurs. Transferts hors de l'Union européenne : vers les États-Unis (Vercel, certifié Data Privacy
        Framework) et le Royaume-Uni (Upstash, pays reconnu adéquat par la Commission européenne). Les polices sont hébergées avec le site ; aucun
        réseau de diffusion de contenu externe n'est utilisé.
      </p>

      <h2>Vos droits</h2>
      <p>
        Vous pouvez accéder à vos données, les corriger, les effacer, vous opposer à leur traitement et les récupérer
        (art. 15 à 21 du RGPD). Les données du carnet n'étant que sur votre appareil, ces deux boutons suffisent :
      </p>
      <p className="liste-nue">
        <Bouton secondaire onClick={telecharger}>Télécharger mes données (JSON)</Bouton>
        {confirme ? (
          <>
            <Bouton onClick={effacer}>Confirmer l'effacement</Bouton>
            <Bouton secondaire onClick={() => setConfirme(false)}>Annuler</Bouton>
          </>
        ) : (
          <Bouton onClick={() => { setMessage(''); setConfirme(true) }}>Effacer mes données sur cet appareil</Bouton>
        )}
      </p>
      {confirme && <Alerte>Cette action efface vos sessions, vos décisions et vos préférences. Elle est définitive.</Alerte>}
      <div role="status" aria-live="polite">{message && <p>{message}</p>}</div>
      <p>
        Pour toute autre demande, écrivez à l'adresse de contact. Vous pouvez aussi saisir la CNIL :{' '}
        <a href="https://www.cnil.fr/fr/plaintes" target="_blank" rel="noopener noreferrer">cnil.fr/fr/plaintes<span className="sr-only"> (nouvel onglet)</span></a>.
      </p>

      <h2>Données fictives</h2>
      <p>Les chiffres de démonstration de l'espace Surfrider sont fictifs et ne concernent aucune personne réelle.</p>
    </div>
  )
}
