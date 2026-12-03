// Logique pure du chrono : le temps vient de l'heure de début, pas d'un compteur,
// donc il reste juste après un rechargement ou un onglet en veille.
export function secondesEcoulees(debutIso, maintenant = Date.now()) {
  return Math.max(0, Math.floor((maintenant - new Date(debutIso).getTime()) / 1000))
}

export function formatChrono(secondes) {
  const h = Math.floor(secondes / 3600)
  const m = Math.floor((secondes % 3600) / 60)
  const s = secondes % 60
  return [h, m, s].map((n) => String(n).padStart(2, '0')).join(':')
}

export const OBSERVATIONS_LIBELLES = {
  dechets: 'Déchets', mousse: 'Mousse', odeur: 'Odeur', couleur: "Couleur de l'eau", autre: 'Autre',
}
export const PRODUITS_LIBELLES = {
  creme_solaire: 'Crème solaire', parfum_deodorant: 'Parfum ou déodorant', creme_hydratante: 'Crème hydratante',
  maquillage: 'Maquillage', essence: 'Essence', cigarette: 'Cigarette',
  engrais_pesticides: 'Engrais ou pesticides', peinture: 'Peinture', autre: 'Autre',
}
export const FREQUENTATION_LIBELLES = {
  baigneurs: 'Baigneurs', pratiquants: 'Pratiquants (surf, bodyboard…)',
  bateauxPeche: 'Bateaux de pêche', bateauxLoisir: 'Bateaux de loisir', bateauxVoile: 'Voiliers',
}
