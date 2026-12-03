import { Link } from 'react-router-dom'
import { Chiffres, Pastille } from '../design/composants.jsx'

// Où voir chaque défi sur le site, et ce qu'on peut y vérifier soi-même.
const DEFIS = [
  { nom: 'Data Detective', ou: [['/surfrider', 'Espace Surfrider']], preuve: 'Un chiffre, la règle qui le produit et ses sessions sources. Injectez vous-même un doublon, une heure manquante, une horloge décalée ou un chrono oublié : avant/après immédiat. La correction n’entre dans le chiffre que si vous l’acceptez, avec un motif, dans un journal scellé (SHA-256) qui détecte toute retouche.' },
  { nom: 'Conforme by design', ou: [['/confidentialite', 'Confidentialité'], ['/mentions', 'Mentions'], ['/stats', 'Statistiques de visite']], preuve: 'Aucun cookie, aucun domaine tiers chargé, un compteur sans identifiant dont les chiffres sont publics. Ouvrez l’onglet Réseau : il ne montre que ce site.' },
  { nom: 'Ctrl+Alt+Lab', ou: [['/sonde', 'La veilleuse']], preuve: 'Un objet imaginaire qui mesure la turbidité, se met à jour seul et réagit au seuil que vous réglez : alerte, titre d’onglet, journal.' },
  { nom: 'Getlink', ou: [['/traversee', 'La traversée']], preuve: 'Remous, tunnel (mode sombre), contrôle britannique (interface en anglais), retour en France. Le site se recharge sans réseau.' },
  { nom: 'GreenSkill', ou: [['#sobriete', 'Sobriété, ci-dessous']], preuve: 'Un skill d’analyse de consommation, testé sur notre propre code, et un site léger dont le poids est chiffré plus bas.' },
]

export default function Coulisses() {
  return (
    <>
      <h1>Les coulisses</h1>
      <p className="chapo">
        Sillage est un carnet de surf. Autour, cinq défis lui donnent ses preuves : voici où les voir et quoi vérifier.
      </p>

      <ul className="defis">
        {DEFIS.map((d) => (
          <li key={d.nom}>
            <h2><Pastille bleue>{d.nom}</Pastille></h2>
            <p>{d.preuve}</p>
            <p className="defi-liens">
              {d.ou.map(([to, texte]) => (
                to.startsWith('#') ? <a key={to} href={to}>{texte}</a> : <Link key={to} to={to}>{texte}</Link>
              ))}
            </p>
          </li>
        ))}
      </ul>

      <section className="panneau" id="sobriete" aria-labelledby="titre-sobriete">
        <h2 id="titre-sobriete">Sobriété</h2>
        <p>
          Pas de bibliothèque d’interface ni de police distante : tout est servi par ce site. Chiffres relevés au build du 3 décembre 2026.
        </p>
        <Chiffres items={[
          { libelle: 'JavaScript compressé', nombre: '110', unite: ' ko' },
          { libelle: 'CSS compressé', nombre: '5,7', unite: ' ko' },
          { libelle: 'Domaines tiers au chargement', nombre: '0' },
          { libelle: 'Cookies', nombre: '0' },
        ]} />
        <h3>Le skill GreenSkill</h3>
        <p>
          Le skill Claude <code>greenskill-analyser</code> (dossier <code>.claude/skills/</code> du dépôt) repère le code qui gaspille
          mémoire, processeur et entrées-sorties, ne corrige que ce qu’il a mesuré et chiffre ce que l’analyse a coûté en tokens.
          Appliqué à notre calcul d’exposition cumulée sur 60 000 sessions, il fait passer l’analyse de 3 115 ms à 78 ms. Sur la
          bibliothèque open source PapaParse, il a repéré une accumulation quadratique des lots : mesurée sur une copie du motif
          (le code téléchargé n’est pas exécuté), la lecture d’un flux d’un million de lignes passe de 722 ms à 10 ms.
        </p>
        <Chiffres items={[
          { libelle: 'Avant', nombre: '3 115', unite: ' ms', ton: 'signal' },
          { libelle: 'Après', nombre: '78', unite: ' ms' },
        ]} />
      </section>

      <p>
        <a href="/conformite.pdf">Dossier Conforme by design (PDF)</a>
      </p>
    </>
  )
}
