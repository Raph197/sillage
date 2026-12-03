// Source unique des informations juridiques et de la liste des domaines externes (P5).
// Toute URL externe du code doit figurer ici ET être expliquée dans la politique de confidentialité
// (vérifié par tests/legal.test.js). `null` = information que l'équipe doit renseigner avant le rendu.
export const EDITEUR = {
  equipe: null, // ex. « Équipe Sillage — [établissement] »
  responsablePublication: null, // nom d'une personne majeure de l'équipe
  contact: null, // adresse e-mail réellement lue pendant le concours
}

// Adresse : vercel.com/legal/privacy-policy, section « Contact Us » (relevée le 3/12/2026).
export const HEBERGEUR = {
  nom: 'Vercel Inc.',
  pays: 'États-Unis',
  adresse: '440 N Barranca Avenue #4133, Covina, CA 91723, États-Unis',
}

export const DATE_MAJ = '3 décembre 2026'

// `moment` : quand le navigateur du visiteur contacte (ou non) ce domaine.
export const TIERS = [
  {
    domaine: 'marine-api.open-meteo.com',
    nom: 'Open-Meteo',
    role: 'Prévisions de houle affichées sur l’accueil',
    moment: 'Appelé par notre serveur, jamais par votre navigateur : votre adresse IP ne lui est pas transmise.',
    donnees: 'Coordonnées du spot choisi dans une liste fermée. Aucune donnée sur vous.',
    // open-meteo.com/en/features : serveurs en Europe et Amérique du Nord ; société OpenMeteo GmbH (Suisse).
    lieu: 'Europe et Amérique du Nord (société suisse)',
  },
  {
    domaine: '*.upstash.io',
    nom: 'Upstash',
    role: 'Stockage du compteur de pages vues (mesure d’audience)',
    moment: 'Appelé par notre serveur uniquement.',
    donnees: 'Un nombre par page et par jour. Aucune adresse IP, aucun identifiant.',
    lieu: 'Londres, Royaume-Uni',
  },
  {
    domaine: 'www.facebook.com',
    nom: 'Facebook (Meta)',
    role: 'Bouton de partage',
    moment: 'Seulement si vous cliquez sur le lien de partage. Rien n’est chargé avant.',
    donnees: 'L’adresse du site à partager, transmise par le lien.',
    lieu: null,
  },
  {
    domaine: 'www.linkedin.com',
    nom: 'LinkedIn',
    role: 'Bouton de partage',
    moment: 'Seulement si vous cliquez sur le lien de partage. Rien n’est chargé avant.',
    donnees: 'L’adresse du site à partager, transmise par le lien.',
    lieu: null,
  },
  {
    domaine: 'bsky.app',
    nom: 'Bluesky',
    role: 'Bouton de partage',
    moment: 'Seulement si vous cliquez sur le lien de partage. Rien n’est chargé avant.',
    donnees: 'Le texte et l’adresse du site à partager, transmis par le lien.',
    lieu: null,
  },
  {
    domaine: 'www.cnil.fr',
    nom: 'CNIL',
    role: 'Autorité de contrôle : lien vers la page de réclamation',
    moment: 'Seulement si vous cliquez sur le lien.',
    donnees: 'Aucune.',
    lieu: 'France',
  },
]

// Hôtes qui apparaissent dans le code sans être une requête (espace de noms SVG).
export const HOTES_NEUTRES = ['www.w3.org']

export const hoteAutorise = (hote) =>
  HOTES_NEUTRES.includes(hote) ||
  TIERS.some((t) => (t.domaine.startsWith('*.') ? hote.endsWith(t.domaine.slice(1)) : hote === t.domaine))
