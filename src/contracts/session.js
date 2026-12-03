// Contrat de donnée « Session » (P1). Gelé à 20h30 : modification = PR validée par les 5.
// Champs issus du PDF Surfrider (liste non exhaustive) ; tout ajout reste optionnel.

export const OBSERVATIONS = ['dechets', 'mousse', 'odeur', 'couleur', 'autre']
export const PRODUITS = [
  'creme_solaire', 'parfum_deodorant', 'creme_hydratante', 'maquillage',
  'essence', 'cigarette', 'engrais_pesticides', 'peinture', 'autre',
]

export function makeSession(partial = {}) {
  return {
    id: crypto.randomUUID(),
    ville: '',
    spot: '',
    pseudo: '', // optionnel, jamais un nom réel exigé
    debut: null, // ISO 8601
    fin: null, // ISO 8601
    frequentation: { baigneurs: 0, pratiquants: 0, bateauxPeche: 0, bateauxLoisir: 0, bateauxVoile: 0 },
    observations: [], // sous-ensemble de OBSERVATIONS
    produits: [], // sous-ensemble de PRODUITS
    synthetique: false, // true = donnée de démonstration
    ...partial,
  }
}

// Retourne la liste des problèmes (vide = valide). Sert aussi à Data Detective.
export function validateSession(s) {
  const problems = []
  if (!s.spot) problems.push('spot manquant')
  if (!s.debut || !s.fin) problems.push('horaires manquants')
  else if (new Date(s.fin) <= new Date(s.debut)) problems.push('fin avant début')
  return problems
}

export function dureeMinutes(s) {
  return Math.round((new Date(s.fin) - new Date(s.debut)) / 60000)
}
