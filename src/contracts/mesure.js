// Contrat de donnée « Mesure » de la bouée connectée (P4). Toutes les mesures sont simulées.
// { capteur, i, valeur, unite, etat } : `i` = numéro du relevé (1 relevé = 10 minutes simulées).
export const ETATS = ['normal', 'vigilance', 'alerte']

// vigilance à partir de 80 % du seuil, alerte à partir du seuil (inclus).
export function etatMesure(valeur, seuil) {
  if (valeur >= seuil) return 'alerte'
  if (valeur >= seuil * 0.8) return 'vigilance'
  return 'normal'
}
